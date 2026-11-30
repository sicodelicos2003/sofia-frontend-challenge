This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

This project uses **Node.js 20.x** (minimum `20.9.0`, required by Next.js 16). `.nvmrc` is set to `20`, so nvm installs the latest 20.x release.

### 1. Set up nvm

If you do not have [nvm](https://github.com/nvm-sh/nvm) yet:

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.8/install.sh | bash
```

Restart the terminal, or load nvm in the current session:

```bash
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
```

### 2. Install the Node version

From the repo root:

```bash
nvm install
nvm use
node -v   # 20.x
```

`nvm install` reads `.nvmrc` (`20`) and downloads the latest 20.x release if it is not already installed.

### 3. Install packages

```bash
npm install
```

### 4. Start the project

**From the terminal**

```bash
nvm use
npm run dev:local
```

Open [http://localhost:3000](http://localhost:3000). If that port is already in use, Next.js starts on the next free port, usually [http://localhost:3001](http://localhost:3001). `dev:local` uses `localStorage` instead of the backend.

To run Next.js without that override: `npm run dev`.

**From VS Code / Cursor (launch)**

1. Open this folder as the workspace.
2. Go to **Run and Debug** (`⇧⌘D`).
3. Select **Dev (localStorage)**.
4. Press the play button or `F5`.

That configuration (`.vscode/launch.json`) loads nvm, runs `nvm use` from `.nvmrc`, and starts `npm run dev:local` in the integrated terminal.

## Project structure

```
sofia-frontend-challenge/
├── src/
│   ├── app/                 # Next.js App Router
│   ├── features/            # Vertical features
│   ├── shared/              # Cross-feature code
│   ├── intl/                # i18n wiring
│   └── proxy.ts             # next-intl middleware entry
├── scripts/                 # Repo tooling (e.g. i18n parity)
├── .vscode/                 # Editor launch & format settings
└── …                        # Root config (eslint, vitest, next, etc.)
```

### `src/` layout

- **`src/app`** — Routes, layouts, global styles, and app-wide providers (for example `app/[locale]/layout.tsx`, `app/[locale]/tasks/page.tsx`, `providers.tsx`, `globals.css`). Pages stay thin: they render screens from feature barrels.
- **`src/features/<name>`** — One product area end-to-end (UI, data, copy). Today: `tasks/`.
- **`src/shared`** — Code reused across features: API client, theme, env helpers, React Query client, generic UI, shared copy. Import via the `@/shared` barrel.
- **`src/intl`** — Locale routing, `next-intl` request config, navigation helpers, and global message types.
- **`src/proxy.ts`** — Edge middleware entry for locale-aware routing (wraps `next-intl` middleware).
- **`scripts/`** — Node scripts used in CI or locally (for example `check-i18n-parity.mjs`).

### Example: `src/features/tasks/`

```
src/features/tasks/
├── components/    # UI pieces (task-form, task-list/…)
├── screens/       # Route-level screens (tasks-screen)
├── hooks/         # Feature hooks (data fetching, mutations, UI state, etc.)
├── models/        # Types, forms, pure logic (operations/ for helpers)
├── messages/      # Feature copy (es.json + loader)
├── keys.ts        # Feature id, namespace, API path, React Query keys
└── index.ts       # Public barrel for the feature
```

New features can follow the same shape: `components`, `hooks`, `screens`, `models`, `messages`, `keys.ts`, and `index.ts`.

### Conventions

- **Barrel imports** — Outside `shared/` and `features/tasks/`, import from `@/shared` and `@/features/tasks` only (enforced in `eslint.config.mjs`).
- **Thin routes** — `src/app/[locale]/tasks/page.tsx` only mounts `TasksScreen` from `@/features/tasks`.

## Tests

The project uses [Vitest](https://vitest.dev/) with Testing Library and jsdom.

```bash
# watch mode (re-runs on file changes)
npm test

# single run (CI or local check)
npm run test:run
```

To run one file:

```bash
npx vitest run src/path/to/file.test.ts
```

### Conventions

- **Location** — Tests sit in `__tests__` next to the code under test, not beside production files. Each feature subfolder (`hooks`, `components`, `screens`, `models`, etc.) has its own `__tests__`. The same applies to `src/shared/<subfolder>/__tests__`. For `src/intl`, use `src/intl/__tests__/`.
- **File names** — Match the module: `use-tasks.test.tsx` for `use-tasks.ts`.
- **Case names** — English `it` strings in the form: `when <condition>, should <outcome>` (one scenario per test).

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
