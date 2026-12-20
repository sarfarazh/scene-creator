# Scene Creator · MVP specification

[Project brief](./project-brief.md) · [Stage plan and live tests](./development-plan.md) · **Design target** · No implementation is implied by this document.

The repository starts with a Three.js inspection viewport, orbit controls, grid and demo cube. The MVP adds a shared set, a separate shot camera, 13 visual techniques, a shot sequence and clean still and video exports.

## 1. Scope and decisions

**Core requirements.** Keep all composition and rendering deterministic and local. Use life-size assets with preset staging. Let the user direct subjects through camera choices, combine techniques within a take, cut between takes and export any frame or a playable video. Both workflows must work without a model, credentials or a backend.

**Proposed defaults for the first implementation.** These decisions make the requirements testable and can change after prototyping. The lens values, scene layouts, combination rules and timing conventions below are also proposals.

| Decision | Starting point |
|---|---|
| Target | Mobile browsers first, with Android Chrome and iPhone Safari as the initial test pair. Support the full core workflow on desktop with keyboard and pointer. Check WebGL 2 and encoding capability at runtime. |
| Working units | One Three.js unit per meter, Y up. Asset dimensions are authored once. |
| Presentation | Neutral shaded stand-ins, distinct muted colors for people, visible ground contact and readable depth cues |
| Canvas | Landscape 16:9 at 1280 × 720 or portrait 9:16 at 720 × 1280. Choose once per sequence. |
| Time | 24 fps, five seconds initially. Offer 1–10 seconds per shot in one-second steps. Target at least 30 seconds per sequence. |
| Output | PNG stills and silent H.264 MP4 video. Verify the encode and mux path on target hardware before release. |
| Storage | One editable scene in memory. Warn before discarding unsaved work. Project files, cloud sync and cross-session recovery are deferred. |

## 2. First-use experience

1. Choose a scene arrangement and aspect ratio. Open with an immediately exportable wide view. A user can finish here by downloading a still.
2. Pick an illustrated technique. Each card includes its film term, a plain-language cue and a representative view. Show required roles such as **Look over** and **Look at**.
3. Select subjects by name or by picking a stand-in. Offer valid choices from the scene. Show the resulting camera view and the selected lens immediately.
4. Optionally add a compatible move or focus change, choose duration, or add a new shot. **Add to shot** preserves a continuous take. **Add shot** creates a cut.
5. Play, pause, scrub or step by one frame. Export the current frame, a shot's endpoints, the selected shot or the full sequence.

### Workspace

On a phone, start with the camera preview and show one large view at a time. A labeled switch opens the director view. Put choices in a collapsible bottom sheet and keep playback reachable. Screen rotation changes the layout only. The chosen output ratio stays fixed. On a wide desktop, use the extra space for simultaneous views when practical. Both layouts use the same scene and frame state.

| Surface | Behavior |
|---|---|
| Director view | Reuse orbit, pan, zoom and reset for inspection. Show camera body, frustum, subject markers and movement path. Display focus target and distance when relevant. |
| Place the camera | Explore scene shows frame lines for the current lens. **Put camera here** turns that viewpoint into a custom shot with the same framing. **Start from my shot** moves the observer to the shot camera for adjustment. Keyboard: W A S D walks, Q E lowers and raises. No numeric controls. |
| Undo | A button and Ctrl/Cmd+Z step back through shot changes and Explore camera moves. Camera moves in quick succession count as one step. Switching views and playback are not steps. No redo. |
| Camera preview | Render the exact export aspect ratio from the shot camera. Fit with surrounding empty space when needed. Keep controls, technical labels and guides outside the exported image. |
| Shot library | Offer all 13 techniques. Explain unavailable options in plain language and point to a compatible subject or arrangement. |
| Shot strip | Show ordered cards with thumbnails, durations, technique names and a playhead. Support select, duplicate, reorder, delete and insert. Keep at least one shot. Show current time and total duration. |

