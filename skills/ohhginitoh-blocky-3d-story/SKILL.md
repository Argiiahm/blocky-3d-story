---
name: ohhginitoh-blocky-3d-story
description: >-
  Full production pipeline for narrated, captioned portrait 3D blocky-avatar story shorts
  (Three.js + Remotion, rendered 100% in code with zero AI video generators) in the exact
  "ohhginitoh" v2 (@Sikuning_Roblox-grade) visual style: permanent black-jacket & neck-headphone
  main mascot with matte-velvet fluffy layered anime hair and ahoge, sharp charismatic 2D anime
  faces, RoundedBoxGeometry R6 bevels, 1024x1024 illustrated techwear/streetwear outfits, 3D
  accessories (collar, neck headphones, chain, wristCounter), cleanTown sunlit set with
  BokehPass Depth-of-Field blur, alive sit/coolIdle/kneel poses, compact one-word captions,
  permanent top-right "ohhginitoh" watermark, act-synced 92 BPM cinematic music, 120+ layered
  SFX, and resumable chunked MP4 rendering. Use whenever the user asks to create a blocky 3D /
  Roblox-style story short, titles, ElevenLabs script, voice-over check, character sheets,
  storyboard, MP4 render, or QA review in Indonesian or English.
---

# Blocky 3D Story Video — Production Pipeline (`ohhginitoh` v2 Edition)

Produces portrait (`720×960`, `30 fps`) narrated story shorts starring the channel's permanent **`ohhginitoh`** blocky 3D mascot inside crisp, sunlit, Depth-of-Field-lit 3D worlds rendered completely in code (Three.js + Remotion + Python audio/QA tools). Every story, supporting cast, and world twist must be **original**.

## Studio Workspace & Permanent Mascot

All videos live in one persistent studio folder (default `blocky-studio/` in the workspace). If the studio does not exist yet, copy `template/` from this skill into `blocky-studio/` and run `npm install` + Python `.venv` setup (`pip install -r requirements.txt`). Never overwrite an existing studio's `lab/lessons.md`, tuned engine files, `data/mascot.json`, or `projects/example/`.

### Permanent Channel Main Character (`data/mascot.json`)
Every video on **`ohhginitoh`** stars our permanent signature protagonist **`mascot`** (always load from `data/mascot.json` as the narrator/protagonist in `projects/<name>/cast.json`, never replace with a generic default character; story-state variants like muddy/hurt/disguised must inherit from `mascot`):
- **Hair:** `style: "animeSpiky"`, `color: "#1c1e24"`, `highlight: "#343946"` — matte-velvet (`roughness: 0.88, metalness: 0`) fluffy layered messy anime hair built from flat-curved tapered hair feathers, dense jagged sawtooth V-bangs directly over clean warm forehead skin, ruffled wide side feathers, and a curved top-center ahoge cowlick.
- **Accessories:** `["collar", "headphones"]`, `accessoryAccent: "#38d9ff"` — sleek low-profile 3D popped matte-black jacket collar (open in front) + bold matte-black & glowing cyan over-ear streetwear headphones resting around the neck (**NO goggles or glasses**).
- **Outfit (default `mascot`):** `streetJacket` (`color: "#14171e"`, `inner: "#252a36"`, `accent: "#38d9ff"`) — matte-black techwear streetwear bomber jacket with dark charcoal graphic inner hoodie, silver zipper rails, diagonal buckle strap, cargo chest pocket, dark cargo pants, and chunky streetwear sneakers. *(Ready alternate outfits also saved in `data/mascot.json`: `mascotHoodie` black oversized hoodie with white drawstrings, and `mascotRed` crimson-accent techwear jacket.)*

### Required Studio Upgrades (Must Match This Exact v2 Style)
When initializing or auditing a studio, ensure every v2 visual & pipeline upgrade is active:

1. **Matte-Velvet Fluffy Hair & Smooth Supporting Hair (`src/engine/avatar/hair.ts`)**
   - `animeSpiky` & `fluffyWolf`: matte-velvet (`roughness: 0.84–0.92`, `metalness: 0`) overlapping flat-curved tapered `makeHairFeather` tufts with inner matte cushion tucked behind the forehead (`z = -0.14`) so crisp V-bangs frame clean forehead skin with zero headband artifacts and zero shiny plastic sheen.
   - Supporting characters use smooth-shaded sculpted primitives (`sidePart`, `spikyTop`, `tufts`, `bob`, `long`, `ponytail`, `bun`, `curly`, `beanie`, `rainHat` — never spiky flat-shaded cones).

