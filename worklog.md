# Daily Worklog — ROUNDTRIP

**Team:** EXECUTIONERS (SaiAbhishek Nunna & Sadhari Varshini)  
*(Adjust dates if needed to match your exact jam workdays: Jan 1 – Jan 8, 2027.)*

## 2027-01-01
- **Who:** SaiAbhishek Nunna & Sadhari Varshini
- **Did:** Brainstormed ideas for *Full Circle* and landed on **ROUNDTRIP**, a bright top-down mail-delivery game where both the island road and your thrown letter go full circle.
- **Struggled with:** Getting the scooter handling right—added light drift and a trailing scarf so corners feel snappy.
- **Next:** Boomerang letter return curve and mailbox hit detection.

## 2027-01-02
- **Who:** SaiAbhishek Nunna (boomerang & controls), Sadhari Varshini (playtesting & tuning)
- **Did:** Built the boomerang letter throw (`Space` and mouse click), return pull, catch combo bonus, and bike bell boost (`Shift`).
- **Struggled with:** Missing mailboxes by a few pixels on Space throws. Added a gentle auto-aim cone toward the nearest open mailbox when using keyboard.
- **Next:** Draw the village houses, Post Office, puddles, trees, and roaming dogs.

## 2027-01-03
- **Who:** Sadhari Varshini (art helpers & visuals), SaiAbhishek Nunna (level layout)
- **Did:** Created `js/sprites.js` with thick espresso outlines and flat warm colors, plus the handcrafted starter days (1–4) in `js/levels.js` (*Morning Lane*, *Mill Pond*, *Market Square*, *Autumn Lane*).
- **Struggled with:** Placing houses and mailboxes so dogs patrol the road without unfairly trapping the player.
- **Next:** Infinite procedural days plus boss encounters.

## 2027-01-04
- **Who:** SaiAbhishek Nunna (procedural generator & boss AI), Sadhari Varshini (visual telegraphs & testing)
- **Did:** Upgraded `js/levels.js` to run infinitely with seasonal palettes, added **Big Gus** (bulldog mini-boss) on every 5th day and **Rival Van V8** (delivery truck boss with smashable crates and Phase 2) on every 10th day. Added quick-jump buttons in **DAYS** for Day 5 and Day 10.
- **Struggled with:** Keeping boss telegraphs obvious without cluttering the village; solved with dashed charge lanes and a `!` indicator.
- **Next:** Health bar, sound polish, and submission packaging.

## 2027-01-05
- **Who:** Sadhari Varshini (sound, HUD/health bar, docs), SaiAbhishek Nunna (packaging & itch.io fix)
- **Did:** Added a `5/5 HP` player health bar (green → yellow → red) with `KNOCKED OUT!` fail state separate from `SUNDOWN!`, Web Audio foley in `js/sound.js`, sunset tint, README, report, cover thumbnail, and `roundtrip-itch.zip` (fixed POSIX forward-slash paths for itch.io).
- **Struggled with:** Balancing damage values so bosses feel scary but fair (`-1 HP` dogs/Big Gus, `-2 HP` Rival Van V8) and fixing Windows zip path separators for itch.io.
- **Next:** Final check on itch.io and submit to the jam page.
