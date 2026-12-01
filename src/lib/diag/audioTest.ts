/**
 * Test zvuku (diagnostika přímo v zařízení). Zahraje rychlou pasáž na handpan přes stejnou cestu
 * jako dotyk a přitom:
 *  1) nahraje výstup aplikace (to, co aplikace spočítala) a hledá v něm skoky, cvaknutí a mezery,
 *  2) hlídá hodiny zvuku proti hodinám systému (výpadky z přetížení = hodiny zvuku „zamrznou“),
 *  3) změří, jak rychle zařízení spočítá 24 současných tónů (offline).
 * Výsledek = text, který autor zkopíruje a pošle. Všechny hodnoty jsou „Měřeno“.
 */
import { engine } from '../audio/engine.svelte';
import { fieldsNow, hit, hp } from '../handpan/store.svelte';
import { strike } from '../handpan/voice';
import workletUrl from '../audio/recorder.worklet.ts?worker&url';
import { encodeWav16 } from '../audio/wav';
import { t } from '../i18n/index.svelte';
import type { Field } from '../handpan/model';

export interface AudioTestResult {
  report: string;
  verdict: 'synthesis' | 'dropouts' | 'both' | 'none';
  wav: Blob | null;
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

/** Pasáž: rychle stále stejný tón, pak střídání tří tónů, pak tremolo. Pevná „náhoda“ → pokaždé stejná. */
function pattern(fields: Field[]): { field: Field; wait: number }[] {
  const tones = fields.filter(f => f.kind !== 'ding');
  const byHz = (hz: number) => tones.reduce((a, b) => (Math.abs(b.pitch.hz - hz) < Math.abs(a.pitch.hz - hz) ? b : a));
  const main = byHz(324);
  const others = [main, byHz(384), byHz(256)];
  let s = 7;
  const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const waits = [40, 60, 80, 110, 160];
  const out: { field: Field; wait: number }[] = [];
  for (let i = 0; i < 30; i++) out.push({ field: main, wait: waits[Math.floor(rnd() * waits.length)]! });
  for (let i = 0; i < 30; i++) out.push({ field: others[Math.floor(rnd() * 3)]!, wait: waits[Math.floor(rnd() * waits.length)]! });
  for (let i = 0; i < 20; i++) out.push({ field: main, wait: 60 });
  return out;
}

interface Analysis {
  jumps: number;
  maxJumpDb: number;
  clicks: number;
  /** největší skok mezi vzorky / 99,9. percentil skoků v téže nahrávce (běžný zvuk ≈ 1–2, cvaknutí > 3) */
  maxStep: number;
  gaps: number;
  seconds: number;
}

/** Hledá skoky (krátkodobá úroveň 5 ms nad okolím 100 ms), cvaknutí (velký skok mezi vzorky) a mezery digitálního ticha. */
function analyse(x: Float32Array, sr: number, soundFrom: number, soundTo: number): Analysis {
  const n5 = Math.round(0.005 * sr);
  const n100 = Math.round(0.1 * sr);
  let s5 = 0, s100 = 0;
  let jumps = 0, maxJumpDb = -99, inJump = false;
  // obvyklá velikost skoku mezi vzorky v této nahrávce (99,9. percentil) – měřítko pro cvaknutí
  const steps = new Float32Array(Math.max(0, soundTo - soundFrom));
  for (let i = Math.max(1, soundFrom), k = 0; i < Math.min(x.length, soundTo); i++, k++) steps[k] = Math.abs(x[i]! - x[i - 1]!);
  const sorted = steps.slice().sort();
  const p999 = Math.max(sorted[Math.floor(sorted.length * 0.999)] ?? 0, 2 / 32768);
  let clicks = 0, maxStep = 0, lastClick = -1e9;
  const sep = Math.round(0.01 * sr);
  let gaps = 0, zeroRun = 0;
  const minGap = Math.round(0.003 * sr);
  const quiet = 2.5 / 32768;
  for (let i = 0; i < x.length; i++) {
    const v = x[i]!;
    s5 += v * v;
    s100 += v * v;
    if (i >= n5) s5 -= x[i - n5]! ** 2;
    if (i >= n100) s100 -= x[i - n100]! ** 2;
    const inside = i >= soundFrom && i <= soundTo;
    if (inside && i > 0) {
      const r = Math.abs(v - x[i - 1]!) / p999;
      if (r > maxStep) maxStep = r;
      if (r > 3 && i - lastClick > sep) { clicks++; lastClick = i; }
    }
    if (inside && i >= n100) {
      const r5 = Math.sqrt(Math.max(0, s5) / n5);
      const r100 = Math.sqrt(Math.max(0, s100) / n100);
      if (r100 > 1e-4) {
        const db = 20 * Math.log10((r5 + 1e-12) / r100);
        if (db > maxJumpDb) maxJumpDb = db;
        if (db > 7 && !inJump) { jumps++; inJump = true; } else if (db < 5) inJump = false;
      }
    }
    if (inside && Math.abs(v) < quiet) {
      if (++zeroRun === minGap) gaps++;
    } else zeroRun = 0;
  }
  return { jumps, maxJumpDb, clicks, maxStep, gaps, seconds: x.length / sr };
}

/** Hodiny zvuku proti hodinám systému: zamrznutí a zpomalení (výpadky výpočtu). */
function clockStats(samples: { w: number; c: number }[]) {
  let maxFrozen = 0, frozenFrom = samples[0]?.w ?? 0, last = samples[0]?.c ?? 0;
  let stalls = 0, j = 0, stallUntil = -1, maxTick = 0;
  for (let i = 1; i < samples.length; i++) {
    const s = samples[i]!;
    maxTick = Math.max(maxTick, s.w - samples[i - 1]!.w);
    if (s.c !== last) { maxFrozen = Math.max(maxFrozen, s.w - frozenFrom); frozenFrom = s.w; last = s.c; }
  }
  for (let i = 0; i < samples.length; i++) {
    if (j < i) j = i;
    while (j < samples.length - 1 && samples[j]!.w - samples[i]!.w < 150) j++;
    const dw = samples[j]!.w - samples[i]!.w;
    const dc = (samples[j]!.c - samples[i]!.c) * 1000;
    if (dw >= 150 && dc < 0.6 * dw && samples[i]!.w > stallUntil) { stalls++; stallUntil = samples[j]!.w; }
  }
  const a = samples[0], b = samples[samples.length - 1];
  const ratio = a && b && b.w > a.w ? ((b.c - a.c) * 1000) / (b.w - a.w) : 1;
  return { maxFrozen, stalls, ratio, maxTick };
}

/** Kolikrát rychleji než v reálném čase zařízení spočítá 24 současných tónů handpanu (offline). */
async function speed(sr: number): Promise<number> {
  const seconds = 4;
  const ctx = new OfflineAudioContext(2, Math.round(seconds * sr), sr);
  const fields = fieldsNow();
  for (let i = 0; i < 24; i++) {
    const f = fields[i % fields.length]!;
    strike(ctx, ctx.destination, f.pitch.hz, { velocity: 0.8, decay: hp.decay, ding: f.kind === 'ding' }, 0.01 + i * 0.01);
  }
  const t0 = performance.now();
  await ctx.startRendering();
  return (performance.now() - t0) / 1000 / seconds;
}

export async function runAudioTest(onProgress: (p: number) => void): Promise<AudioTestResult> {
  await engine.start();
  const ctx = engine.ctx as AudioContext;
  const out = engine.output;
  if (!ctx || !out) throw new Error('audio');
  const sr = ctx.sampleRate;

  // nahrávání výstupu (stejný worklet jako REC, vlastní uzel)
  await ctx.audioWorklet.addModule(workletUrl);
  const node = new AudioWorkletNode(ctx, 'soundlab-recorder', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], channelCount: 2, channelCountMode: 'explicit' });
  const sink = ctx.createGain();
  sink.gain.value = 0;
  out.connect(node);
  node.connect(sink).connect(ctx.destination);
  const chunks: Int16Array[] = [];
  const done = new Promise<void>(res => {
    node.port.onmessage = (e: MessageEvent<{ pcm?: Int16Array; done?: boolean }>) => {
      if (e.data.pcm) chunks.push(e.data.pcm);
      if (e.data.done) res();
    };
  });

  // hlídání hodin
  const clock: { w: number; c: number }[] = [];
  const timer = setInterval(() => clock.push({ w: performance.now(), c: ctx.currentTime }), 4);

  node.port.postMessage('start');
  await sleep(300);
  const pat = pattern(fieldsNow());
  const total = pat.reduce((a, p) => a + p.wait, 0);
  let elapsed = 0;
  for (const p of pat) {
    hit(p.field, 0.8);
    await sleep(p.wait);
    elapsed += p.wait;
    onProgress(0.85 * (elapsed / total));
  }
  await sleep(1500);
  node.port.postMessage('stop');
  await Promise.race([done, sleep(2000)]);
  clearInterval(timer);
  try { out.disconnect(node); node.disconnect(); sink.disconnect(); } catch { /* */ }
  onProgress(0.9);

  // mono (levý kanál) pro rozbor
  const frames = chunks.reduce((a, c) => a + c.length / 2, 0);
  const x = new Float32Array(frames);
  let k = 0;
  for (const c of chunks) for (let i = 0; i < c.length; i += 2) x[k++] = c[i]! / 32768;
  // rozbor od prvního zvuku (+120 ms, aby se nástup z ticha nepočítal jako skok) do konce pasáže
  let first = x.findIndex(v => Math.abs(v) > 0.003);
  if (first < 0) first = 0;
  const from = first + Math.round(0.12 * sr);
  const a = analyse(x, sr, from, from + Math.round((total / 1000 - 0.2) * sr));
  const cs = clockStats(clock);
  const rtf = await speed(sr);
  onProgress(1);

  // přetížení má přednost (zpožděné údery se slijí → „skok“ je jen důsledek); cvaknutí a mezery jsou chyba výpočtu i tak
  const overload = cs.stalls > 0 || cs.ratio < 0.97;
  const synthBug = a.clicks > 0 || a.gaps > 0 || (!overload && a.jumps > 0);
  const verdict: AudioTestResult['verdict'] = overload && synthBug ? 'both' : overload ? 'dropouts' : synthBug ? 'synthesis' : 'none';
  const lat = (v: number | undefined) => (typeof v === 'number' ? `${(v * 1000).toFixed(1)} ms` : '–');
  const lines = [
    `SOUND LAB 432 – ${t('diag.title')} · ${__APP_VERSION__} · ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`,
    `${t('diag.r.device')}: ${navigator.userAgent}`,
    `${t('diag.r.audio')}: ${sr} Hz, base ${lat(ctx.baseLatency)}, output ${lat((ctx as AudioContext & { outputLatency?: number }).outputLatency)}, CPU ${navigator.hardwareConcurrency ?? '–'}, ${t('diag.r.decay')} ${hp.decay} s`,
    `${t('diag.r.synth')}: ${t('diag.r.jumps')} ${a.jumps} (max ${a.maxJumpDb.toFixed(1)} dB), ${t('diag.r.clicks')} ${a.clicks} (max ${a.maxStep.toFixed(1)}×), ${t('diag.r.gaps')} ${a.gaps}, ${t('diag.r.captured')} ${a.seconds.toFixed(2)} s`,
    `${t('diag.r.clock')}: ${t('diag.r.frozen')} ${cs.maxFrozen.toFixed(0)} ms, ${t('diag.r.stalls')} ${cs.stalls}, ${t('diag.r.ratio')} ${cs.ratio.toFixed(3)}, ${t('diag.r.tick')} ${cs.maxTick.toFixed(0)} ms`,
    `${t('diag.r.speed')}: ${rtf.toFixed(3)} × ${t('diag.r.realtime')}`,
    `${t('diag.r.verdict')}: ${t(`diag.v.${verdict}`)}`
  ];

  // nahrávka testu (pro případné poslání)
  let wav: Blob | null = null;
  try { wav = encodeWav16(chunks, 2, sr); } catch { /* */ }
  return { report: lines.join('\n'), verdict, wav };
}
