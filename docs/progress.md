# Scene Creator · Progress

[Live app](https://scene-creator.netlify.app/) · [Development plan](./development-plan.md) · [MVP spec](./mvp-spec.md) · [Brief](./project-brief.md)

## Current status

**Stage 2 of 7 · v1.1.0 · Release candidate.** Stage 1 is approved. Stage 2 needs a live phone review. Stage 3 covers the visual shot library and lens comparisons.

**Next check** — On a phone, play a five-second push-in, scrub to the middle and export the current PNG, both endpoints and the MP4. Reopen the clip and compare the endpoints. Cancel a second render and check that the paused frame is preserved. Record the device, browser and result here.

**Limits** — One Handoff scene and one shot at a time. MP4 requires local H.264 encoding. Stills remain available when encoding fails. No project persistence.

## Short log

| Date | Contributor | Release | Change and verification |
|---|---|---|---|
| 2026-12-21 | Codex | Stage 2 · v1.1.0 | Added a fixed-lens push-in toward either actor or the case, 1–10 s timing, playback, scrubbing, stepping and local PNG/MP4 exports. Ten automated tests passed. Desktop Chrome verified cancellation and a 120-frame portrait clip against both PNGs. |
| 2026-12-21 | Codex | [Stage 1 · v1.0.0](https://github.com/sarfarazh/scene-creator/commit/8e61dbf) | Shipped Handoff, Camera and Director views, two aspect ratios, still export and an encoding check. Creator approved. |

## Contributor handoff

Update **Current status** and add one dated row above the last entry for each meaningful change or review. Include your name, commit or PR when available, what you verified and anything outstanding. Keep decisions and detailed requirements in the linked documents. Distinguish a live deployment from creator approval.