Orbiting or resetting the director view, resizing the browser or hiding the grid must leave the shot camera unchanged. Only **Put camera here** copies the observer viewpoint into a shot. Support keyboard access, visible focus and text labels for essential controls. Provide named subject selectors as an alternative to 3D picking.

## 3. Real-world staging

Use authored placements and named roles so a user can stage a scene without translation, rotation or scale controls. Each person has persistent identity, facing direction and anchors for eyes, shoulders, torso, hands and feet. Cars expose windshield and hood anchors. Props expose a center and bounds. Buildings, posts and road markings provide depth and parallax.

| Starter arrangement | Contents and action | What it makes possible |
|---|---|---|
| Handoff | Two adults at different depths, parked sedan, case on hood, columns. The case and far person are visible together from behind the near person. | Windshield framing, insert, over-the-shoulder, rack focus and the [brief's example](./project-brief.md#example--the-handoff) |
| Street encounter | Two adults facing each other across an open street with building fronts | Wide two-shot, reverse viewpoints, long lens, overhead and eye detail |
| Walk down a street | One walking adult on a clear route past a parked car, posts and buildings | Side tracking, following, low angles and rising reveals |

Use plausible dimensions such as a 1.75 m adult, 4.6 m sedan, 2.1 m door and 3 m story height. Vary placement through the arrangement and role selection. Swapping who the camera looks at must not teleport either actor.

The walk uses a fixed authored speed and animation synchronized to distance traveled. Supply a path long enough for the supported sequence, then hold at the endpoint. Evaluate movement against **scene time** across cuts. Camera changes never restart the walk. Static arrangements stay still. Replacing an arrangement resets its sequence only after confirmation.

## 4. The 13 techniques

All 13 cards must work as entry points. A framing card supplies a camera setup. A movement or focus card also supplies a suitable default framing when chosen first. The focal lengths below seed Auto for a standalone choice. Adding a technique preserves the shot's existing lens.

| # | Technique and cue | Required roles | Auto lens | Visible result |
|---|---|---|---:|---|
| 01 | Rack focus · Shift attention | Near and far targets | 50 mm | Both targets are visible. Sharpness travels from the first depth to the second without changing focal length. |
| 02 | Long lens · Isolate someone at a distance | Person | 135 mm | A distant camera frames the person through a narrow field of view. Background scale reflects that viewpoint. |
| 03 | Worm's eye · Look from the ground | Person | 24 mm | Camera sits about 0.1 m above the ground and frames feet or looks upward toward the subject. |
| 04 | Through the windshield · Watch from inside a car | Car and exterior target | 35 mm | Interior viewpoint keeps dashboard or windshield edges visible around the target. |
| 05 | Profile tracking · Move alongside | Walking person | 40 mm | Camera moves parallel to the subject, maintaining a side view as the surroundings pass. |
| 06 | Follow shot · Walk behind | Walking person | 35 mm | Camera stays behind the subject and follows the route at a stable offset. |
| 07 | Top-down · Look straight down | Person, pair or prop | 24 mm | Camera sits above the chosen bounds and aims vertically down with a stable screen orientation. |
| 08 | Over the shoulder · Look past someone | Foreground person and different subject | 50 mm | A shoulder anchors one edge while the far subject remains readable. |
| 09 | Insert shot · Show a detail | Prop or hand | 85 mm | The selected detail dominates the frame with enough surrounding context to identify it. |
| 10 | Extreme close-up · Fill the frame with eyes | Person | 100 mm | Eye region fills the frame without crossing the face geometry. |
| 11 | Push-in · Move closer | Person or prop | 50 mm | Camera physically advances toward the target. Subject size increases with fixed focal length. |
| 12 | Crane up · Rise to reveal the surroundings | Person or pair | 28 mm | Camera gains height while maintaining a visible subject and revealing more of the set. |
| 13 | Wide two-shot · Show both people | Two different people | 35 mm | Both people and the space between them fit inside the frame. |

## 5. Composition and continuity

### Inside a shot

Represent a take with a base setup, an optional tracking mode, an optional additional move and an optional focus transition. Use deterministic presets for timing. The user does not edit curves, coordinates or numeric camera paths.

| Starting setup | Available additions | Behavior |
|---|---|---|
| Over the shoulder, wide two-shot or long lens | Push-in and/or rack focus | Keep required roles visible. Advance for the full shot and shift focus during the middle third if selected. |
| Insert, extreme close-up or worm's eye | Push-in | Limit travel before the target clips or the camera enters geometry. |
| Through the windshield | Rack focus | Hold the interior viewpoint. Require two visible exterior targets at different depths. |
| Profile tracking or follow | Crane up | Continue tracking throughout. Blend in the rise over the second half, with no position jump. |
| Top-down | Hold | Maintain a vertical view with a stable up direction. |

Standalone push-in and crane up start from a subject-facing medium or wide setup respectively. Standalone rack focus starts with a view containing both targets. Support at least the combinations above. A move can occur only once within a shot. A new base setup replaces the current one only when explicitly selected. Never silently insert a cut or drop an incompatible choice.

**Example.** In the handoff, choose **Over the shoulder**, look over A toward B, add **Push-in**, then add **Rack focus** from the case to B. The camera advances without zooming. The case is sharp at the start, both targets remain visible and B is sharp at the end. All three techniques occupy one shot card.

### Across cuts

Each card has its own camera setup and duration. Adjacent cards share the same world and actor clock. At the boundary, switch camera state on the first frame of the next shot. No automatic dissolve, interpolation across the cut or duplicate boundary frame. Reordering or changing duration recomputes later start times and revalidates framing. Previewing a selected shot uses its original scene start time.

### Invalid combinations

- If a role is missing, name it. For example, “Choose a second person for a wide two-shot.”
- If targets coincide in depth or cannot both be seen, explain why the focus change is unavailable.
- If the move would pass through a wall, try a shorter valid path. If the effect becomes imperceptible, keep the previous valid setup and offer a different view or a cut.
- Reject conflicting directions such as side tracking and rear follow on the same shot. Offer **Add shot**. Keep the current setup intact on cancel.

## 6. Lens and focus behavior

Use a perspective camera with rectilinear projection. Show the resolved focal length and sensor convention in the editor. Default to **Auto**. A compact optional menu can offer compatible fixed presets from 24, 28, 35, 40, 50, 65, 85, 100 and 135 mm. No manual sensor, aperture, focus-distance or transform inputs are required. An expert can inspect the computed settings without opening a separate editor.

- **Sensor convention.** Use a 36 mm long edge, cropped to the selected aspect ratio. For landscape 16:9 the active area is 36 × 20.25 mm. For portrait 9:16 it is 20.25 × 36 mm. Keep output aspect independent of browser dimensions.
- **Projection.** Set the Three.js vertical field of view in degrees from `2 × atan(activeHeightMm / (2 × focalLengthMm))`, converting radians to degrees. At 50 mm in landscape the horizontal field of view is about 39.6°.
- **Framing.** Solve camera placement using target bounds and screen margins. On a lens change, adjust camera distance to preserve starting subject size where possible, then recompute the move. A change in viewpoint alters perspective. Changing focal length alone changes the field of view.
- **Focus.** Evaluate target depth along the camera's viewing axis each frame. Render visible near/far blur in both preview and output. Interpolate focus between target depths during a rack. Keep framing fixed unless a separate move is active. A focus marker by itself is insufficient.
- **Limits.** Protect against clipping and unintended occlusion along the path. Exclude intended framing elements such as a foreground shoulder from blanket obstruction checks. Disable infeasible lens choices and explain why. Optical simulation covers projection and illustrative depth of field. It excludes lens-specific distortion, breathing and calibrated bokeh.

## 7. Deterministic playback and export

Keep the scene definition separate from the viewport and renderer. Store stable entity IDs, the arrangement, aspect ratio, frame rate and ordered shots. Each shot stores its duration in frames, technique choices, role bindings and lens selection. Derive start frames from the sequence. Store no editor orbit state in the shot camera.

1. Evaluate a frame from the scene definition and its absolute frame index. Determine the active shot, evaluate actor poses in scene time, then evaluate camera and focus in shot time.
2. For a shot with N frames, sample indices 0 through N−1. Use local index divided by N−1 for normalized camera progress, with zero for a one-frame shot. The first and last encoded frames must show the designed endpoints.
3. Use the same evaluation and camera render path for preview, PNG and video. Live playback may skip display frames to keep time. Export must render every frame in order with timestamps derived from its index, independent of display refresh rate or rendering speed.
4. Render only world geometry through the shot camera. Exclude camera helpers, frustum, axes, grid, labels, controls, guides, watermarks and editor padding. Preserve intended subjects, ground, shadows and depth of field.

| Command | Result |
|---|---|
| Export current frame | One PNG at the displayed scene frame, even before playback |
| Export first and last | Two clearly named PNGs for the selected shot's first and last encoded frames |
| Export shot | One MP4 of the selected take with timestamps rebased to zero and scene motion preserved |
| Export sequence | One MP4 containing the ordered shots and their cuts |

Name files with shot or sequence identity and frame number where relevant. Show progress and cancellation. Freeze an export snapshot so edits cannot change an in-progress render. Release encoder and temporary resources on completion, failure or cancellation. Keep the editable scene intact.

Check WebGL and the chosen video codec/configuration before attempting export. Use a browser encoder and MP4 muxer with bounded queues. If MP4 encoding is unavailable, explain the limitation and keep PNG export usable. Never upload the scene, disguise another container with an MP4 extension or silently lower output quality.

## 8. Acceptance checks

| ID | Test | Pass condition |
|---|---|---|
| A1 | Load each starter arrangement and exercise the library | All 13 cards have a working example across the arrangements and satisfy their visible results. Missing roles have actionable explanations. |
| A2 | Export immediately, then scrub and export another still | Each PNG shows the selected composition without starting video export or playback. |
| A3 | Build the 3 s wide, 2 s insert and 5 s combined handoff | At 24 fps the cuts occur at frames 72 and 120. Frames 120–239 form one continuous push-in with a visible case-to-person focus change. |
| A4 | Follow a walker, add crane up, then cut to profile tracking | The rise blends smoothly, the walking pose advances across the cut and no actor jumps back to the start. |
| A5 | Scrub backward, replay, orbit the director view and resize the window | At a fixed scene frame the camera transform, field of view, focus and actor poses remain the same. Compare numeric state with a small floating-point tolerance. |
| A6 | Compare 35 mm and 85 mm in an unobstructed setup | The longer lens places the camera farther away for matching framing. Subject height stays within 5% of the original screen height. Background scale changes. |
| A7 | Duplicate, reorder, retime and remove shots | Total duration and cuts update, identities persist and invalid combinations cannot corrupt a valid shot. |
| A8 | Export the handoff as stills, final shot and sequence in both orientations | The final shot has 120 frames and the sequence has 240. Endpoint PNGs correspond to scene frames 120 and 239. Decoded video matches their composition within compression differences. No editor elements appear. |
| A9 | Cancel a render, simulate an unsupported encoder and try still export | Work survives, errors are visible, valid PNGs download and no invalid movie is offered. |
| A10 | Load the app, finish loading bundled assets, then disconnect the network | Staging, preview, stills and supported video export work locally. No AI calls, remote rendering or reference uploads occur. |
| A11 | Complete the handoff using touch in portrait, rotate and return, then repeat on desktop | Controls remain reachable without hover, precision dragging or page zoom. Rotation preserves the shot, frame and output ratio. Desktop exposes the same creative choices. |
| A12 | Save a PNG and a supported MP4 on an actual phone, then open both outside the editor | Files are accessible, correctly oriented and playable where applicable. Dismissing the save dialog leaves the scene editable. Record device and browser with the result. |

## 9. Deferred work

Keep model integrations, prompt generation, reference management, asset import, arbitrary transforms, custom animation, multi-track editing, audio, photorealism, storyboard sheets and collaboration outside this release. A **keyframe** in the image workflow means an exported still. The MVP does not require a manual animation keyframe editor.
