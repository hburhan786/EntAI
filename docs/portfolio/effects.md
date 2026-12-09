# Named effects for the portfolio (Nova picks, Rex trims)

From reel "10 named website effects AI can build" (Charles Liu), 2026-12-09. Name the effect in every prompt: Claude only builds what you name.

## Where each effect goes
| Effect | Use on the site | Difficulty | Assets to prepare | Verdict |
|---|---|---|---|---|
| Particle portrait | **Hero:** Burhan's photo turns into a 3D point cloud and re-forms | Hard (three.js) | Photo with a clean background | **Signature, keep** |
| Exploded view | **"Mon équipe IA":** the Dev Sensei tower splits into its floors on scroll, with each robot labelled, then reassembles | Hard (three.js) | Reuse the city's tower model and robots | **Keep** |
| Spiral gallery | **Projects:** project cards orbit the headline "Built with an AI company" | Medium/hard | One screenshot per project | **Keep** |
| Image accordion | **Project cards on phones:** tap to expand one, the others shrink | Easy | Same screenshots | **Keep** (phone fallback for the spiral) |
| Before/after hero | **Case studies:** drag the divider from "the reel" to "what we built" (for example a reel, then Reel Brain) | Easy | Before and after images | **Keep** |
| ASCII animation | **Timeline:** a short Claude Code clip redrawn in text characters (a tech nod) | Easy/medium | 5 s screen recording | **Keep, small** |
| Venom button | **"Me contacter" button** on desktop only | Medium | none | Optional, one button max |
| 3D parallax | Overlaps the particle portrait | Medium | Depth map | Skip (fallback idea for the hero) |
| Liquid distortion | Section transition | Hard (shader) | none | Skip: heavy, adds little |
| Dither explosion | Could open the brag video | Hard (shader) | none | Skip on the site; maybe in the video |

## Rex's rules
- At most **3 heavy WebGL effects** on the page: particle portrait, exploded view, spiral gallery. Load each only when it scrolls into view.
- The hero shows the plain photo first (fast LCP), then the particles start.
- Phone: hover and cursor effects get tap or still versions; the spiral becomes the accordion.
- `prefers-reduced-motion`: every effect has a still version.
- Lighthouse 90 or more on a phone, or an effect gets cut.

## Prompt formula (both reels together)
Reference site + named effect + designer skill. Example:
"Using the dev-sensei-designer skill and the style of <reference>, build a **particle portrait** hero in three.js from `me.jpg`: the photo shows first, then turns into a point cloud that follows the cursor and re-forms; phone and reduced-motion show the still photo."

## Possible extra project
An "Effects Lab" page: one live demo per effect, with the prompt used, the code, and the fallback. It's good proof for Paris agencies, and it can become a sales demo for the web-studio idea. Decide when the site work starts.

## Already live in the artifacts (2026-12-09, test run for the site)
- **Dev Sensei City:** exploded view. Tap a building and its floors fly apart, each floor and robot labelled; tap a floor label to enter it. Source `org/map/v2/src/main.js`.
- **Reel Brain Lab:** image accordion of reels that became projects, each with a before/after slider ("the reel said" vs "what we built"). Source in project files `reel-bot/tracker-artifact/index.html`.
- **AI Learning Academy:** belt ceremony. Particles assemble into the belt and burst into streaks on tap (dither-explosion style), plus sparks on each "Mission done". A "Preview the belt ceremony" button is in the Belts card. Source in project files `learning/academy-artifact/index.html`.
All three have phone and reduced-motion fallbacks.
