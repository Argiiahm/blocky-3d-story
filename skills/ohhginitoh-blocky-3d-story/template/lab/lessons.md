# Lessons

Read this file before every stage of every video and apply what it says. After each finished video, add at most five
new lessons at the top of "Open" (newest first). A lesson must name the thing to change (a file, a field, a number)
and the evidence. When a lesson has been built into the engine or a preset default, move it to "Built in".
Remove a lesson that turned out to be wrong, and say so in the report.

## Open

From "pasar-sawit-awan" (2026-12-03, final 63.3: measured 64.3, visual 61; sound 99, arc 79, pacing 74, colour 69, captions&faces 9/10):
- **Give auto-split `_b` shots real motion (`push 0.16–0.20`) and true shot-size contrast (`make_story.py`):** Tiny `5–6%` push-ins on `_b` cuts dropped `camera` to `51` (`frame-to-frame 2.20 vs 9.62`) and caused medium-shot monotony; cut between medium (`dist 12`), tight face close-up (`dist 6.6–7.2`), and prop/overhead inserts.
- **Rotate camera yaw across distinct set angles instead of reusing one frontal backdrop (`make_story.py`):** Overusing the front archway in `cloudMarket` reduced staging variety (`staging 5/10`); mix side-stall angles, reverse angles, high overhead geography shots, and low heroic/threat angles (`y = 2.6–3.2` looking up).
- **Lower `hemi.intensity` (`0.75–0.90`) with stronger directional coloured `key` on night/coda looks (`make_story.py`):** High `hemi 1.54` kept characters evenly front-lit (`lighting 6/10`); stronger warm/red alarm spill at night and low-elevation golden sun (`from: [0.7, 0.28, 0.55]`) in the coda make characters sit inside the scene lighting.
- **Avoid plain untextured box stand-ins for hero props and cloud slabs (`palmPlantation.ts` / `make_story.py`):** Primitive box props (`hover_bike`, `mini_house_3f`) and the flat underside slab lowered `world style` (`5/10`) and `detail` (`8.6% vs 13.6%`); use multi-part textured meshes + atmospheric depth haze (`fog.density 0.0026–0.0032`).
- **Stage physical rescue/contact beats with true elevation/pose contrast (`make_story.py`):** Keep `110+` shots (`pacing` jumped `58 → 74`) and `ty 4.65–4.75` (`captions & faces 9/10`, `404/404` exact), but stage rescues with kneeling-on-edge reach + vertical height offset rather than standing side-by-side (`shot 100`).

From "gravitasi-bohong" (2026-12-02, final 71.3: measured 67.2, visual 81 — new studio visual record!; sound 98, arc 77, camera 76, colour 72):
- **Dim night skyscraper window density/emissive in `cleanTown.ts` (`lit` probability ~33%, `emissiveIntensity <= 0.20`):** Dense bright-white night windows behind floating citizens (`shots 41–67`) added visual clutter behind foreground silhouettes.
- **Check headroom and caption-zone clearance on dynamic/kneeling close-ups (`make_story.py`):** Keep close-up `ty` in `4.5–4.7` (prevents head crops like shots 58/60 and prevents captions crossing the mouth/eyes on low/kneeling beats like shots 59 & 65).
- **Drop camera to true ground level (`pos.y ~ 1.0, ty ~ 0.9`) for explicit foot/shoe beats (`make_story.py`):** `ty = 2.2` still framed the upper torso instead of grounded shoes (`shots 19, 53, 68, 72`).
- **Aim for 105–115 shots on ~160 s Indonesian VOs (`make_story.py`):** 81 shots yielded `2.10 s` mean (`pacing 58`); splitting long narration clauses with reaction/insert cuts lifts pacing toward `80+`.
- **Keep `cleanTown` 4-zone living 3D city architecture (`park`, `street`, `plaza`, `school`) as default:** Lifted `mean luma` to `100 vs 101`, `edge density` to `12.7% vs 13.6%`, and visual score to `81/100`.

From "amazon-kuno" (2026-12-02, final 67.2: measured 65.2, visual 72 — new visual high; arc 80, sound 98):
- **Keep `skyBeam` narrow (`rTop <= 2.2`, `opacity <= 0.14`) and `flame` `size <= 2.2` (`make_story.py`):** Wide white beams (`rTop 4.2–5.2`, `opacity 0.22–0.24`) washed frames into grey fog walls and `flame size 2.8` + `jet` bloomed solid white (`effects 4/10`).
- **Avoid dark-on-dark outfits for night characters (`cast.json`):** Dark obsidian/crimson raiders (`#382024` / `#2c262a`) blended into dark night foliage (`check.jpg` 2439–2447); give night antagonists lighter shoulder bands or brighter warm key light.
- **Check OTS foreground clearance (`side >= 3.0`, `pull <= 3.2`) on every OTS shot:** `44b_still_stuck_ots` put Chief's torso across the left ~40% of the frame (`check.jpg` 2774–2782).
- **Vary reaction clips (`shrugOut`, `handUpQuick`, `reachForward`) instead of repeating `armsUp`:** Consecutive identical Y-poses reduced pose variety in comedy beats (`character style 8/10`).
- **Balance `forest` scene exposure & relief (`forest.ts`):** Dense green canopy lowered `mean luma` to `65 vs 101` (`colour 55`, also green hue differs from the red/blue target profile) and pushed `edge density` to `16.3% vs 13.6%`; brighter albedo defaults now built into `src/engine/sets/forest.ts`.

