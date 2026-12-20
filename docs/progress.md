# Scene Creator · Progress

[Live app](https://scene-creator.netlify.app/) · [Development plan](./development-plan.md) · [MVP spec](./mvp-spec.md) · [Brief](./project-brief.md)

## Current status

**Stage 5 of 7 · v1.6.0 · [Live](https://scene-creator.netlify.app/).** All 13 techniques are available. Shift attention (Rack focus) works alone or with compatible shots. Focus can reframe a shot to include both targets while preserving the lens. Stage 1 is approved. Stages 2–5 await physical phone review. Stage 6 covers cuts.

**Next check** — On a phone, choose Handoff, Look past someone, Orange jacket and Move closer. Apply Focus from Briefcase to Teal jacket. Compare the five-second clip and endpoint PNGs. After playback, record the phone, browser and GPU blur timing shown under Help if supported. Phone GPU performance remains unmeasured.

**Earlier walking check** — On a phone, try Walk behind with Rise up. Scrub across 3 seconds, replay and export. Switch to Move alongside at the same frame and check the stride and camera path in Explore scene.

**Hosting fault, not seen on recheck** — On 21 Dec, 01:18–01:20 IST, the live site returned intermittent HTTP 500 (“Error - Request ID: …”): 12 of 100 requests, then 3 of 30. Netlify’s status page showed no incident and the cause is unknown. Two later samples of 100 requests (01:22 and 01:23) all succeeded. If it returns, send Netlify support the request ID.

**New in v1.4.0** — **Undo** (and Ctrl+Z) at the creator’s request, plus an on-screen W A S D / Q E guide in desktop **Explore scene**; keys light up when pressed. The guide is hidden on touch screens, narrow windows and short windows.

**New in v1.3.0** — **Put camera here** in Explore scene, at the creator’s request (21 Dec). This replaces the earlier advice against free camera placement. Frame lines show the current lens; the placed angle becomes **Your angle** and can push in. Added **Start from my shot** and W A S D / Q E walking on desktop. Not yet tried by touch on a physical phone, where the Explore view is small. A placed camera can sit inside the car or a person; the preview shows it.

**Earlier tester follow-up** — Give the first-time tester the live app and ask for the angle they described (from behind one person’s shoulder). Do not explain how. Note whether they find **Look past someone**, whether **Whose shoulder?** makes sense and whether they expect dragging in **Explore scene** to change the export. Then ask them to show the case, compare 35 and 85 mm on **Isolate someone**, and say what **Inside the car** shows. Record device, browser and first point of friction.

**Limits** — One shot at a time and no project persistence. MP4 requires local H.264 encoding. No physical phone has been tested for v1.2.0 or later.

**Carried forward** — **Inside the car** shows a dashboard edge and one pillar and may not read as a windshield. The export header for shoulder shots is wordy (“Past Teal jacket · Orange jacket”). In a short landscape window, **Explore scene** wraps to two lines.

## Short log

| Date | Contributor | Release | Change and verification |
|---|---|---|---|
| 2026-12-21 | Codex | [Stage 5 · v1.6.0](https://github.com/sarfarazh/scene-creator/commit/b96b04e) | Added depth blur, reversible middle-third focus and an Explore distance readout. 35 tests passed. Opened all 13 techniques, checked duplicate rejection, compared portrait PNGs and replayed the local MP4. Verified live five-second 50 mm shoulder push-in and landscape MP4 in desktop Chrome. Blur draw averaged 0.33 ms across five desktop GPU samples. |
| 2026-12-21 | Codex | [Stage 4 · v1.5.0](https://github.com/sarfarazh/scene-creator/commit/881c21d) | Added a repeatable walk, follow, profile tracking, crane up and combined paths. 25 tests passed, including planted feet and fixed-lens replay. Checked conflict handling and switched views at frame 102. Rendered six-second landscape profile MP4 locally and portrait follow MP4 on Netlify in desktop Chrome at 360 × 780, both with a rise. |
| 2026-12-21 | Claude | [Stage 3 · v1.4.0](https://github.com/sarfarazh/scene-creator/commit/099cbc6) | Added Undo and the keyboard guide. 22 tests passed. In desktop Chrome: undid a placed camera, a drag, key walking, aspect, duration, lens and shot back to the start. Checked 360 and 320 px headers. Creator approved the deploy. Live: undid a placed camera and a key walk, no console errors, 100 of 100 requests succeeded. |
| 2026-12-21 | Claude | [Stage 3 · v1.3.0](https://github.com/sarfarazh/scene-creator/commit/403242d) | Added camera placement from Explore scene. 20 tests passed, including frame lines matching the shot. In desktop Chrome: walked, placed, changed lens, exported PNG and MP4, checked 360 × 640 and 740 × 360 layouts. Creator approved the deploy. Live: walked, placed the camera, rendered a 1 s MP4, no console errors, 100 of 100 requests succeeded. |
| 2026-12-21 | Claude | [Stage 3 · v1.2.2](https://github.com/sarfarazh/scene-creator/commit/1894d0c) | A failed load of the MP4 module now says so, notes that PNG still works and that reloading resets the shot. Before, it blamed H.264 support. Forced the failure locally and confirmed PNG export; 17 tests passed. Live: published, 1 s MP4 rendered in desktop Chrome, 100 of 100 requests succeeded. |
| 2026-12-21 | Claude | [Stage 3 · v1.2.1](https://github.com/sarfarazh/scene-creator/commit/26f2f1b) | Finished the release check. The shoulder push-in shrank the foreground shoulder to as little as 34% of its starting area; it now stays in frame for both people, both ratios and both lenses. Export header names the shoulder. 17 tests passed. In desktop Chrome at 360 px: no horizontal overflow, street-scene explanations shown, portrait PNGs and a 1 s MP4 rendered locally. Live: v1.2.1 published, portrait PNG rendered, 35/85 mm compared, no console errors. |
| 2026-12-21 | Codex | [Stage 3 · v1.2.0](https://github.com/sarfarazh/scene-creator/commit/9f4ddb8) | Added the visual shot picker, shoulder reversals, Street encounter and lens comparison. Renamed the views to Shot preview and Explore scene. The person being looked at follows from **Whose shoulder?**, so there is no second selector. Fixed a lens-comparison height error, narrow-screen overflow and a building blocking Explore scene. |
| 2026-12-21 | Codex | Stage 2 · Recording review | Both clips show a laptop with the earlier interface. The timeline advances on the intentionally static Wide two-shot. The tester tried to frame an over-the-shoulder shot by orbiting in Director while the camera preview stayed fixed. Retest the new Play hints and check whether users can find the planned Stage 3 shoulder framing. |
| 2026-12-21 | Codex | [Stage 2 · v1.1.1](https://github.com/sarfarazh/scene-creator/commit/58aa9da) | Added Move closer (Push-in), Show both (Wide two-shot) and a Play hint that follows the subject or duration. All 10 tests passed. Verified the live camera move (120 frames) and still view (24 frames) in desktop Chrome at 360 × 780. The original report remained open at release. |
| 2026-12-21 | Codex | Stage 2 · Open feedback | A first-time tester reported no movement after Play. The live default push-in moved from frame 1 to 120 in desktop Chrome at 360 × 780. Confirm the selected shot, whether the counter and picture changed, and what motion the tester expected. Device and browser unknown. |
| 2026-12-21 | Codex | [Stage 2 · v1.1.0](https://github.com/sarfarazh/scene-creator/commit/1846e68) | Added push-in toward either actor or the case, 1–10 s timing, playback, scrubbing, stepping and PNG/MP4 exports. Ten tests passed. Checked cancellation, both 120-frame clips against endpoint PNGs, and landscape frame 62. Verified live MP4 rendering and phone-sized layouts in desktop Chrome. |
| 2026-12-21 | Codex | [Stage 1 · v1.0.0](https://github.com/sarfarazh/scene-creator/commit/8e61dbf) | Shipped Handoff, Camera and Director views, two aspect ratios, still export and an encoding check. Creator approved. |

## Contributor handoff

Update **Current status** and add one dated row above the last entry for each meaningful change or review. Include your name, commit or PR when available, what you verified and anything outstanding. Keep decisions and detailed requirements in the linked documents. Distinguish a live deployment from creator approval.
