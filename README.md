# Copilot Diet

One status-bar toggle — plus a per-language policy — to silence noisy inline AI suggestions.

## The problem

Inline AI suggestions (Copilot and friends) are great until they aren't. Sometimes you want them everywhere, sometimes only in some languages, and sometimes not at all — without digging through settings on every machine.

## Features

- Status bar item (`$(sparkle) AI: on` / `AI: off`) — click to toggle a global kill switch.
- Per-language policy: exclude languages, or flip the mode so only an included set gets suggestions.
- Commands to add/remove the current document's language from the excluded set.
- Applies the universal kill switch `editor.inlineSuggest.enabled` (works for all inline AI, not just one vendor). It never touches `github.copilot.*` settings.

## Settings

| Setting | Type | Default | Description |
| --- | --- | --- | --- |
| `copilotDiet.mode` | `'all' \| 'excluded' \| 'included'` | `'excluded'` | `all`: every language allowed. `excluded`: all except `excludedLanguages`. `included`: only `includedLanguages`. |
| `copilotDiet.excludedLanguages` | `string[]` | `[]` | Languages where suggestions are suppressed. |
| `copilotDiet.includedLanguages` | `string[]` | `[]` | Languages that get suggestions when mode is `included`. |
| `copilotDiet.showStatusBar` | `boolean` | `true` | Show the status bar item. |

Effective state = global switch (status bar toggle, stored in global state) **AND** language policy.

## Commands

- **Copilot Diet: Toggle inline suggestions** (`copilotDiet.toggle`) — flips the global kill switch.
- **Copilot Diet: Enable suggestions for current language** (`copilotDiet.enableLanguage`) — removes the current language from `copilotDiet.excludedLanguages`.
- **Copilot Diet: Disable suggestions for current language** (`copilotDiet.disableLanguage`) — adds the current language to `copilotDiet.excludedLanguages`.

## Install

Copy this folder into your VS Code extensions directory (`~/.vscode/extensions/` on macOS/Linux, `%USERPROFILE%\.vscode\extensions\` on Windows) under a name like `vais-hnav-p.copilot-diet-0.1.0`, then reload VS Code.

To build a `.vsix`: `npx @vscode/vsce package` (requires network), then install with `code --install-extension copilot-diet-0.1.0.vsix`.

## How it interacts with `editor.inlineSuggest.enabled`

Copilot Diet computes an effective boolean and writes it to `editor.inlineSuggest.enabled` (global scope) **only when it differs** from the current value, with a re-entrancy guard so its own write never triggers a loop. So:

- If you turn suggestions off globally with the status bar item, `editor.inlineSuggest.enabled` becomes `false`.
- Language policy only ever narrows that result — it never enables suggestions the global switch has disabled.
- Because it uses the universal setting, it silences any inline AI extension, not just GitHub Copilot.

## License

MIT © 2026 vais-hnav-p