From "jembatan-nama" (2026-12-01, final 72.5: measured 73.1, visual 71; pacing 87, camera 85):
- **Keep bright glowing props/billboards (`glow > 1.2`) out of the 60–80 % caption band (`make_story.py`):** Bright cyan floor cracks (`glow: 2.0–2.1`) sitting at y ≈ 70 % reduced white caption readability and tricked `qa_score.py`'s white-glyph detector (`captions` dropped 90 → 51, height `0.101` vs `0.068`). Cap ground glow at `<= 1.1` or frame bright effects above/below the caption strip.
- **Keep night `exposure` around `0.94–0.96` (`NIGHT_POST.exposure`):** Dropping exposure to `0.88` dragged overall mean luma to `84 vs 101` and made dark night uniforms (`penjaga`, `wali`) blend into shadows; keep warm amber key light (`#ffc89e`) strong on foreground actors.
- **Restrain storm `rain` (`count <= 700`, `opacity <= 0.16`, `z` behind actors) and night `water` (`lineAmount <= 0.25`):** Dense bright rain and high-contrast Voronoi water grids degraded effects clarity (`effects 5/10`) and softened `detail` (10.9 % vs 13.6 %).
- **Render 5,000-frame videos in 250-frame chunks with `--concurrency=1` and `motionBlur: "off"` on `aerialKingdoms` (`render_chunks.ps1`):** Eliminated Chrome headless OOM crashes (500 frames @ `--concurrency=2` crashed at frame 477) and ran all 22 chunks with 0 failures.
- **Reserve wide whip-pans and impact shakes for true reveals/hits:** Overusing whips smeared captioned frames and blurred Canny edges (`detail` 58), while frequent storm rumble shakes blunted impact-only hits.

From "angka-satu" (2026-11-29, final 67.9: measured 67.9, visual 68):
- **Cut faster for Indonesian VOs (~140–150 WPM):** Indonesian words take more syllables/sec than English, so 80 shots over 175 s yielded 24 cuts/min (mean 2.47 s, pacing 48). Target 100–115 shots (1.4–1.6 s mean) by adding quick reaction/detail cuts inside multi-clause sentences.
- **Break dead-on frontal medium-shot monotony:** Use true tight close-ups (`dist 7.2–8.2`) for emotional peaks (whispers, trembling, shock) and vary 3/4 OTS plus high/low POV angles for dominance or kneeling beats (framing 5/10, angles 6/10).
- **Keep `aerialKingdoms` fog light (`density <= 0.0012`):** `DAY_FOG` density `0.0032` washed out the 175-stud-high opening aerial shot in pale cyan; lower fog on aerial scenes so the opening 2-second hook has strong contrast.
- **Dress alley/pipe backgrounds and interior walls behind actors:** Keep visible props/crates/lamps/buildings behind alley action and framed cabinets/windows behind `kitchen` dialogue so edge density rises from 9.0 % toward 13 %.
- **Cap white `skyBeam` opacity at `<= 0.22` (`src/engine/vfx/index.ts`):** Opacity `0.34–0.42` made shots 69–71 milky grey and bloomed over Bima's overhead `10` in shot 45; keep white shafts translucent and offset slightly behind glowing overhead numbers.

