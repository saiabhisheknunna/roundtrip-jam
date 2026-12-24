# ROUNDTRIP

A cozy little mail-delivery game made for **Glitch's New Year Jam (2027)** with the theme **Full Circle**.

Ride your postal scooter around a tiny island village, toss boomerang letters into mailboxes, dodge the neighborhood dogs, and loop back to the Post Office before sundown.

## Endless Shifts & Bosses
- **Days 1–4**: Handcrafted starter neighborhoods (*Morning Lane*, *Mill Pond*, *Market Square*, *Autumn Lane*).
- **Infinite Procedural Days**: Fresh seasonal island villages keep generating forever with scaling houses, puddles, and roaming dogs.
- **Every 5th Day (`5, 15, 25...`) — Mini-Boss**: **Big Gus**, a grumpy bulldog who telegraphs charges across the yard. Bonk him with your boomerang letter to calm him down!
- **Every 10th Day (`10, 20, 30...`) — Boss**: **Rival Van V8**, an angry delivery truck that honk-charges, drops smashable cardboard crates, and enters Phase 2 with backup pups at half HP.

## Controls
- **WASD / Arrow keys** — Ride
- **Space / Left-Click** — Throw boomerang letter (aims at your cursor if clicking, or nudges toward the nearest mailbox on Space)
- **Shift** — Ring bike bell (short boost + startles nearby dogs)
- **R** — Restart day
- **P / Esc** — Pause
- **M** — Toggle sound

## How it fits "Full Circle"
1. **The mail route** is a closed loop that always starts and ends at the Post Office.
2. **The boomerang letter** flies out, hits mailboxes or bonks roaming dogs, and curves right back into your basket. Catching it boosts your score multiplier and speed.
3. **The 5 days** go from a quiet morning lane up to New Year's Eve, closing out the year and looping back home.

## Files
```
roundtrip-jam/
├── index.html
├── style.css
├── js/
│   ├── sound.js      # Web Audio foley beeps
│   ├── sprites.js    # Cartoon ink-outline drawing helpers
│   ├── levels.js     # 5 island village maps
│   └── game.js       # Movement, boomerang physics & loop
├── worklog.md
├── submission.md
└── README.md
```

## Running locally
Open `index.html` in a browser, or upload `roundtrip-itch.zip` to itch.io as an HTML5 browser game.

## Credits
Everything is drawn in HTML5 Canvas 2D and synthesized with the Web Audio API. No external assets, libraries, or AI-generated art/audio were used.
