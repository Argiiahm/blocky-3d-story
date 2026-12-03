# 🎬 `ohhginitoh` Blocky 3D Story Video — Universal AI Agent Skill (v2)

Full production pipeline for narrated, captioned portrait (`720×960`, `30 fps`) **Blocky 3D / Roblox-style YouTube Shorts** rendered **100% in code** (Three.js + Remotion + Python audio/QA tools — **zero AI video generators**).

Designed so **any AI coding agent** (Antigravity, Claude Code, Codex, Cursor, Windsurf, etc.) produces consistent, high-retention videos starring the permanent **`ohhginitoh`** mascot inside a living 4-zone 3D city.

---

## ✨ Visual Style Highlights (v2)

| Mascot Showcase (`cleanTown` + DoF Blur) | Standing Variants (`mascot.json`) | 18 Expressive Anime Faces |
|---|---|---|
| ![Mascot Showcase](skills/ohhginitoh-blocky-3d-story/assets/mascot_showcase.png) | ![Mascot Variants](skills/ohhginitoh-blocky-3d-story/assets/mascot_standing.png) | ![Mascot Faces](skills/ohhginitoh-blocky-3d-story/assets/mascot_faces.png) |

- **Permanent Channel Mascot (`template/data/mascot.json`):** Matte-velvet fluffy layered black `animeSpiky` hair with jagged V-bangs & top ahoge, sharp charismatic 2D anime faces, 3D popped matte-black collar, glowing cyan neck headphones (**no goggles/glasses**), and `1024×1024` black techwear streetwear jacket (plus ready `mascotHoodie` and `mascotRed` alternates).
- **4 Living 3D City Zones (`template/src/engine/sets/cleanTown.ts`):**
  - `park`: sunlit park square, wooden bench, 3D pilastered clock tower, `KEDAI KOPI` & `BAKERY` with slanted striped awnings, parked cars, trees, and skyline.
  - `street`: 2-lane asphalt commercial avenue (`MART 24`, `TOKO BUKU`, `ARCADE`, `CAFE`, `BAKERY`), zebra crosswalk, sidewalks, streetlamps, and cars.
  - `plaza`: grand downtown city square encircled by illuminated glass skyscrapers (`night: true` lights up windows, shop signs, lamps, and headlights).
  - `school`: `SMA KOTA` campus courtyard.
- **Cinematography, CTA & Branding:** `RoundedBoxGeometry` R6 bevels, `BokehPass` Depth-of-Field blur, alive clips (`sit`, `coolIdle`, `kneel`, `handsOnHips`, `floatRise`, `floatHover`, `floatHigh`, `floatDown`, `jumpReach`, `pullRope`), compact one-word `Poppins-Bold` captions (`xHeight: 24`), **animated mid-climax viral CTA banner** (`"LIKE DAN SUBSCRIBE / Untuk Bantu Dia!"` with thumbs-up & bell bounce + `bell_pop` SFX), permanent top-right `"ohhginitoh"` watermark, plus our 4-zone **`palmPlantation`** 3D set (`valley`, `backyard`, `cloudMarket`, `underCloud`).
- **Audio & Resumable Pipeline:** Whisper word alignment, 92 BPM act-synced cinematic underscore (`make_music.py`), 120+ layered SFX pack (`template/sfx/`), resumable 250-frame chunked MP4 rendering (`render_chunks.ps1`), timing verification (`verify_final.py`), and self-improving QA loop (`qa_score.py` + `lab/lessons.md`).

---

## 📦 Repository Structure

```text
blocky-3d-story/
├── SKILL.md                                     # Root skill file (multi-agent compatible)
├── plugin.json                                  # Antigravity plugin manifest
├── .claude-plugin/plugin.json                   # Claude Code plugin manifest
└── skills/ohhginitoh-blocky-3d-story/
    ├── SKILL.md                                 # Full 9-stage gated production pipeline
    ├── assets/                                  # Visual reference PNGs of the locked mascot
    ├── references/                              # 10 production manuals (catalogue, story format, pacing, QA, voice, etc.)
    └── template/                                # Complete upgraded v2 Three.js + Remotion + Python studio template
```

---

## 🚀 How to Use Across ALL AI Agents

### 1. Antigravity (AGY)
Clone into your plugins folder:
```bash
git clone https://github.com/Argiiahm/blocky-3d-story.git ~/.gemini/config/plugins/ohhginitoh-blocky-3d-story
```
Then open any workspace and say: *"Buatkan video blocky 3D story baru pakai skill ohhginitoh"*.

### 2. Claude Code
```bash
git clone https://github.com/Argiiahm/blocky-3d-story.git ~/.claude/skills/ohhginitoh-blocky-3d-story
```
Or install as a Claude Code plugin directly from `https://github.com/Argiiahm/blocky-3d-story`.

### 3. OpenAI Codex / Cursor / Windsurf / Any Agent
Clone into your project's `.agents/skills/` (or `.cursor/rules/` / skills directory):
```bash
git clone https://github.com/Argiiahm/blocky-3d-story.git .agents/skills/ohhginitoh-blocky-3d-story
```
Or simply paste the repo link and tell your agent:
> *"Read `skills/ohhginitoh-blocky-3d-story/SKILL.md` and copy `skills/ohhginitoh-blocky-3d-story/template/` to `blocky-studio/`, then start Stage 1."*

---

## ⚙️ First-Time Studio Setup (Inside `blocky-studio/`)

```bash
# 1. Node dependencies (Three.js + Remotion)
npm install

# 2. Python virtual environment (Whisper alignment, audio mixing, QA scoring)
python -m venv .venv
# Windows:
.venv\Scripts\pip install -r requirements.txt
# macOS / Linux:
.venv/bin/pip install -r requirements.txt
```

## 🎬 The 9-Stage Gated Pipeline
1. **Titles ✋** — 10 original viral concepts starring `mascot`
2. **Script ✋** — 12-part story checked with `script_check.py`, formatted for ElevenLabs
3. **Voice-Over & Music ✋** — Whisper alignment (`align.py`), `voice_check.py`, 92 BPM act-synced music preview
4. **Characters ✋** — `cast.json` (anchored by `data/mascot.json`) + `CastSheet` & `FaceSheet`
5. **Beats & Storyboard ✋** — `make_story.py` → `storyboard.json`, rendered storyboard sheets + visual inspection
6. **Final Audio Mix ✋** — VO + 92 BPM music + 120+ SFX mixed to WAV + MP3 preview
7. **Render** — Resumable 250-frame chunked MP4 render + lossless `ffmpeg` concat & AAC mux
8. **Quality Review** — `verify_final.py`, `qa_score.py score`, independent visual rubric, `qa_score.py log`
9. **Learn & YouTube Packaging** — Write `lab/reports/<name>.md`, update `lab/lessons.md`, output viral Shorts titles & hashtags
