# Scene Creator · Project brief

**Product direction** · [MVP specification and acceptance tests](./mvp-spec.md) · [Stage plan and live tests](./development-plan.md)

Scene Creator is a browser-based previsualization tool for filmmakers and AI creators. It lets a director stage a short scene with life-size stand-ins, try different ways to film it, and export the camera view as a still image or a video. All creative decisions in the tool are repeatable and made locally. The creator chooses where to use the resulting files.

Design for a phone browser first. A creator should be able to finish a scene using touch in portrait orientation. Desktop browsers get the same core workflow with more space for inspecting the set. The MVP is free to use. Dedicated professional and commercial features come later.

## The problem

A director can know exactly when a second character should come into view and still struggle to communicate it in a prompt. A newcomer may picture that same reveal without knowing the terms *over the shoulder*, *push-in* or *rack focus*. Both can spend generation credits discovering that the composition, movement or timing was wrong.

The opportunity is to let people answer a question **before** they generate anything. Does the shot tell the story they intended?

| Audience | What they need to decide | What Scene Creator gives them |
|---|---|---|
| Filmmaker planning coverage | Which viewpoint, lens and cut best communicate the scene? | Recognizable techniques, visible lens information and repeatable playback in one persistent space |
| Creator learning cinematography | How do I show someone approaching, then reveal who is watching? | Visual choices with plain-language descriptions and immediate feedback |
| Creator working on a single image | Where should the subjects sit in the frame? | A clean still from any camera setup without making a video first |

## The central idea

**Direct the camera through the story.** Choose who or what matters, pick a way to show it, and decide how long the audience should look. The tool computes the camera setup using real-world dimensions. The creative range comes from combining a small set of techniques.

- **Within a shot**, combine compatible techniques. Follow a walking figure, then rise above them to reveal the street in one continuous take.
- **Between shots**, cut to another viewpoint on the same action. Establish two people in a wide view, cut to a hand near a case, then show the other person's eyes.
- **For a single frame**, stop anywhere, compare compositions and download the selected view. A still is a complete deliverable.

The 13 techniques come from two cinematography studies, a night-time handoff and a Western duel. Both pair a finished composition with a moving diagram of the camera and subjects. Scene Creator takes that pairing into an interactive workspace. The user can inspect the set from outside while the shot camera stays put.

## Example · The handoff

Two people stand by a car. One is nearer to the camera, with a case on the hood between them. The director wants the audience to notice the case before noticing the person watching it.

| Time | Direction | What the audience learns |
|---|---|---|
| 0–3 s | Wide two-shot | Where the people stand relative to the car |
| 3–5 s | Insert of the case | Which object matters |
| 5–10 s | Over the nearer person's shoulder, push in and shift focus from the case to the other person | Who is watching |

The creator can export the last composition as a PNG, compare an earlier frame with the case in focus, or download the whole ten-second sequence. They can change the reveal without rebuilding the set or paying for another generation.

## Two independent workflows

**Image first.** Compose a shot, pause or scrub to the desired moment and export a reference still. Use it in an external image model to explore the finished look. A creator can also take the first and last frames of a move into a workflow that supports start and end images. This gives them a way to evaluate lower-cost stills before committing to video.

**Motion first.** Play a continuous take or a sequence of cuts. Refine the timing and export a clean video showing the intended blocking, motion and framing. Use it in a compatible model's motion or composition reference mode. The creator handles any character, style or environment references in that external tool.

The product guarantees the geometry and timing of its own reference. A generated result can depart from that reference. In particular, a 50 mm label describes the virtual camera under a defined sensor convention. It cannot guarantee that a downstream model reproduces 50 mm optics. Actual credit savings depend on the model and workflow.

## MVP boundaries

| Include | Leave outside the MVP |
|---|---|
| Life-size people, vehicles, buildings and simple props in preset arrangements | Asset authoring, imports, arbitrary object transforms and custom rigging |
| Visual choices for 13 techniques, subject roles, compatible combinations, duration and cuts | Numeric camera rig controls, hand-drawn paths and keyframe curves |
| Independent set inspection and clean camera preview | Photorealistic rendering, advanced lighting and sound editing |
| Local still and video export | Generative AI, prompt generation, reference library, model integrations, accounts and cloud rendering |

The app should remain a static Three.js site deployable on the existing Netlify setup. No API keys, server-side processing or generation credits are required to compose, preview or export.

## How to evaluate the MVP

1. **Can a newcomer direct a reveal?** Give them the handoff story without camera jargon. Ask them to make the case visible first, reveal the watcher next and export a still. Observe where they need help.
2. **Can a filmmaker trust the preview?** Ask them to compare two lenses, inspect a move from outside the shot and export a sequence. Check whether the intended framing, focus and cuts survive export.
3. **Does it reduce wasted generations?** In a separate evaluation, compare matched tasks using prompts alone, still references and motion references where supported. Keep the model version and generation settings fixed. Record attempts, cost to first acceptable result and failures in framing, blocking and timing. Count unsuccessful trials too.

The first two questions guide MVP usability testing. The third tests the business premise. No live model calls or embedded analytics are required in the product.