2. **Sharp Charismatic Anime MC Faces (`src/engine/avatar/faces.ts`)**
   - Clean 2D Roblox/anime faces with sleek horizontal winged upper lashes, gradient charcoal-slate irises with crisp pinpoint glints, lower-set confident brows, and **zero rosy baby blush on cool/neutral/smug faces** (`spec.cheeks` only on `laugh`, `bigHappy`, `happyArcs`, `dotSmile`, `disgust`).

3. **Beveled R6 Limbs & 1024×1024 Illustrated Outfits (`build.ts`, `outfits.ts`, `accessories.ts`)**
   - Softly beveled `RoundedBoxGeometry(..., 3, 0.055)` limbs and torso (replaces razor-sharp raw cubes).
   - `1024×1024` front torso textures with ambient fabric shading & sheen: `streetJacket`, `varsity`, `coat`, `stripes`, `plaid`, `plain` (hoodie with white drawstrings & kangaroo pocket), plus optional `outfit.muddy: true`.
   - Modular 3D accessories (`ACCESSORY_IDS`): `"collar"`, `"headphones"` (neck), `"headphonesOn"` (on-head), `"chain"`, `"wristCounter"`, `"scarf"`, `"glasses"`, `"goggles"`.
   - Floating colorful overhead badges/numbers (`characterDef.overhead`): `512×512` gradient `THREE.Sprite` at `(0, 2.25, 0)` (hidden in `FaceSheet`).

4. **Clean Living 3D City & Plantation Worlds, Depth-of-Field Blur & Alive Poses (`cleanTown.ts`, `palmPlantation.ts`, `post/pipeline.ts`, `anim/clips.ts`)**
   - `cleanTown` (`setParams: { zone: "park" | "street" | "plaza" | "school", bench?, clockHour?, clockMinute?, night? }`): 4 full-3D living Roblox city districts with recessed glass storefronts, slanted striped awnings, illuminated 3D shop signs (`KEDAI KOPI`, `MART 24`, `TOKO BUKU`, `BAKERY`, `ARCADE`, `SMA KOTA`), protruding balconies, rooftop HVACs, 2-lane asphalt roads + zebra crosswalks, parked blocky cars, glowing streetlamps, brick tree planters, and a multi-height glowing downtown skyline at night.
   - `palmPlantation` (`setParams: { zone: "valley" | "backyard" | "cloudMarket" | "underCloud", night?, gateAlert?, tiltDeg?, brokenFrond? }`): 4 full-3D Indonesian oil palm & sky-market districts (red-dirt palm rows + `POS TIMBANG` + harvest truck + colossal sky palm, village backyard + skinny palm, wooden-boardwalk floating cloud market with festival pennants & `MAX BEBAN 100 TON` / `OVERLOAD!` gate, and underside rafters overlooking the valley).
   - Optional Depth-of-Field (`post.dof?: { focus, aperture, maxblur }`) via Three.js `BokehPass` for crisp foreground avatars and softly blurred architectural backgrounds.
   - Alive clips: `coolIdle`, `sit`, `kneel`, `handsOnHips`, `floatRise`, `floatHover`, `floatHigh`, `floatDown`, `jumpReach`, `pullRope`, plus standard walk/run/gesture clips.

5. **Sleek Subtitles, Viral CTA Banner & Permanent Watermark (`src/remotion/Captions.tsx`, `src/remotion/Final.tsx`, `scripts/build-video.ts`)**
   - **Captions (`Captions.tsx`):** One word at a time, `Poppins-Bold`, white `#FCFCFC` fill, black stroke & drop shadow:
     ```ts
     export const CAPTION_TUNE = { xHeight: 24, baseline: 705, outline: 3, shadow: 2 };
     ```
   - **Permanent Viral Mid-Climax CTA Banner (`Final.tsx` + `story.json` `cta`):** EVERY video MUST include an animated upper-center CTA banner (`CtaBanner`, top `92 * k` — clear of the watermark, character faces, bottom captions, and YouTube Shorts right-side UI) triggered at the peak crisis / first-try `"Gagal."` suspense beat right before the hero's comeback (for ~3.1 s / `95` frames, auto-cued with `bell_pop` SFX):
     ```json
     "cta": {
       "atWord": 318,
       "durationFrames": 95,
       "title": "LIKE DAN SUBSCRIBE",
       "subtitle": "Untuk Bantu Dia!"
     }
     ```
     Customize `subtitle` to fit each story's stakes (e.g. `"Untuk Bantu Dia!"`, `"Biar Dia Berhasil!"`, `"Buat Selamatkan Kota!"`).
   - **Watermark (`Final.tsx`):** Permanent top-right `"ohhginitoh"` (`watermark = "ohhginitoh"`, `top: 24 * k, right: 26 * k`, `fontSize: 22 * k`, semi-transparent white with soft dark stroke/shadow).

