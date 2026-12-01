<script lang="ts">
  import { t } from '../i18n/index.svelte';
  import { runAudioTest, type AudioTestResult } from './audioTest';
  import { download, share, canShareFiles } from '../recorder/store.svelte';

  let running = $state(false);
  let progress = $state(0);
  let result = $state<AudioTestResult | null>(null);
  let error = $state('');
  let copied = $state(false);

  async function run() {
    running = true;
    error = '';
    result = null;
    copied = false;
    progress = 0;
    try {
      result = await runAudioTest(p => (progress = p));
    } catch (e) {
      error = String(e);
    } finally {
      running = false;
    }
  }

  async function copy() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.report);
      copied = true;
    } catch {
      copied = false;
    }
  }

  async function sendWav() {
    if (!result?.wav) return;
    const name = 'soundlab-test-zvuku';
    if (canShareFiles() && (await share(result.wav, name))) return;
    download(result.wav, name);
  }
</script>

<div class="card">
  <h2>{t('diag.title')}</h2>
  <p>{t('diag.intro')}</p>
  <button class="run" disabled={running} onclick={run}>
    {running ? `${t('diag.running')} ${Math.round(progress * 100)} %` : t('diag.run')}
  </button>
  {#if running}<div class="bar"><div style:width={`${progress * 100}%`}></div></div>{/if}
  {#if error}<p class="err">{t('diag.error')} {error}</p>{/if}
  {#if result}
    <p class="verdict" class:bad={result.verdict !== 'none'}>{t(`diag.v.${result.verdict}`)}</p>
    <textarea readonly rows="8" class="mono" onfocus={(e) => e.currentTarget.select()}>{result.report}</textarea>
    <div class="row">
      <button onclick={copy}>{copied ? t('diag.copied') : t('diag.copy')}</button>
      {#if result.wav}<button onclick={sendWav}>{t('diag.wav')}</button>{/if}
    </div>
    <p class="hint">{t('diag.send')}</p>
  {/if}
</div>

<style>
  .card { background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius); padding: 14px 16px; display: flex; flex-direction: column; gap: 8px; }
  h2 { margin: 0; font-size: 14px; font-weight: 600; }
  p { margin: 0; font-size: 14px; line-height: 1.5; color: var(--text-3); }
  .run, .row button { min-height: 44px; padding: 0 16px; border-radius: 999px; border: 1px solid var(--accent); background: #e0b15a1a; color: var(--accent); font-weight: 600; cursor: pointer; }
  .run:disabled { opacity: 0.7; cursor: default; }
  .row { display: flex; gap: 8px; flex-wrap: wrap; }
  .row button { border-color: var(--line-strong); background: none; color: var(--text); font-weight: 500; }
  .bar { height: 6px; border-radius: 3px; background: var(--line); overflow: hidden; }
  .bar div { height: 100%; background: var(--accent); transition: width 0.2s; }
  textarea { width: 100%; box-sizing: border-box; font-size: 11.5px; background: var(--bg); color: var(--text); border: 1px solid var(--line-strong); border-radius: 8px; padding: 8px; resize: vertical; }
  .verdict { font-weight: 600; color: var(--ok); }
  .verdict.bad { color: #f0a35a; }
  .err { color: #ff8d86; }
  .hint { font-size: 12.5px; color: var(--text-2); }
</style>
