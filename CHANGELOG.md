# CHANGELOG

## 0.13.1 – 2026-12-03 – Dlouhé podržení nepřeruší hru
- Odstraněna nápověda „Tón zní, dokud držíte klávesu…“ (flétna, klavír, syntezátor); u klavíru zůstává rozložení klávesnice, u syntezátoru výběr zvuku.
- Celá aplikace: dlouhé podržení už nevybírá text ani nenabízí kopírování (iPhone) – výjimkou jsou jen pole pro psaní (název nahrávky, výsledek testu zvuku).

## 0.13.0 – 2026-12-01 – Stabilní zvuk pro iPhone
- Zjištění od autora: nahrávka (REC) je čistá, přeskakuje jen to, co je slyšet → výpočet zvuku je v pořádku, iPhone nestíhá zvuk včas odeslat (výpadky výstupu).
- Nastavení → Zvuk → **Stabilní zvuk** (na iPhonu/iPadu zapnuto automaticky):
  - místo limiteru v AudioWorkletu (Safari ho počítá ve vlákně s nižší prioritou) jednoduchý vestavěný omezovač špiček (WaveShaper): pod −3 dBFS přesně lineární, strop −1,5 dBFS;
  - větší zvuková rezerva výstupu (`latencyHint: 'balanced'`); odpadá 5 ms předstih limiteru;
  - úsporné animace: záře polí handpanu bez rozmazaného stínu a jen 0,35 s (dřív až 3 s), kratší záblesky ostatních nástrojů.
- Zvuk nástrojů beze změny: při běžné hlasitosti shodný s limiterem v AudioWorkletu (rozdíl 8·10⁻⁶ po vyrovnání 5 ms předstihu).
- Přepnutí zavře zvukový kontext; nový vznikne při dalším dotyku. Během nahrávání nejde přepnout.

## 0.12.1 – 2026-12-01 – Test zvuku (diagnostika)
- Nastavení → **Test zvuku**: na zařízení zahraje 12 s rychlou pasáž na handpan (stejnou cestou jako dotyk), nahraje výstup aplikace a změří: skoky hlasitosti, cvaknutí (skok mezi vzorky proti běžné hodnotě téže nahrávky), mezery ticha, zamrzání/zpomalení hodin zvuku (výpadky z přetížení) a rychlost výpočtu 24 tónů. Výsledek jde zkopírovat a nahrávku testu uložit/poslat.
- Důvod: přeskakování handpanu na iPhonu se v Chrome nedá vyvolat; dvě opravy podle odhadu nepomohly. Test rozliší chybu výpočtu od přetížení zařízení.

## 0.12.0 – 2026-11-30 – Bez conga/bonga/cajonu, oprava přeskakování
- Odstraněny nástroje **Conga, Bonga a Cajon** (podle autora se na ně nedalo hrát). Uložené skladby se načtou bez jejich stop; naposledy vybraný nástroj se vrátí na handpan.
- Oprava: handpan (a další nástroje) při rychlé hře občas „přeskočil“ – při ztlumení předchozího tónu mohl prohlížeč (podezření na Safari) začít doznění z hodnoty 1 místo ze skutečné hlasitosti, starý tón krátce hlasitě vyskočil. Regrese z 0.9.4. Nyní každý hlas zná svou hlasitost a doznění z ní začíná vždy (handpan, nástroje, bicí i přitlumení bubnů).
- Handpan: když zní příliš mnoho tónů najednou (víc než 24), ztlumí se nejtišší, ne nejstarší.
- Zvuk tónů beze změny (porovnání vzorků, rozdíl < 1e-6).