6. **Engine & Tooling Reliability**
   - Use `THREE.PCFShadowMap` in `Engine.ts` and `post/pipeline.ts`.
   - Pure-function VFX (`src/engine/vfx/index.ts`): cap white `skyBeam` narrow (`rTop <= 2.2`, `opacity <= 0.14`) and `flame size <= 2.2`; keep bright glowing props (`glow > 1.2`) out of the 60–80% caption band.
   - Always pass `--gl=angle` to Remotion render/still commands (and optionally `--browser-executable="<path>"` if reusing a local `chrome-headless-shell` binary).
   - `scripts/align.py`: `--lang id --model base` with `HF_HUB_DISABLE_XET=1`.

---

## The 9-Stage Gated Pipeline

**Stop at every gate marked ✋ and wait for user approval.** Never skip ahead; if the user requests edits after a gate, redo the affected downstream stages.

| # | Stage | Deliverable | Gate |
|---|---|---|---|
| 1 | **Titles** | 10 original titles & one-line premises starring `mascot` | ✋ pick 1 |
| 2 | **Script** | Checked 12-part script ready for ElevenLabs + voice settings | ✋ approve |
| 3 | **Voice-over & Music** | Aligned `words.json`, `voice_check.py` report, 92 BPM act-synced music preview | ✋ approve |
| 4 | **Characters** | `cast.json` (anchored by permanent `mascot`) + rendered `CastSheet` & `FaceSheet`, visually inspected | ✋ approve |
| 5 | **Beats & Storyboard** | `make_story.py` → `story.json`, `beats.md`, rendered storyboard sheets + QA frame score | ✋ approve |
| 6 | **Audio Mix & Ready** | Mixed `public/audio/<name>.wav` (VO + music + 120+ SFX) + MP3 preview + render estimate | ✋ user says "render" |
| 7 | **Render** | Resumable **250-frame chunked** render (`--concurrency=1`) + lossless `ffmpeg` concat & audio mux | — |
| 8 | **Quality Review** | `verify_final.py` + `qa_score.py score` + fresh-eyes visual rubric + `qa_score.py log` | — |
| 9 | **Learn** | Write `lab/reports/<name>.md` and prepend top lessons to `lab/lessons.md` | — |

---

### Stage 1: Titles ✋
- Offer 10 numbered original ideas (8–9 World Stories in Title Case, 3–6 words, present tense law/warning, no twist spoiler, 1 emoji at end; plus 1–2 Time-Travel comedies in ALL CAPS ending with `...`).
- Never reuse any sample or previous studio world (`angka-satu`, `jembatan-nama`, `amazon-kuno`, etc.), power, or character name.

### Stage 2: Script (ElevenLabs-Ready) ✋
Write into `projects/<name>/script.txt` following the **12-part viral world-story shape**:
1. **Premise (0%)**: `"Di dunia ini, ..."` — plain rule of the world in one sentence.
2. **How it works (2–6%)**: `"Jadi begini, ..."` — 2–3 concrete parallel examples.
3. **Rule / limit (10–15%)**: One crisp rule short enough for a sign.
4. **Odd detail (16–21%)**: Unexplained detail seeding the twist.
5. **Narrator (20–27%)**: Gets the "worst" trait — the exact tool needed in the climax.
6. **Cost (27–35%)**: Teasing / mocking nickname + arrogant top-tier rival (who is later rescued, not punished).
7. **Keepsake (35–40%)**: A grandparent/parent saying or object planted plainly.
8. **Turn (38–43%)**: One short sentence starts the event (`"Sampai suatu malam..."`).
9. **Everyone fails (45–57%)**: Strong ones / rival try 3 times and visibly fail.
10. **Reframe / Twist (57–70%)**: Turns the premise inside out; repeat the keepsake line word-for-word.
11. **The Act (72–90%)**: Physical beats, first attempt fails (`"Gagal."`), then narrator's flaw saves the day + triple beat (`"Satu. Dua. Tiga."`) + quiet emotional beat (`"Hening."`, `"Terima kasih."`).
12. **Coda (92–100%)**: Present tense (`"Sekarang, ..."`), new normal, ending on a 4–14 word callback punchline.

**Script metrics target (`scripts/script_check.py`):**
- `370–435` words, `49–68` sentences, median `5–7` words, longest `16–25` words, `22–41%` short sentences (`<= 4` words), `4–13%` starting with `"Dan"`, `0–9` short quoted lines, `0` copied 5-word runs.
- Format cleanly for **ElevenLabs**: digits (`1`, `100`) where captions show digits, avoid en/em dashes, standalone sound sentences (`Brak!`, `Gagal.`, `Hening.`).

