# Moon Clone Factory (working title)

A new game, built from scratch. You are a little gray alien running a clone factory inside a hollow moon. Beam up cows, turn them into clones, load the rockets, and take over Earth city by city.

- Play: WASD, arrow keys, or press and drag. Walk near things to pick them up, drop them or buy them.
- `npm run dev`: play it while editing
- `npm test`: a stand-in player plays 12 minutes several times and times every new thing. It fails if any gap is over 30 seconds.
- `npm run build`: web version in `dist/`
- `npm run build:crazygames`: CrazyGames version in `dist-crazygames/`

| File | What it holds |
| --- | --- |
| `src/data.ts` | every price, speed, room, city and gift: change the balance here |
| `src/sim.ts` | the rules, with no drawing |
| `src/view.ts`, `src/models.ts`, `src/kit.ts` | the 3D look |
| `src/ui.ts`, `src/style.css`, `src/icons.ts` | buttons, bars and icons |
| `src/sfx.ts` | sounds and music, made in code |
| `src/platform.ts` | saving and the CrazyGames SDK |
| `docs/BRIEF.md` | the design brief |

Not built yet: ads, leaderboards, room 4, the ending, covers and the preview video.