From the user's sound pack (2026-11-21):
- **Use the user's 18 labelled sounds in every video**, as `sfx/usage.md` says: pops and clicks on appearances and changes,
  whooshes on whips, risers ending on reveals (`lead` = the riser's length), `transition` on changes of place or time,
  `riser_fear` before the disaster, `money` on money. They are added to the rain, fire and crowd layers, not instead of them.

From the user's frame-by-frame review and round 3 (2026-11-21, final 75.3: measured 83.5, visual 56):
- **Faces must be alive in every shot** (the user). Nobody holds one expression: the speaker's mouth follows the words
  (`talk` on the actor), everyone blinks (automatic), expressions change on the meaningful word, eyes look at things
  (`look`). The generator adds a second expression to any actor left on one.
- **Walking and running must really travel** (the user). Give the actor `to` or `path`; attach what belongs to them
  with `follow` on the effect; move the camera with them. Keep crowds out of the walker's lane.
- **Crowds have faces and move** (the user): set `mood` to fit the beat and `walk` above 0 in street scenes.
- **Never put a table or prop between two characters and the camera side-on** (the user). Use over-the-shoulder,
  then a close-up, then a front two-shot with furniture low in the frame.
- **Day scenes need haze as well as a blue sky.** Keep fog density near 0.004 with a pale blue fog colour, and add
  bloom 0.3: a clean sky without haze reads flatter than the target.
- **Caption on the face:** in any close-up, keep the chin above 62 % of the frame height (the mop shot and Grandma's
  close-up failed). Check the last frame of each close-up.
- **Reviewer scores vary by about 4 points** between runs on similar pictures. Do not read a 2-point change as real;
  compare item by item.
- **Check a patch script saved its file.** An assertion half-way through a patch aborted before writing, and a
  20-minute render started on the old shots. Verify one changed line after every patch.

From "rain-liars" round 2 (2026-11-21, final 76.6: measured 84.1, visual 59):
- **A push-in on a close-up ends on a torso.** For close-ups use a push of 8 % at most (or a sideways drift only),
  so the last frame still holds the whole head. Check the LAST frame of each close-up, not the middle one.
- **The day act is the weak act.** `DAY_SUN` and `DAY_COOL` skies read as flat grey: give day scenes a blue sky with
  cumulus (`sky.top` bluer, `cloudCover` 0.35, brighter `cloudLight`), a warm key with visible shadows, and haze.
- **One street, one square, one kitchen is too few places for 2 minutes.** Plan at least six distinct locations and
  open each with a wide or high establishing shot; use one low angle for the threat.
- **The hero's saturated top looks pasted in at night.** Lower its saturation a step, or tint characters with the
  scene (lower hemisphere light, stronger coloured key) so they take the firelight.
- **White-outs:** cap bloom on shots with many flames (`post.bloom.strength` 0.35) and keep the lightning frame's
  exposure at 1.1.

From "rain-liars" (2026-11-20, final 74.4: measured 82.7, visual 55):
- **Too few sound effects** (the user, 2026-11-21: "very less sfx"). Hit and whoosh are not enough. Every video gets
  recorded sounds for what is on screen: fetch them with `scripts/sfx_fetch.py` and place them with `sfx` on the
  shots (rain-liars went from 17 sounds to 120: rain under every cloud, fire, pops, drips, thunder, crowd).
- **Close-ups show too much torso and crop the head.** Use camera target y 4.6-4.8 and distance 7.5-8.5 for a
  close-up, so the face sits in the upper-middle and the torso takes under half the frame.
- **Night flames blow out to white discs.** Keep `flame` size at 3 or less at night, or lower its burst and halo
  gain in `src/engine/vfx/index.ts`; add a `steam` puff above each as smoke.
- **Crowds stand in one flat row; sets are bare.** Use two or three crowd bands at different depths and at least two
  props in every shot longer than 1.5 s (kitchen and street especially).
- **Day and dusk scenes are flatly lit and skies are flat.** `DUSK_MAGENTA` needs cloud cover and a key from the
  camera side; always add the street fog override to `DAY_SUN`.
- **A resolved story ends in daylight, which flattens the arc score.** Grade the coda as late afternoon (lower
  exposure, warmer key) instead of full day.
- **A long video must be rendered with `--timeout=180000`**, and storyboards in batches of about 17 frames
  (`--frames=a-b`, then rename to three-digit numbers); frame files from short ranges get two-digit names.

Earlier:
- **Scenes are too still.** Both test videos measured a frame-to-frame change of 1.3–1.7 against the target's 9.6
  (QA category "camera", 48–49 of 100). In `story.json`: push in 15–25 % on every shot instead of 8–15 %; use more
  whip-ins on new subjects; put a crowd, a moving effect (embers, flames, fireballs, rain) or a second gesture in
  every shot longer than 1.5 s.
- **Frames are too empty.** Edge density 6–9 % against the target's 13.6 % (category "detail", 50–56). Stage shots with
  crowds, props and textured walls behind the subject; avoid framings that are mostly plain ground or sky.
- **Night shots run too warm.** Warmth in the last third was 2.8–3.0 times the first third; the target's is 1.7
  (category "arc", 51–66). For night shots add `lookOverrides` with a less saturated key light
  (`"color": "#ffd8c0"`) or a lower `post.grade.gain` red, and check the storyboard's colour score.
- **Cut more often.** By this tool's detector the target has 40 cuts per minute and a mean shot of 1.46 s. One shot
  per sentence is the minimum; add cuts on clause starts and punchline words.
- **Pauses.** The stand-in voice left a median pause of 0.56–0.58 s; the target's is 0.36 s. Ask the narrator to keep
  the gaps between sentences short.

## Built in

- **Scenes are too still / frames too empty** (first two tests): push-ins of 15-25 %, crowds and effects in every shot. Camera rose from 48 to 78 and detail from 50-56 to 75 on rain-liars. Now the default in the story helpers (`projects/rain-liars/make_story.py`).
- **Pauses too long:** `scripts/tighten_pauses.py` shortens them in the recording.
