# Prettier

Prettier is an automatic code formatter. I've set it up so that everyone's code ends up formatted the same way without anyone having to think about it.

## TL;DR:

1. Run `npm install` once **at the repository root** (not just inside a TechDemo). This installs Prettier and the pre-commit hook.
2. In VS Code, install the **Prettier - Code formatter** extension (`esbenp.prettier-vscode`) when prompted.
3. Code as usual. Files are formatted when you save, and again when you commit.

## How Formatting Is Enforced

Formatting is enforced in two layers:

If you're using VS Code, the VS Code prettier extension will prettify every file you save.

I've also set up a git hook using husky (installed when you run npm install at the repo root) to prettify everything that's being committed, so even if you're not using VScode it'll be prettified before it gets to the repo.

## Ignored Files

`.prettierignore` skips:

- `node_modules/` and lockfiles (`package-lock.json`, `bun.lock`)
- Expo and build output: `.expo/`, `dist/`, `web-build/`, `build/`
- Generated native folders: `ios/`, `android/` (we use Continuous Native Generation, so these are never hand-edited)
- Test output: `coverage/`
- Anything in `.gitignore`.

## Commands

Run these from the repository root:

| Command                       | Description                                           |
| ----------------------------- | ----------------------------------------------------- |
| `npm run format`              | Format every supported, non-ignored file in the repo. |
| `npm run format:check`        | Report unformatted files without changing them .      |
| `npx prettier --write <path>` | Format a single file or folder.                       |
| `npx prettier --check <path>` | Check a single file or folder.                        |

## Line Endings (Windows Users, Read This)

Prettier writes LF line endings. By default Git for Windows (`core.autocrlf=true`) converts files to CRLF when it checks them out, which would make Prettier report every file as unformatted.

The root `.gitattributes` prevents this:

```gitattributes
* text=auto eol=lf
```

It tells Git to check out text files with LF on every OS, overriding `core.autocrlf`. Binary assets (images and fonts) are marked `binary` so Git never touches them.

If you cloned the repo before `.gitattributes` existed and Prettier flags files you never changed, refresh your working copy. First commit or stash your changes, then run:

```bash
git rm --cached -r .
git reset --hard
```

## VS Code Setup

The workspace settings (in the root and each TechDemo's `.vscode/settings.json`) are:

```json
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "prettier.requireConfig": true,
  "editor.codeActionsOnSave": {
    "source.fixAll": "explicit",
    "source.organizeImports": "explicit",
    "source.sortMembers": "explicit"
  }
}
```

- `editor.defaultFormatter` makes Prettier the formatter for every language.
- `editor.formatOnSave` formats each file when it's saved.
- `prettier.requireConfig` makes the extension format only when it finds a `.prettierrc.json`, so it won't apply its own defaults anywhere else.

The settings are duplicated into each TechDemo because VS Code only reads `.vscode/` from the folder you opened. If you add a new TechDemo, copy the root `.vscode/settings.json` and `.vscode/extensions.json` into it.

The extension uses the Prettier version installed in `node_modules`, so it matches the hook exactly. Opening a TechDemo on its own still works, because Node finds the root `node_modules/prettier` by searching upward.
