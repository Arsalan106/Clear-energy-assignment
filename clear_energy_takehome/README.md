# Clear Energy — 3-App Take-Home

A React Native monorepo containing three Expo (SDK 54) apps that share one package: `@ce/shared`.

---

## Repository Structure

```
clear-energy-takehome/
├── apps/
│   ├── customer/         # "Today's Orders"   — GET /orders
│   ├── driver/           # "Today's Trip"      — GET /trips
│   └── admin-mobile/     # "Pending Actions"   — GET /pending-actions
├── packages/
│   └── shared/           # @ce/shared: types, API client, OrderCard, formatPrice
├── mock-api.json
└── README.md
```

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 18 and **npm** ≥ 9
- **Expo Go** (SDK 54) installed on your Android / iOS device, or an emulator

### 1. Install all dependencies

```bash
cd clear-energy-takehome
npm install
```

npm workspaces hoists shared dependencies to the root `node_modules` and
symlinks `@ce/shared` into each app — no separate build step needed.

### 2. Start the mock API server

```bash
# From the repo root
npx json-server mock-api.json --host 0.0.0.0 --port 4000
```

Endpoints available:
- `GET /orders`
- `GET /trips`
- `GET /pending-actions`

> **Physical device note:** The `--host 0.0.0.0` flag makes the server listen on
> all network interfaces. Your device must be on the same Wi-Fi as your laptop.
> Update `packages/shared/src/api/client.ts` → `BASE_URL` with your machine's
> LAN IP (e.g. `http://192.168.1.x:4000`).
>
> If Windows Firewall blocks port 4000, run in an **Admin PowerShell**:
> ```powershell
> netsh advfirewall firewall add rule name="json-server-4000" dir=in action=allow protocol=TCP localport=4000
> ```
> Alternatively, use `npx localtunnel --port 4000` (no admin needed) and set
> the printed URL as `BASE_URL`.

### 3. Start the apps

Open three separate terminals:

```bash
# Terminal 1 — Customer app
cd apps/customer
npx expo start -c

# Terminal 2 — Driver app
cd apps/driver
npx expo start -c --port 8082

# Terminal 3 — Admin Mobile app
cd apps/admin-mobile
npx expo start -c --port 8083
```

Scan the QR code with Expo Go on your device.

### 4. Run unit tests

```bash
# From the repo root
npm test
```

Expected output: **5 passing** assertions covering `formatPrice` with Indian locale grouping.

---

## Architecture Decisions

### R1 — Monorepo: npm workspaces

**Why npm workspaces?** Built into npm ≥ 7 with zero extra tooling. For three apps and one
shared package this is sufficient. Turborepo or Nx would add value if the repo grew to ten-plus
packages with complex build pipelines, but that overhead isn't warranted here.

`package.json` declares `"workspaces": ["apps/*", "packages/*"]`. Each app references
`"@ce/shared": "*"`. npm links the shared source directly — no build step or `dist/` folder
needed during development.

Each app has a `metro.config.js` that:
1. Adds the monorepo root to `watchFolders` (so edits to `@ce/shared` trigger hot reload)
2. Uses `resolver.nodeModulesPaths` to find hoisted packages in the root `node_modules`
3. Uses `resolver.extraNodeModules` to resolve the `@ce/shared` alias — no Babel plugin needed

### R2 — TypeScript everywhere (strict mode)

`tsconfig.base.json` at the root sets `"strict": true`. Every workspace `tsconfig.json` extends
it. Types live exclusively in `packages/shared/src/types/index.ts` and are imported — never
duplicated.

### R3 — Typed API client: axios + AbortController

- **axios** was chosen over `fetch` for better built-in error typing, interceptor support, and request cancellation via `signal`.
- **Idempotency key**: A request interceptor in `client.ts` generates a UUID v4 and attaches `X-Idempotency-Key` on every POST/PUT/PATCH/DELETE. All current endpoints are GETs so the header is generated but not sent — the pattern is wired as required.
- **Abort on unmount**: TanStack Query v5 passes an `AbortSignal` via `queryFn({ signal })`. Each fetcher forwards it to `axios({ signal })`. Unmounting the screen cancels the in-flight HTTP request.
- **Error normalisation**: A response interceptor converts any non-2xx or network failure into a typed `ApiError { status, message }`.

### R4 — One `<OrderCard />`, three rendering modes

The component accepts a **discriminated union** prop:

```ts
type OrderCardProps =
  | { variant: 'customer'; data: Order }
  | { variant: 'driver';   data: TripStop }
  | { variant: 'admin';    data: PendingAction };
```

TypeScript's exhaustiveness checking ensures each `switch` arm handles only the valid fields for
that variant. There are no `any` casts, no optional prop mismatches. One component, three layouts.

### R5 — Three Expo (managed) apps + React Navigation

Each app is a standalone Expo managed-workflow project (SDK 54). React Navigation v6 native-stack
is used (not Expo Router) because each app has exactly one screen — file-based routing would add
indirection for no benefit.

Entry point: each app has an `index.js` that calls `registerRootComponent(App)` — the correct
monorepo pattern when `node_modules` is hoisted to the workspace root.

### R6 — Jest unit test (formatPrice)

`packages/shared/__tests__/formatPrice.test.ts` uses `ts-jest` and covers Indian locale grouping
(`₹1,23,456.78`), zero, and small values. Vitest was not chosen because it requires an ES-module
environment that needs extra Babel config — Jest with `ts-jest` is simpler in a Node context.

---

## What I Would Add Given More Time

1. **Skeleton loading placeholders** — animated shimmer cards instead of a spinner
2. **Optimistic UI for admin actions** — tap "Approve" and the card fades out immediately; revert on error
3. **Zustand store for driver stop state** — track which stop is "active" locally after tapping "Open"
4. **Error boundary** — React error boundary wrapping each screen so unhandled render errors don't crash the whole app
5. **Detox smoke test** — one happy-path E2E to verify the list renders from json-server
6. **Turborepo** — add `turbo.json` with a `build` pipeline so `turbo build` only re-builds what changed
7. **ENV management** — `app.config.js` + `expo-constants` to pull `API_BASE_URL` from `.env` per environment (dev / staging / prod)
8. **React Navigation deep links** — so a push notification can open directly to a specific order

---

## AI Tool Usage

| Tool | Used for |
|---|---|
| **Antigravity (Google DeepMind)** | Full scaffolding: monorepo layout, all TypeScript types, API client with idempotency pattern, `<OrderCard />` discriminated-union design, all three screens, unit tests, metro config, README |
| **Reference materials** | Mockup HTML files and `openapi.yaml` were used as ground truth for field names, status enums, colour tokens, and layout decisions |

All code was reviewed for correctness — the AI generated the structure and types were verified
against the OpenAPI spec and mockup intent.

---

## Hours Spent

| Phase | Time |
|---|---|
| Planning & architecture | ~30 min |
| `packages/shared` (types, client, OrderCard, tests) | ~30 min |
| Three app screens | ~30 min |
| Monorepo wiring (metro config, entry points, SDK 54 upgrade) | ~30 min |
| Debugging (firewall, bundler config, localtunnel) | ~45 min |
| README & polish | ~15 min |
| **Total** | **~3 hrs** |