## 0.11.0 – 2026-11-27 – Bonga a cajon
- Nový nástroj **Bonga**: macho (menší, vlevo) a hembra; údery otevřený, slap, tlumený a palec (střed hlavy). Ladění přirozené (620 / 410 Hz) nebo v tónech obrázku (hembra A4 432 Hz, macho D5 576 Hz – čistá kvarta). Klávesy Q W A S (macho), E R D F (hembra).
- Nový nástroj **Cajon**: přední deska se zónami – horní okraj slap, pod ním tón, střed a níž bas; tlačítka Prsty (tiché ghost údery) pro levou i pravou ruku; přepínač Struny (snare). Klávesy zrcadlově A S D F (levá ruka) a J K L ů (pravá), bas i mezerníkem.
- Obě se nahrávají do Skladby (vlastní stopy, řádky editoru = údery), export WAV/JSON.
- Conga a bonga sdílí jednu obrazovku a logiku (`HandDrumView`, `createHandStore`); zvuk conga ověřen jako vzorek po vzorku stejný.

## 0.10.0 – 2026-11-27 – Conga set
- Nový nástroj **Conga**: quinto, conga a tumba, každý se čtyřmi údery – otevřený tón, slap, tlumený, bas.
- Hraní klepnutím do hlavy bubnu (střed = bas, prostřední kruh = otevřený, okraj = slap), tlačítko „Tlumený“ pod každým bubnem, víc prstů najednou, síla z přítlaku (kde zařízení umí).
- Klávesy: Q W A S (quinto), E R D F (conga), T Z G H (tumba) – horní řada slap · tlumený, prostřední otevřený · bas; Shift = silný úder; přemapování.
- Ladění: přirozené (370 / 290 / 220 Hz) nebo v tónech obrázku (G4 384, D4 288, A3 216 Hz – čisté kvinty), u každého bubnu frekvence se štítkem „Vypočteno“.
- Údery jednoho bubnu sdílí blánu: nový úder předchozí přitlumí (neutne), max. 3 doznívající.
- Studio: conga se nahrávají do vlastní stopy, editor tónů má 12 řádků (buben × úder), export WAV/JSON.

## 0.9.5 – 2026-11-26 – Původní zvuk bubnů zpět
- Vrácen původní zvuk úderu všech bubnů (jako v 0.9.2): zrušena vrstva alikvót z 0.9.4, sjezd tomů zpět 1,35×, neharmonická složka tomů zpět. Podle autora bubny nezněly jako bubny.
- Ponecháno (nemění zvuk jednoho úderu): u akustických bubnů opakovaný úder předchozí přitlumí místo utnutí, menší sjezd výšky jen při rychlém opakování do 0,3 s; tlumení spolehlivé v Safari.
- Otevřené: výška bubnů na reproduktoru iPhonu – řešit jen se souhlasem autora (např. volitelný přepínač).

## 0.9.4 – 2026-11-26 – Bubny na reproduktoru telefonu
- Oprava (iPhone): tomy a kopák na reproduktoru telefonu „přeskakovaly“ výškou. Malý reproduktor nezahraje základní tón bubnu (≈ 100–200 Hz), zbylo jen cvaknutí a nejednoznačné složky (simulace: horní tom vnímán jako 105 místo 200 Hz, střední při rychlé hře 79 místo 150 Hz).
- Tomy a kopák mají nově vrstvu alikvót (2.–6. násobek tónu), která nese správnou výšku i na telefonu; slabší neharmonická složka tomů. Hlasitost na plných reproduktorech beze změny (±0,1 dB).
- Přitlumení předchozího úderu i konečné ztlumení hlasu bez „podržení hodnoty“ (spolehlivé v Safari).

## 0.9.3 – 2026-11-26 – Oprava: bubny při rychlé hře měnily výšku
- Oprava: při rychlém bubnování na stejný buben (kotel, tomy, kopák) zněl buben výš – každý úder utnul předchozí, takže byl slyšet jen začátek sjezdu výšky (horní tom až 244 místo 200 Hz, kotel 113 místo 105 Hz).
- Akustická souprava: opakovaný úder předchozí jen přitlumí (blána dál kmitá na svém tónu, max. 3 doznívající údery na buben), rychlý opakovaný úder má menší sjezd výšky; sjezd tomů zmenšen z 1,35× na 1,15× (realističtější).
- Elektronická souprava beze změny (bicí automat: každý úder stejný).
- Ověřeny i ostatní nástroje (handpan, kalimba, zvonky, klavír, flétna, syntezátor 3 předvolby, mísy): výška stabilní i při velmi rychlé hře.

