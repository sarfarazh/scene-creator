# Scene Creator · Progress

[Live app](https://scene-creator.netlify.app/) · [Development plan](./development-plan.md) · [MVP spec](./mvp-spec.md) · [Brief](./project-brief.md)

## Current status

**Stage 2 of 7 · v1.1.1 · [Live on Netlify](https://app.netlify.com/projects/scene-creator/deploys/6b282b2261615029b47bbdc7).** Stage 1 is approved. Stage 2 is awaiting creator review on a physical phone. Stage 3 covers the visual shot library and lens comparisons.

**Next check** — Ask a first-time phone user what they expect Play to do for each shot and whether dragging in Director will change the export. Compare their answers with what they see. For Move closer, play five seconds, scrub to the middle and export the current PNG, both endpoints and the MP4. Reopen the clip and compare the endpoints. Cancel a second render and check that the paused frame is preserved. Record the device, browser and result here.

**Limits** — One Handoff scene and one shot at a time. MP4 requires local H.264 encoding. Stills remain available when encoding fails. No project persistence.

## Short log

| Date | Contributor | Release | Change and verification |
|---|---|---|---|
| 2026-12-21 | Codex | Stage 2 · Recording review | Both clips show a laptop with the earlier interface. The timeline advances on the intentionally static Wide two-shot. The tester tried to frame an over-the-shoulder shot by orbiting in Director while the camera preview stayed fixed. Retest the new Play hints and check whether users can find the planned Stage 3 shoulder framing. |
| 2026-12-21 | Codex | [Stage 2 · v1.1.1](https://github.com/sarfarazh/scene-creator/commit/58aa9da) | Added Move closer (Push-in), Show both (Wide two-shot) and a Play hint that follows the subject or duration. All 10 tests passed. Verified the live camera move (120 frames) and still view (24 frames) in desktop Chrome at 360 × 780. The original report remained open at release. |
| 2026-12-21 | Codex | Stage 2 · Open feedback | A first-time tester reported no movement after Play. The live default push-in moved from frame 1 to 120 in desktop Chrome at 360 × 780. Confirm the selected shot, whether the counter and picture changed, and what motion the tester expected. Device and browser unknown. |
| 2026-12-21 | Codex | [Stage 2 · v1.1.0](https://github.com/sarfarazh/scene-creator/commit/1846e68) | Added push-in toward either actor or the case, 1–10 s timing, playback, scrubbing, stepping and PNG/MP4 exports. Ten tests passed. Checked cancellation, both 120-frame clips against endpoint PNGs, and landscape frame 62. Verified live MP4 rendering and phone-sized layouts in desktop Chrome. |
| 2026-12-21 | Codex | [Stage 1 · v1.0.0](https://github.com/sarfarazh/scene-creator/commit/8e61dbf) | Shipped Handoff, Camera and Director views, two aspect ratios, still export and an encoding check. Creator approved. |

## Contributor handoff

Update **Current status** and add one dated row above the last entry for each meaningful change or review. Include your name, commit or PR when available, what you verified and anything outstanding. Keep decisions and detailed requirements in the linked documents. Distinguish a live deployment from creator approval.
