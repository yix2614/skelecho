# SkelEcho

SkelEcho helps your coding agent build skeleton loading states from your existing components and keep them in sync as your UI changes. Preview a skeleton in your app, refine it in conversation and apply it when you're ready.

[Live demo](https://skelecho.vercel.app/) · [14 examples](https://skelecho.vercel.app/#examples) · [Read the skill](.agents/skills/skelecho/SKILL.md) · [Development guide](DEVELOPMENT.md)

## Install once

Use Node.js 22.20 or later. Run this command in a terminal and choose your coding agent when prompted. The `-g` flag makes SkelEcho available across projects.

```sh
npx skills add yix2614/skelecho -g
```

**Moving from [Silhouette](https://github.com/yix2614/skelecho/tree/a6956b58e23045a833538f045e90c9b6c363158d/.agents/skills/silhouette)?** Run the command above to install SkelEcho. In scripts, replace `--skill silhouette` with `--skill skelecho`. Existing `?silhouette` preview links still work.

## Use it

Open your app in your coding agent. In Claude Code type `/skelecho`. In Codex type `$skelecho`. If the skill is missing, start a new session.

Select a component or name it in your prompt. You can use your preferred language. SkelEcho follows the component's rendering code, even in a repository that contains both a website and a native app.

- **Flutter** — `$skelecho Preview the ProfileCard skeleton in Flutter.` Use the app’s development gallery or a separate debug entry point. Flutter Web uses the same Widget workflow. See the [Flutter guide](.agents/skills/skelecho/references/flutter.md).
- **React Native (Expo or CLI)** — `$skelecho Preview ProfileRow on Android.` The skill uses the native component on the selected platform and the app’s development entry point. See the [React Native workflow](.agents/skills/skelecho/references/react-native.md).
- **Native Android** — `$skelecho Preview the loading state for this RecyclerView item.` The skill follows the target’s Jetpack Compose or Views/XML implementation. Use Compose Preview, the Layout Editor or an existing debug screen. See the [Android workflow](.agents/skills/skelecho/references/android.md).
- **SwiftUI** — `$skelecho Preview a skeleton for ProfileRow in SwiftUI. Ask before applying it.` Use the named Xcode preview or the app’s debug preview. The included example offers Original, Shimmer and Still. Close the canvas or relaunch without the preview argument to exit. See the [SwiftUI workflow](.agents/skills/skelecho/references/swiftui.md).
- **Web** — `/skelecho Preview a loading state for this component. Open ?skelecho locally and ask before applying it.` Use `?skelecho` for the skeleton or `?skelecho&view=original` for the original UI with the toolbar. Keep existing query parameters and append the preview options with `&`. Remove the preview options to exit. See the [Web workflow](.agents/skills/skelecho/references/web.md).

To return to an existing native preview, select the component and ask `$skelecho Reopen the existing preview for this component.` In Claude Code use `/skelecho`. The agent reuses the project’s named preview, menu entry or debug command and tells you how to exit. Only the DOM workflow uses `?skelecho`.

Previewing can edit development files. Normal loading and production behavior stay unchanged. Choose **Apply**, **Refine**, **Keep preview only** or **Undo** in the conversation. Before applying, the agent confirms file placement unless you already specified it, connects the real loading state and retests with preview mode off.

## Keep skeletons in sync

SkelEcho prefers shared layout code so changes to spacing, constraints and field order can carry through to loading states. When the skill is active during a UI edit, it checks the affected skeletons and updates them within the scope of the edit. It preserves custom grouping, motion and the existing preview or production status.

- **Update existing skeletons** — `$skelecho Sync skeletons with my latest UI changes.`
- **Check without editing** — `$skelecho Check which skeletons are out of sync. Don't change files.`
- **Future agent edits** — `$skelecho Add a project instruction to sync existing skeletons after UI edits in this directory.`

These prompts work across Web and native targets. Use `/skelecho` in Claude Code. Installing the skill starts no background process. For manual saves, the optional [file watcher and CI checks](.agents/skills/skelecho/references/sync.md) can flag changed inputs or run a trusted project generator with verification. Hand-written skeletons need agent review when their structure changes independently.

## How it works

- **Estimated** builds a shared template before data arrives. It keeps stable layout slots and estimates unknown text by role. One sample with an attachment doesn't mean every record needs one.
- **Measured** (Web) uses the current content’s rendered line widths. Use it to compare the template with a loaded record.

The agent checks the preview with alternate data, verifies spacing and colors across themes, and retests interactions after switching views. Shimmer is the default. Choose Still to inspect alignment without animation.

## Test the Flutter template

With Flutter on your PATH, run `sh tools/test-flutter.sh`. It analyzes the [Dart template](.agents/skills/skelecho/assets/skelecho.dart) and runs widget tests in a temporary package. The Web demo does not require Flutter.

## Run the demo locally

Installing the skill does not require a checkout. To work on the demo, clone the repository and run the following from its root.

```sh
npm ci
npm run dev
```

Open [localhost:47120](http://127.0.0.1:47120/) or [the in-place preview](http://127.0.0.1:47120/?skelecho). Preview mode is development-only. Older `?silhouette` URLs still work and switch to `?skelecho` automatically.

Run `npm run build` for a production build. For Vercel, use the Vite preset and publish `dist`. For browser tests, keep the dev server running and run `npm test` in a second terminal with Chrome and Playwright installed. See the [development guide](DEVELOPMENT.md) for template generation and regression checks.

The public demo uses Vercel Web Analytics to count visits and page views. The skill itself sends no usage data to SkelEcho.

## Citation

If you share a demo, article, or project built with SkelEcho, a credit is welcome and optional. Choose **Copy citation** in the [installation section](https://skelecho.vercel.app/#agent-skill) or copy this Markdown into your README.

```md
Loading states built with [SkelEcho](https://github.com/yix2614/skelecho) by [Yi Xiang](https://github.com/yix2614).
```

For APA or BibTeX, use **Cite this repository** on GitHub or see [CITATION.cff](CITATION.cff). For reproducible results, also record the commit you used.

Found SkelEcho useful? [Star it on GitHub](https://github.com/yix2614/skelecho) to find it again and help others discover it.

## License

Copyright © 2026 Yi Xiang

The original SkelEcho skill, source code, and documentation are available under the [MIT License](LICENSE). You may use, modify, and distribute them commercially. Include the copyright and permission notice when distributing copies or substantial portions. A public credit is optional and does not replace that notice.

The SkelEcho name and logo are excluded from the MIT License. All rights reserved.

## Credits

- Layout inspiration by [Noman](https://x.com/nomandsign) via [glimm](https://glimm.dev/).
- Design system from [Glossary](https://github.com/yix2614/glossary). Example categories inspired by [Boneyard](https://boneyard.vercel.app/try-it).
- Demo photography by Nic Jackson via [Little Visuals](https://littlevisuals.co/). Portraits by Aiony Haust and Diana Simumpan via [Untitled UI Avatars](https://www.untitledui.com/avatars).

The MIT grant does not cover demo photos, personal avatars, or third-party assets. Check their original terms or replace them before reusing them. Dependencies retain their own licenses.