## 0.9.2 – 2026-11-26 – Oprava: rychlé opakování tónu
- Oprava: při rychlém klepání na stejný tón (např. handpan E4, kalimba D4) se občas ozval jiný tón – zůstala znít jen oktáva/vyšší alikvoty a nový úder se nezahrál. Ztlumení předchozího tónu (`cancelAndHoldAtTime` + `setTargetAtTime`) mohlo v Safari vyhodit chybu uprostřed; zhasl jen základní tón.
- Ztlumení je nyní odolné (`fadeOut` s náhradní cestou), každý hlas má pojistku na výstupu (`silenceOut` – ztlumí a odpojí) a selhání starého tónu nikdy nezablokuje nový (`safeStop`). Platí pro handpan, všechny nástroje, bicí, generátory i STOP ALL.

## 0.9.1 – 2026-11-26 – Mazání najednou
- Nahrávky: tlačítko **Smazat všechny nahrávky** (s potvrzením) pod seznamem – i na telefonu.
- Skladba: tlačítko **Vymazat skladbu** přímo v liště (dřív jen v menu Soubor); jde vrátit tlačítkem Zpět.

## 0.9.0 – 2026-11-26 – Studio: skladba
- Ve Studiu nová záložka **Skladba** (vedle Nahrávek).
- **Nahrát hraní:** po odpočtu jednoho taktu se zaznamenává hra na kterýkoli nástroj (i klávesami). Při přepínání nástrojů dostane každý nástroj vlastní stopu. Když skladba hraje ve smyčce, nové hraní se nahraje přes ni.
- Záznam se ukládá jako tóny (čas, délka, síla, přesná frekvence a její zdroj v ladění), ne jako zvuk, takže jde dál upravovat.
- **Bloky:** opakování ×N, délka v taktech, přesun tažením, kopie za blok, smazání, prázdný blok dvojklikem.
- **Editor tónů:** přidání klepnutím, posun v čase i výšce, prodloužení, síla úderu, mazání, zarovnání do mřížky (1/4–1/32 nebo volně).
- **Přehrávání:** tempo (BPM), metronom, smyčka (od–do taktu), pozice, posun klepnutím na pravítko.
- **Mix stopy:** hlasitost, panorama, dozvuk, M (ztlumit), S (sólo), smazání stopy. Zpět/Znovu (Ctrl+Z, Ctrl+Shift+Z).
- **Export:** skladba jako WAV (vykreslení offline, stejný zvuk jako živě) a jako JSON, který jde znovu načíst. Skladba se průběžně ukládá v zařízení.

## 0.8.0 – 2026-11-26 – Klávesy počítače
- Handpan podle polohy polí: levá strana A S D F, pravá H J K L (shora dolů), 9. pole nahoře G, spodní pole V B, Ding mezerník (platí pro všechny stupnice i vlastní rozložení).
- Kalimba vzestupně A–L, pak Q–P.
- Klavír, flétna, syntezátor, vlastní nástroj: bílé klávesy Q–P ([ ] dál), půltóny na číslech (2 3 5 6 7 9 0 =).
- Přemapování: u každého nástroje panel „Klávesy počítače“ – klepnout na tón/buben a stisknout novou klávesu (prohození, návrat výchozích); ukládá se.
- Popisky kláves podle skutečné klávesnice (Chrome, Edge), jinak anglické rozložení.

## 0.7.0 – 2026-11-26 – Nahrávání celé relace a export WAV
- Tlačítko **REC** v horní liště (telefon i počítač): nahrává výstup aplikace za limiterem – vše, co je slyšet.
- Nahrávání běží dál při přepínání nástrojů a sekcí; STOP ALL zastaví zvuky, ne nahrávání.
- Pauza / pokračovat / stop, čas a měřená úroveň nahrávky; limit 15 minut (paměť telefonu).
- Bezeztrátový záznam: AudioWorklet, 16 bit s TPDF ditheringem, vzorkovací frekvence zařízení.
- Nahrávací studio: seznam nahrávek uložených v zařízení (IndexedDB), přehrání, přejmenování, smazání, **Export WAV**, na iPhonu **Sdílet / Uložit do Souborů**.
- Upozornění „Nahrávka uložena“ s odkazem do studia.