### Stage 3: Voice-Over & Soft Rhythmic Background Music ✋
1. Convert uploaded audio to `48 kHz` mono WAV at `projects/<name>/audio/narration.wav`.
2. Align words:
   ```powershell
   $env:HF_HUB_DISABLE_XET="1"
   .venv\Scripts\python.exe scripts/align.py --lang id --model base projects/<name>/audio/narration.wav projects/<name>/script.txt projects/<name>/words.json
   .venv\Scripts\python.exe scripts/voice_check.py projects/<name>/audio/narration.wav projects/<name>/words.json
   ```
3. Synthesize 92 BPM act-synced background music (`make_music.py` with power-of-2 padded `np.fft.rfft`, lowpassed `<= 2.6 kHz` melody, `<= 420 Hz` bass) and export an MP3 preview mixed at `--bed-db 11` for user approval.

### Stage 4: Characters ✋
- Always start `projects/<name>/cast.json` with our locked **`mascot`** from `data/mascot.json` as the protagonist!
- Give supporting characters distinct dominant outfit hues (avoid dark-on-dark outfits for night characters so they don't vanish into shadows; never reuse the reference hero's red/white/brown palette).
- Render `CastSheet` (`face: "smug"` optional, max 5 per row) and `FaceSheet` (`--gl=angle`), inspect every rendered image visually before showing the user.

### Stage 5: Beats & Storyboard ✋
Write `projects/<name>/make_story.py` applying all lessons from `lab/lessons.md`:
- **Cut rhythm:** Target **~100–115 shots** for a 2.5–3 min Indonesian VO (~1.4–1.6 s mean).
- **Cinematography & DoF:** Use `cleanTown` + `BokehPass` Depth-of-Field (`dof: { focus, aperture: 0.00024, maxblur: 0.0070 }`) for sleek sunlit daytime shots; vary tight close-ups (`dist 7.2–8.5`, push `<= 5%`), OTS (`side >= 3.0, pull <= 3.2` so foreground never blocks 40% of frame), and high/low POV angles.
- **Alive faces & movement:** `talk` on every speaker, expression swaps on motivating words, real ground travel (`to`/`path` + tracking camera), varied reaction clips (`coolIdle`, `sit`, `kneel`, `handsOnHips`, `shrugOut`, `handUpQuick`, `reachForward` — avoid repeating `armsUp`), walking crowds with matching `mood`.
- **Lighting & Effects guardrails:** Keep night `exposure` around `0.94–0.96` with strong warm foreground key; storm `rain` `count <= 700, opacity <= 0.16`; `skyBeam` `rTop <= 2.2, opacity <= 0.14`; `flame` `size <= 2.2`; keep bright glowing props (`glow > 1.2`) out of the 60–80% caption strip; `aerialKingdoms` fog `density <= 0.0012` with `motionBlur: "off"`.
- Render storyboard in batches of ~17–20 frames (`--concurrency=1 --gl=angle`), visually inspect EVERY frame on split pages (`p1`, `p2`, `p3`), fix issues before Gate 5 approval.

### Stage 6: Final Audio Mix & Render Confirmation ✋
- Wire **120+ layered SFX** from `sfx/usage.md` (world layers + alternating edit punctuation + lead-aligned risers).
- Mix `public/audio/<name>.wav` (`--bed-db 11`) + export `final_mix_preview.mp3`, give render time estimate & command, and **wait for user to say "render"**.

### Stage 7: Resumable 250-Frame Chunked MP4 Render
1. Build `projects/<name>/final_chunks.json` with `"scale": 1.25` and `"audio"` omitted.
2. Render in **resumable 250-frame MP4 chunks** with `--concurrency=1` (zero Chrome headless OOM crashes!) into `out/<name>_chunks/part_XX.mp4`:
   ```powershell
   npx remotion render src/index.ts Final $tmpPath --props=projects/<name>/final_chunks.json --frames=$start-$end --gl=angle --crf=16 --concurrency=1 --timeout=180000 --muted --browser-executable="<chrome>"
   ```
3. Stitch losslessly and mux final audio:
   ```powershell
   ffmpeg -y -f concat -safe 0 -i out/<name>_chunks/concat.txt -i public/audio/<name>.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart out/<name>.mp4
   ```

### Stage 8 & 9: Quality Review, Learn & YouTube Packaging
- Run `verify_final.py`, `qa_score.py score`, independent fresh-eyes visual review (`0–10` rubric), and `qa_score.py log` (report immediately if `85+` `GOAL REACHED`).
- Write `lab/reports/<name>.md` and prepend top lessons to `lab/lessons.md`.
- Deliver viral Indonesian YouTube Shorts title options + description + `#ohhginitoh` hashtags.
