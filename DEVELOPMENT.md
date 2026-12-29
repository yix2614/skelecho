# SkelEcho development guide

[Installation and usage](README.md) · [Live examples](https://silhouette-wine.vercel.app/#examples) · [Citation and license](README.md#citation)

## Choose a rendering target

Use `$skelecho` in Codex or `/skelecho` in Claude Code. The skill follows the selected component's rendering layer.

- **[Flutter](.agents/skills/skelecho/references/flutter.md)** — `$skelecho Preview a Flutter skeleton for ProfileCard.` Use the project's development gallery or a separate debug entry. Flutter Web follows the same widget workflow. Run `sh tools/test-flutter.sh` to analyze the [Dart template](.agents/skills/skelecho/assets/skelecho.dart) and run widget tests in a temporary package.
- **[React Native](.agents/skills/skelecho/references/react-native.md) (Expo or CLI)** — `$skelecho Preview the ProfileRow skeleton on Android.` Resolve the component on the requested platform and reuse its developer menu or gallery.
- **[Native Android](.agents/skills/skelecho/references/android.md)** — `$skelecho Preview a skeleton for this list item.` Use Android Studio previews or an existing debug entry. Adapt the [Compose template](.agents/skills/skelecho/assets/SkelEchoCompose.kt) or [Views template](.agents/skills/skelecho/assets/SkelEchoViews.kt) to the implementation. The Views example targets API 26+.
- **[SwiftUI](.agents/skills/skelecho/references/swiftui.md)** — `$skelecho Preview a skeleton for ProfileRow without applying it.` SkelEcho derives Estimated from the layout. Use Xcode preview or an existing debug entry. The [SwiftUI example](.agents/skills/skelecho/assets/SkelEcho.swift) offers Original, Shimmer and Still. Close the preview or remove the debug launch argument to exit. Integration requires approval.
- **[Web](.agents/skills/skelecho/references/web.md)** — Use `?skelecho` for the skeleton and `?skelecho&view=original` for the original UI with its toolbar. Refreshing or sharing the development link preserves the view. Remove preview parameters to exit.

To return to an existing native preview, select the component and ask `$skelecho Reopen the existing preview for this component.` The agent reuses the project's named preview, menu entry or debug command and explains how to exit. Only DOM previews use `?skelecho`.

## Sync after UI changes

On all five platforms, shared layout lets both states follow changes in spacing, constraints and ordering. During edits with the skill active, the agent checks related skeletons before delivery and updates structures within scope. It preserves manual grouping, motion and integration status.

- `$skelecho Sync existing skeletons with my recent UI changes. Keep my manual adjustments.`
- `$skelecho Check this project for skeletons that no longer match the UI. Leave files unchanged.`
- `$skelecho Add a project rule for this directory to sync existing skeletons after future UI edits.`

Installation starts no background process. The optional [file watcher and CI checks](.agents/skills/skelecho/references/sync.md) report file changes by default. To rebuild standalone outputs automatically, supply a project command that generates and validates the target. An agent can review and patch independent handwritten skeletons. Run `node --test tools/test-sync.cjs` to check watching and conflict protection.

## Run the Web demo

The remaining commands apply to this repository's Web demo. Its 14 interfaces use the [Glossary](https://github.com/yix2614/glossary) design system and example categories inspired by [Boneyard](https://boneyard.vercel.app/try-it). Skeleton logic lives here with no Boneyard dependency. Buttons use the original Arc components, the photo slider uses a native `range` input, and tokens and theme files are local copies.

In a fresh checkout run `npm ci` followed by `npm run dev`. Open the [local gallery](http://127.0.0.1:47120/). For production preview run `npm run build` and `npm run preview`. Both servers default to port 47120, so run one at a time on that port.

### Animation and line height

Shimmer sweeps horizontally by default. Choose Pulse for a synchronized fade, [Wave](http://127.0.0.1:47120/?animation=wave&speed=1.2&intensity=50#notification-list) to brighten shapes from top to bottom or Still to stop animation. The URL stores the animation choice and accepts speed and intensity from older links. Reduced motion keeps shapes still. Alignment inspection and SVG exports are always static.

Text bars occupy 72% of the line height, centered with 14% above and below. For a 13px notification label with an 18.2px line height, the bar is about 13.1px tall. Multiline text retains line spacing. Changing motion leaves text measurements intact.

### Compare estimated and measured widths

The gallery toolbar and expanded inspector both offer width modes. The inspector inherits the gallery setting and lets you change it locally. The gallery setting persists in the URL.

- [Estimated](http://127.0.0.1:47120/#settings) treats copy in all 14 examples as unknown in length, including potentially localized headings. Peers use consistent rules. In Settings, each heading fills 60% of its text area and each description fills 40%. The default rendering uses prebuilt templates.
- [Measured](http://127.0.0.1:47120/?width=measured#settings) reads rendered widths line by line, preserving grouping and omission rules. The last line follows the displayed text. Legacy `content=static` links still work.

The demo uses gray bars to compare widths. Real products can show ready text. The skill covers translation readiness for Starling and other systems. The demo has no translation service.

## Inspect the layout before data arrives

Open the [notification list](http://127.0.0.1:47120/#notification-list) and expand the comparison to overlay its skeleton at 55% opacity. Drag either edge to resize around the center and see the width in pixels. Focus an edge and use arrow keys for fine adjustment, Shift for 10px steps and Home or End for the limits. Switching width modes preserves the chosen width.

| Development link | What to check |
| --- | --- |
| [Long copy](http://127.0.0.1:47120/?text=long#notification-list) | Wrapping real content leaves the prebuilt template unchanged. |
| [Live base layout](http://127.0.0.1:47120/?structure=base&source=live#notification-list) | Compare measurements of the pre-load structure with prebuilt templates. |
| [Alternate records](http://127.0.0.1:47120/?fixture=alternate&animation=still#social-feed) | Vary records, order, attachments, replies, badges and expansion. Estimated stays stable. |
| [Static SVGs](http://127.0.0.1:47120/prebuilt.html) | Verify JavaScript-free exports scaled from a 304px sample. |

### Sampling and interpolation

During development, the generator samples every 8px and adds common widths. It checks component and text heights at every pixel from 220 through 542px and samples both sides of abrupt changes. It removes intermediate samples reproducible by interpolation within 0.15px and keeps breakpoint boundaries. Templates store geometry and style markers only.

Dynamic paragraphs fill available space until a final line of 40%. Merged prefixes count toward available width. Single-line user content defaults to 60%, adjustable by role. For instance, notification headings fill 60% and summaries 40%. Unspecified fields retain their layout fallback.

Shrink-wrapped containers have unknown widths before responses arrive. One normally rendered UI is enough for sampling. The [long-copy board](http://127.0.0.1:47120/?text=long#project-board) tests a second handwritten dataset. Template generation uses default copy.

[prepare.cjs](prepare.cjs) runs [src/probe.ts](src/probe.ts) in an isolated Chrome page. It probes labels, buttons and single lines with one text run. It shortens or extends grapheme clusters or changes digit counts for simple numbers. It replaces one text node at a time and restores the original immediately after measurement. It skips static text, merged inline groups, inputs, editable areas, mixed text and existing multiline text.

When the width responds to copy while alignment, height, parent and neighbors stay stable, use the mean of two widths and limit expansion toward neighbors. Keep padding inside filled labels and draw one shape. Preserve the original sample layout when text wraps, neighbors move or alignment is unclear. Synthetic copy tests layout behavior only. Empty lists and unmounted branches still need one development render.

At runtime `TemplateSkelEcho` takes an example name and width settings, observes its own width and interpolates between structurally compatible samples. Long-copy switches leave its measurements unchanged. Live content, overlays and scanning belong to the gallery. For first paint, render the template and mount the real component when data arrives. Templates currently ship together by example name. Large apps can split them by route.

Unknown line counts, item counts and font changes can still shift heights. Share line limits where truncation is allowed. For free wrapping, choose a budget from typography and available loading space. This demo uses local fixtures with no production data collection. Review complex nesting, absolute positioning, custom drawing and intentional overlap manually.

## Simplification rules

Use Preview to watch the loading transition or expand a pair to inspect alignment. The original UI, preview and inspector share interaction state for each example.

| Operation | Result |
| --- | --- |
| Skip | Omit hidden elements and decorative icons. Stop traversing that branch. |
| Pass | Traverse children without drawing an extra frame for transparent layout, matching surfaces, isolated radii or dividers. |
| Frame | Retain containers with a complete visible border, outer shadow or distinct surface and inspect their contents. |
| Merge | Represent a label, control, media item or dense chart as one unit while preserving essential text hierarchy. |

After alpha compositing, a maximum RGB channel difference of 6 distinguishes backgrounds. Along single-child chains, fold an inner border or shadow into the existing frame when surfaces nearly match, rectangle intersection over union reaches 90% and radii differ by at most 4px. These heuristics may need adjustment for gradients, pseudo-elements and complex shadows. First-paint templates use theme colors and simplified shadows. Static SVGs approximate shadows with thin outlines.

## Review components with SkelEcho

In a Codex session for this repository, try `$skelecho Review Profile and Notification list for fields that can merge. Update and verify the skeletons.` See the [skill entry point](.agents/skills/skelecho/SKILL.md).

The coding agent reads source, data bindings and layout styles to choose what to merge, retain, omit or distinguish by hierarchy. It inspects image outlines only. It records selectors, actions, parameters and reasons in [src/skelecho-plan.json](src/skelecho-plan.json) without extra component annotations. Neither the site nor the build calls a model. The former Swift classifier is outside the build.

### Record decisions

Identify known text before the request returns. Set `source` for `width` and `inline` rules.

| Source | Width policy |
| --- | --- |
| `i18n` | Estimate pending translations by label role. |
| `ugc` | Estimate names and posts by slot and hierarchy, independently of sample length. |
| `data` | Estimate metrics and prices by slot. Match ratios and type-relative caps across peers. Keep numeric columns right-aligned. |

Dashboard numbers are literals representing pending data. Both metric cards use 60% of available space capped at 3.2em. City values use 80% of the right-hand slot with the same cap. Team access uses `shared` to match the narrowest single-line slot. Project board uses `rowSlot` to estimate the stage name from remaining width after omitting trailing counts or IDs.

Before omitting an element, ask whether the loaded structure is still predictable and identify the surviving cue. Keep comparison columns, action locations and reading order. Preserve guaranteed fields of uncertain importance. Omit optional fields of unknown presence unless budgeted. Short length, faint color and right alignment alone cannot justify omission.

`reason` explains a decision. `reviewIf` records what should trigger reconsideration during future reviews. The site never executes its text. For instance, changing shipping alters the total while item price remains constant. Preserve the amount on each row even if prices initially match.

`inline` merges short fields on one line. Use `count` to validate children and `ratio` with optional `maxEm` to size the group. Restore separate placeholders on wrapping or independent controls. Hierarchy guides visual weight and layout determines which anchors remain. Keep the name and date on separate baselines and merge only the fragments on the second line. Adjust proportions per component.

### Handle unknown structure

Inspect rendering conditions, contracts and ready information. Share a base layout across equivalent records. Budget repeat and line counts independently. For optional images, prefer known metadata and then reliable aggregates for the same context. At 80% or more, consider reserving one generic region. At 20% or less, consider omitting it. Between those thresholds use the task and ask if uncertain. This repository has no production statistics. Explicit design choices guarantee two media slots in Social feed and a cover on featured tasks only. Those choices override estimates and stay constant across datasets. Measured shows actual differences.

Check whether each loop renders a record or a fixed group. Preserve edges, media and gaps in fixed groups. When direction depends on pending data, use a neutral shared region and avoid same-side or alternating guesses. Verify both template stability and completeness after changing data.

Check host tokens first. The demo's `--bone` uses `--gray-200` (`#dededd`) in light mode and `--border-interactive` (`#505050`) in dark mode. Match tints on identical surfaces. Define a local variable only when no suitable token exists. Report the rationale, variable and actual values.

After generation, swap datasets, check templates and inspect computed styles and skeleton pixels in Still. Verify peer icons, hit areas, layout and state across switches. Fix and rerun failures. Tests use port 47120 by default. If it serves production preview, run a separate development server on 47122 and use `SKELECHO_PREVIEW_URL=http://127.0.0.1:47122 npm test` to exercise the development-only toolbar too.

The author uses the original avatar. The other locally bundled portraits are [Olivia Rhye](https://untitledui.com/images/avatars/olivia-rhye) and [Phoenix Baker](https://untitledui.com/images/avatars/phoenix-baker) from [Untitled UI Avatars](https://www.untitledui.com/avatars). Profile uses a locally generated blue gradient. Other covers and feed photos use [Field](https://littlevisuals.co/images/field.jpg), [Canal](https://littlevisuals.co/images/canal.jpg) and [Fresh](https://littlevisuals.co/images/fresh.jpg) by Nic Jackson of [Little Visuals](https://littlevisuals.co/).

### Decisions across all 14 examples

| Example | Current treatment | Revisit when |
| --- | --- | --- |
| [Blog post](http://127.0.0.1:47120/#blog-post) | Keep a fixed cover and two-line byline. Hide both cover icons in place while preserving click, keyboard and state. | The byline gains a separate action. |
| [Notification list](http://127.0.0.1:47120/#notification-list) | Keep the circle, heading and summary. Omit time and transient hover. | Time becomes a primary comparison column. |
| [Order summary](http://127.0.0.1:47120/#order-summary) | Omit item count. Align item price and total separately on the right. Preserve both delivery fees for comparison. | Orders include multiple items or line discounts. |
| [Project board](http://127.0.0.1:47120/#project-board) | Keep tag, title and footer with date and assignee. Only featured cards reserve covers. | IDs drive lookup or completion moves to its own column. |
| [Team access](http://127.0.0.1:47120/#team-access) | Three rows share avatar, two identity lines and role column. Avoid guessing editable rows. | The icon becomes an action. |
| [Product card](http://127.0.0.1:47120/#product-card) | Separate price and purchase action. Keep the title out of the price area. | Price moves inside the purchase button. |
| [Profile](http://127.0.0.1:47120/#profile) | Merge follower and following counts. Keep avatar, follow button and bio separate. | Stats become separate links or comparison columns. |
| [Social feed](http://127.0.0.1:47120/#social-feed) | Keep byline, two body lines, fixed image pair and interaction row. Omit badge, replies and expansion. | Images become optional or actions expand into a toolbar. |
| [Chat thread](http://127.0.0.1:47120/#chat-thread) | Keep header and two exchanges, each with left avatar and bubble plus right reply. Estimate body widths consistently. | A free message stream has unknown direction or avatars. Never infer from parity. |
| [Dashboard](http://127.0.0.1:47120/#dashboard) | Match peer labels and values separately. Omit static date. Keep chart bounds and right-aligned city values. | Dates become filters or comparison periods. |
| [Settings](http://127.0.0.1:47120/#settings) | Match headings and descriptions within each group. Preserve switch slots. | A row loses its description or becomes a section heading. |
| [Slider](http://127.0.0.1:47120/#slider) | Adjust saturation by dragging. Retain image, label, value column and rail while loading. Omit unknown thumb and fill. | An adjustable initial value is ready before loading. |
| [Product grid](http://127.0.0.1:47120/#product-grid) | Separate names and prices by line. Use consistent proportions for short names. | Original and discounted prices appear together. |
| [Article](http://127.0.0.1:47120/#article) | Keep cover, two-line byline and two paragraphs of two lines each. | Test joined paragraphs. Estimated stays stable while Measured follows wrapping. |

The scanner checks geometry only for planned groups. Combine a tight leading control with a heading using `skip` and `align`. Wrapping, gaps over 16px, independent controls and backed labels block `inline` merging. Preserve unspecified text structure. Image placeholders, border detection, invisible element filtering and geometric deduplication still apply.

Rerun the skill after structural or purpose changes. `npm run analyze` validates decision format. Template generation also checks selector matches. A matching selector can still change meaning and need review.

## Generate and verify

Use local Chrome, Playwright and the demo on port 47120. If Playwright is missing, run `npm install --no-save playwright`. After UI changes start the development server and run these steps in order.

1. `npm run templates` runs `prepare.cjs` and updates `src/templates.json`. The `tested` and `adjusted` counters report attempted and applied width adjustments per node per width. Rebuild when using production preview so it can read new templates.
2. `npm run generate` writes SVGs and the static index under `public/prebuilt` and `public/prebuilt.html`. Rebuild before publication.
3. `npm test` checks all 14 examples with short and long copy. Across 30 widths, first-paint tests check image bounds, base heights, data independence and overflow. Across nine widths, live tests cover measured text, 40% last lines, both motion preferences, visible lines, containers, key list content and overlap. Tests also exercise preview and inspection, optional label isolation and JavaScript-free previews. Reports and screenshots go to `check-skelecho-47120` in the system temporary directory. Run separate performance and CLS tests under realistic network conditions.