## 0.6.0 – 2026-11-26 – Bicí: obrázek soupravy a ikony
- Přepínač zobrazení bicích: **Pady** nebo **Souprava (obrázek)** – 2D obrázek celé sestavy, každá část je klikací (činely, kopule ridu, hi-hat horní/spodní činel a pedál, tomy, kotel, virbl – blána i tělo, kopák – blána i šlapka, zvonec, tamburína, elektronický pad = tlesk).
- Volitelné popisky na obrázku a ikony nástrojů na padech (zapínají se tlačítky, volba se pamatuje).
- Obrázek soupravy a ikony dodal autor projektu; obrázek bez log značek.

## 0.5.0 – 2026-11-26 – Bicí
- Nový nástroj Bicí: 16 padů (kopák, virbl, rim, tlesk, hi-hat zavřený / šlapaný / otevřený, crash, splash, ride, ride – zvon, 3 tomy, kravský zvonec, tamburína).
- Akustická a elektronická souprava (styl bicích automatů), vše syntézou bez nahrávek; hlasitosti vyrovnané měřením.
- Dusení hi-hatu (zavřený a šlapaný utne otevřený); volitelně tomy a kopák v tónech obrázku (G3 192, D3 144, G2 96, C2 64 Hz).
- Hraní více prsty najednou, síla podle výšky úderu na padu, klávesnice 1–4 / Q–R / A–F / Z–V.
- Krokový sekvencer: 16 kroků × 12 nástrojů, úder / akcent, 40–240 BPM, swing, rytmy Rock, Pop, Funk, Hip-hop, Bossa nova, Meditativní; mezerník = start/stop; na telefonu stránky 1–8 / 9–16.
- Přesné časování: údery se plánují dopředu v čase AudioContextu (120 BPM = 8 kroků za sekundu); změna tempa za běhu bez skoku.
- Rytmus a nastavení se pamatují.

## 0.4.0 – 2026-11-26 – Další nástroje (část M10)
- Výběr nástroje v sekci Nástroje: Handpan, Tibetské mísy, Křišťálové mísy, Gong, Kalimba, Zvonky, Klavír, Flétna, Syntezátor, Vlastní nástroj.
- Mísy: 7 mís ve stupnici z obrázku (nebo C dur), úder i tření (držet prst – zvuk se pomalu rozezní a po puštění doznívá).
- Gong s volbou výšky, úder do středu plnější; „rozkvétání“ vyšších módů.
- Kalimba (11 jazýčků na telefonu, 17 na počítači, nejhlubší uprostřed), zvonky (8 tónů).
- Klaviatura pro klavír, flétnu, syntezátor a vlastní nástroj (1 oktáva na telefonu, 2 na počítači, posun oktáv); u klavíru pedál.
- Syntezátor: zvuky Plocha, Lead, Varhany a filtr. Flétna s dechem a vibratem.
- Vlastní nástroj: editor módů (poměr, hlasitost, dozvuk, posun Hz), měkkost paličky, hlasitost úderu, tření; start z libovolného nástroje; ukládá se.
- Všechny nástroje: volba ladění (Obrázek 432 / ET 432 / ET 440 / čisté), oktávy, síla úderu, dozvuk, prostor, hlavní hlasitost; karta tónu s Hz, poměrem a centy; klávesnice počítače; více prstů najednou.
- Oprava: konec tónu naplánovaný dopředu (potřebné pro export) už nezpůsobí skok hlasitosti (`holdAt`).

