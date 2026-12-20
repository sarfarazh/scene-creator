# Scene Creator · Mobile-first development plan

[Project brief](./project-brief.md) · [MVP specification](./mvp-spec.md) · [Live testing site](https://scene-creator.netlify.app/)

**Seven releases, each ending with a hands-on test on the live site.** The original cube viewport is the baseline. The first useful output is a still image. The first moving shot follows immediately, so we can test the entire path from camera choice to a saved phone video before expanding the library.

| Stage | What the creator can do on a phone | Main question for review |
|---|---|---|
| 1 | Frame two people and save a clean image | Can I get a usable still without learning the interface? |
| 2 | Direct and save a single push-in | Does the saved move match what I saw? |
| 3 | Explore eight framing choices and compare lenses | Can I find the intended composition by sight? |
| 4 | Follow a moving actor and combine movements | Does the camera feel attached to the action? |
| 5 | Shift focus during a move, completing all 13 techniques | Can I control when the audience notices something? |
| 6 | Cut between shots and export a short scene | Can I tell a coherent story and revise one shot easily? |
| 7 | Finish the scene across phone and desktop browsers | Can I trust the result on real devices? |

## Release and review routine

1. **Build and verify locally.** Keep each stage playable. Run the production build, stage-specific checks and previous core workflows. Check narrow phone, rotated phone and desktop layouts. Keep unfinished controls out of the live UI.
2. **Publish a tested stage.** Group work into one planned production push to `main` per stage. Use a Netlify Deploy Preview for extra iterations when available. Verify Netlify shows the intended commit as published, open the production URL and confirm the new behavior. Keep the previous working deployment available for rollback.
3. **Hand over the live test.** Send the same production link, stage number, short commit ID, steps below, expected result and known device limitations. Provide a small version label in Help so a tester can spot a stale build. Never put it in exports.
4. **Pause for the creator's test.** Record pass or revise, phone model, browser, orientation and the first point of friction. For export problems, note whether failure happened during rendering, saving or reopening. Fix blocking issues and retest before starting the next stage. Carry minor polish forward explicitly.

The editor is free to use. Rendering and encoding happen on the device. No AI calls, API keys, paid credits for individual exports or server-side rendering are needed. External generation services have their own costs.

**Hosting budget.** Under [Netlify's credit-based pricing](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/), seven successful production deploys at 15 credits each use 105 credits. [The credit-based Free plan](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/) includes 300 credits per month. Traffic, other team projects and additional production fixes can use more. Confirm the actual team plan and remaining balance before scheduling releases. Deploy Previews avoid the production deploy charge. Use [skip Netlify](https://docs.netlify.com/deploy/manage-deploys/manage-deploys-overview/) for documentation-only pushes.

## Interaction rules from the first release

- **Phone portrait is the primary workspace.** Start in Camera. Keep the image visible above a compact row of actions. Open one bottom sheet at a time for Scene, Shot or Export. Add the playback row and shot strip as those features ship. A collapsed sheet restores the full image.
- **Separate looking around from directing.** Only Director accepts 3D orbit, pinch and pan. A tap on a named subject is always an alternative to picking a small figure. Keep the sheet's scroll, the timeline scrub and the viewport gestures in separate regions.
- **Keep the frame stable.** Rotating the phone, opening a sheet or expanding browser controls must never change the lens, playhead or export crop. Respect safe areas. Aim for touch targets of at least 44 × 44 CSS pixels. Test at 360 CSS pixels wide and in short landscape layouts.
- **Desktop ships alongside mobile.** Reuse the same camera calculations, scene state and exports. Support pointer and keyboard, visible focus and side-by-side views on wide screens. Leave dedicated professional panels and commercial features for after the MVP.
- **Protect mobile resources.** Reuse one renderer, draw only visible views and stop rendering when idle. Lower interactive preview resolution if necessary while preserving composition. Keep export dimensions fixed and disclose any unsupported format before rendering.

## Stage 1 · First still and device check

**Deliver.** Replace the cube with the Handoff arrangement, including two distinct people, car, case and depth cues. Add a wide two-shot, Camera/Director switch, camera frustum, 16:9 and 9:16 choices, and current-frame PNG export. Use real-world dimensions and separate inspection and shot cameras.

**Early engineering check.** Test a two-second, 48-frame silent H.264 MP4 from a simple camera move through the same local render, encode, mux, save and reopen path planned for Stage 2. Put this diagnostic in a test build or a secondary device check. Test both orientations on a phone. A codec capability flag alone does not establish that saving works. Record an unsupported device explicitly and investigate a local fallback before promising video support there. Preserve PNG access throughout.

**Live test.** Open the site in portrait. Save the wide frame. Orbit around the car in Director, switch back and save again. Start a portrait-output version and open the saved image outside the browser.

**Pass.** Inspection leaves the composition unchanged. Both PNG sizes are correct and free of helpers. A phone can complete the still workflow without a desktop. Record the video diagnostic outcome separately. Covers the initial parts of A2, A5, A11 and A12.

## Stage 2 · One moving shot from start to finish

**Deliver.** Add Push-in, named subject selection, duration, play/pause, frame stepping and scrubbing. Evaluate motion by absolute frame number. Export any frame, the first and last PNGs and one silent MP4. On phones offer individual saves if multiple downloads are blocked. Add progress, cancel and a clear unsupported-device message.

**Live test.** Choose one person and a five-second push-in. Scrub backward, pause halfway, save a still, then save both endpoints and the clip. Open the movie on the phone. Cancel a second export and resume editing.

**Pass.** The camera advances smoothly at fixed focal length. A decoded five-second clip has 120 frames at 24 fps. Frames 0 and 119 match the endpoint compositions. A failed save cannot destroy the shot. Resolve or document device-specific encoding blockers now. Covers A2, A5, A9 and single-shot parts of A8 and A12.

## Stage 3 · A visual library for stills

**Deliver.** Add Street encounter. Expand Wide two-shot with Long lens, Worm's eye, Through the windshield, Top-down, Over the shoulder, Insert shot and Extreme close-up. These eight framing options plus Push-in bring the library to nine. Use illustrated cards, plain-language cues, named role selectors and Auto lens information. Offer a short list of compatible lens presets. Hide numeric rig controls. Support compatible push-ins on these framings.

**Live test.** Try to show the case, then the watcher over a shoulder, then both people together. Compare 35 mm and 85 mm on a clear single-person setup. Switch to a street without a car and check the windshield explanation.

**Pass.** Each view has a recognizable result. The same people stay in place when roles change. In the lens comparison, subject height stays within 5% while the background visibly changes. Invalid setups preserve the last valid view. Covers A6 and part of A1.

## Stage 4 · Tracking and continuous moves

**Deliver.** Add Walk down a street, a repeatable walk cycle and an authored route. Add Profile tracking, Follow shot and Crane up, reaching twelve techniques. Introduce **Add to shot**. Allow a rise during the second half of a follow or profile move. Show the path in Director and keep the lens fixed during the move.

**Live test.** Pick the walker, follow from behind for six seconds and add Crane up. Replay, scrub across the start of the rise and save the result. Compare the same walk filmed from the side.

**Pass.** One shot shows a continuous rise with no cut, jump or sliding feet. The walker reaches the same place at the same frame in both views. Attempts to combine conflicting tracking modes explain the issue. Covers the continuous portion of A4 and repeats A5.

## Stage 5 · Direct attention with focus

**Deliver.** Add Rack focus as the thirteenth card. Provide near and far target choices, visible depth blur in exported media and deterministic timing. Complete the [combination rules](./mvp-spec.md#5-composition-and-continuity), including movement plus focus. Measure the GPU cost of the focus pass on phones.

**Live test.** In Handoff, look over A toward B. Add a five-second push-in and shift focus from the case to B. Compare the first and last PNGs and replay the saved clip. Try selecting the same target twice.

**Pass.** The case is sharp first, B is sharp last and both remain readable during a single unbroken move. The clip matches the preview. Invalid choices cannot erase the current take. Verify each of the 13 cards in a suitable scene. Completes A1 and the final take of A3.

## Stage 6 · Tell a story with cuts

**Deliver.** Introduce **Add shot** alongside **Add to shot**. Add a compact strip of thumbnails, duration and total time. Support duplicate, insert, reorder, delete, selected-shot playback and full-sequence export. Provide move-left and move-right buttons as alternatives to dragging. Preserve the actor's scene clock across cuts.

**Live test.** Build the ten-second Handoff using a three-second wide two-shot, two-second insert and five-second combined shot from Stage 5. Reorder and restore the cards. Export the final shot and the full scene. In Walk down a street, cut from Follow plus Crane up to Profile tracking.

**Pass.** Handoff cuts on frames 72 and 120 and ends on frame 239. The final shot alone has 120 frames. The walking subject continues through the cut. Reordering never resets the set. Completes A3, A4, A7 and the sequence portion of A8.

## Stage 7 · Mobile release candidate

**Deliver.** Resolve issues found on physical phones. Check safe areas, heat and memory during repeated exports, backgrounding, an interrupted save, graphics context loss and missing codec support. Pause safely or report an interrupted export. Avoid promising recovery after the operating system discards an in-memory session. Finish keyboard navigation and wide-screen layout.

**Live test.** On Android Chrome and iPhone Safari where available, repeat Handoff in both ratios. Rotate mid-edit. Save a still and a movie, then reopen both. Try a 30-second sequence twice, cancel another export and retry. Repeat the core workflow on desktop. After assets load, disconnect the network and repeat local preview and export.

**Pass.** Run [A1–A12](./mvp-spec.md#8-acceptance-checks). Record the browser version, device, longest successful export, time taken and any visible differences. Mark untested devices as unverified. A still-only device remains useful but does not count as passing video export. Publish a clear support statement for the combinations actually verified.

## Review record

Use one entry per live build. A screenshot or short recording is useful when the issue is visual.

| Stage / commit | Device and browser | Task tried | Expected vs. observed | Pass or revise | Follow-up |
|---|---|---|---|---|---|
| 1 / v1.0.0 | Desktop Chrome, including phone-sized viewports | Save first still and check video | Both orientations rendered. Landscape files decoded as 1280 × 720 PNG and 48-frame H.264 MP4 at 24 fps. | Desktop check passed | Physical phone save and reopen pending |

## After the MVP

Use testing evidence to decide whether to prioritize broader device support, local project saving or a dedicated desktop workspace for professional filmmakers. Pricing, commercial accounts, teams and advanced production features are separate decisions. Keep AI services, reference management and general-purpose 3D editing outside this plan.