## 0.3.0 – 2026-11-25 – Milníky M2 a M4
### Handpan (M4)
- Hratelný handpan: myš, dotyk s více prsty najednou, klávesnice (A–L, mezerník = Ding, Z X = spodní pole, Shift = silněji).
- Stupnice Obrázek 432 (C lydická, přesné hodnoty obrázku 128–576 Hz) a D Kurd; ladění pythagorejské C = 256, ET 432, ET 440, čisté.
- Rozložení 8 + Ding, 9 + Ding, volitelně 2 spodní pole; editor vlastního rozložení (tón a oktáva každého pole).
- Modální syntéza: základ, dvojice módů (jemné rázy), oktáva, duodecima, slabé neharmonické módy, šumový úder; silnější úder = jasnější zvuk.
- Opakovaný úder do pole utlumí předchozí kmit; limit 24 současných úderů.
- Prostor: vlastní generovaná impulzní odezva (bez cizích nahrávek), nastavitelný podíl.
- Síla úderu, délka dozvuku, prostor, hlavní hlasitost; nastavení se pamatuje.
- Vizuální odezva pole podle síly úderu a délky dozvuku; karta tónu (Hz, poměr, perioda, λ, centy proti ET 432/440, symbolická čakra).
### Frekvenční laboratoř (M2)
- Generátory: sinus, trojúhelník, obdélník, pila, harmonické (16 složek), bílý/růžový/hnědý šum; až 16 generátorů.
- Frekvence na 0,001 Hz, výběr tónu z ladění, oktávy; amplituda, hlasitost, fáze, panoráma, náběh, dozvuk; mute/solo.
- „Spustit vše“ spustí generátory ve stejný okamžik → fáze mezi nimi platí přesně.
- Sweep (exponenciální/lineární, smyčka), glissando, automatické přechody.
- Panel výpočtů: součet průběhů, obálka rázů, rázy a intervaly dvojic; ukázky (rázy, kvinta, Muladhara ve 3 oktávách).

## 0.2.0 – 2026-11-25 – Milník M1
- Zvukové jádro: jeden AudioContext, zapnutí prvním dotykem nebo klikem (iOS i Chrome), zvuková relace „playback“ na iPhonu.
- Master řetězec: hlavní hlasitost → DC filtr 10 Hz → limiter v AudioWorkletu (strop −1 dBFS, předstih 5 ms, odhad mezivzorkových špiček).
- Náhradní limiter (kompresor) pro prohlížeče bez AudioWorkletu.
- Hlavní hlasitost −60 až −6 dBFS, výchozí −24 dBFS, pamatuje se; nad −12 dBFS upozornění.
- STOP ALL (tlačítko i Esc) ztlumí master během ~30 ms a zastaví všechny hlasy bez lupnutí.
- Správa hlasů s limitem 64; nejstarší hlas se plynule zastaví.
- Modul ladění: Obrázek 432 (zamčený), ET A = 432, ET A = 440, pythagorejské a čisté ladění, vlastní reference, vlastní stupnice; přesné zlomky, centy, porovnání.
- Nastavení: karta Zvuk (stav, vzorkovací frekvence, latence, limiter, hlasitost, zkušební tón) a karta Ladění (tabulka Hz, poměrů a rozdílů v centech, přehrání tónu klepnutím).
- Horní lišta: hlavní hlasitost, indikátor limiteru, výzva k zapnutí zvuku.
- Testy: 21 hodnot z obrázku, centové rozdíly, limiter (přebuzení, transient, mezivzorkové špičky, stereo).

## 0.1.0 – 2026-11-25 – Milník M0
- Kostra aplikace: Svelte 5, TypeScript, Vite.
- Osm sekcí v navigaci; na PC postranní panel, na telefonu spodní lišta a nabídka „Více“.
- Tmavý motiv, systémová písma, ovládací prvky min. 44 px.
- Rozhraní česky i anglicky, volba se pamatuje.
- PWA: funguje offline, instalace na plochu (iPhone, Windows), upozornění na novou verzi.
- Tlačítko STOP ALL a klávesa Esc (napojení na zvuk v M1).
- Nastavení: jazyk, stav offline režimu, návod k instalaci, bezpečnost sluchu, verze.
- Dokumentace: MASTER_SPEC, CLAUDE, ROADMAP, DECISION_LOG, CHANGELOG, AUDIO_ENGINE, TESTS, SAMPLES_LICENSES.
- CI na GitHubu: typová kontrola, testy, build, nasazení na GitHub Pages.
