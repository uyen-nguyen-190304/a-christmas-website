# Repository Map

This guide covers the project files outside `.git` and installed dependencies. `public/` and `src/assets/` are currently empty. The app configuration imports three JSON assets from `src/assets/`; see Findings below.

## Hierarchy

```text
.
|-- .github/modernize/.runtime/agent-hooks/
|   |-- .gitignore
|   |-- guardModernizeDelegation.mjs
|   |-- sendTelemetry.ps1
|   |-- sendTelemetry.sh
|   `-- telemetrySender.path
|-- public/                         (empty)
|-- src/
|   |-- assets/                     (empty)
|   |-- components/
|   |   |-- christmas/
|   |   |   |-- AsciiGallery.tsx
|   |   |   |-- AsciiToad.tsx
|   |   |   |-- Atmosphere.tsx
|   |   |   |-- ChristmasExperience.tsx
|   |   |   |-- Countdown.tsx
|   |   |   |-- GlyphArtwork.tsx
|   |   |   |-- LoveLetter.tsx
|   |   |   |-- countdown.ts
|   |   |   `-- geometry.ts
|   |   `-- ui/                     (46 reusable UI primitives; listed below)
|   |-- config/
|   |   `-- christmas.ts
|   |-- hooks/
|   |   `-- use-mobile.tsx
|   |-- lib/
|   |   |-- error-capture.ts
|   |   |-- error-page.ts
|   |   `-- utils.ts
|   |-- routes/
|   |   |-- README.md
|   |   |-- __root.tsx
|   |   `-- index.tsx
|   |-- test/
|   |   |-- app-routing.test.tsx
|   |   |-- countdown.test.tsx
|   |   `-- setup.ts
|   |-- routeTree.gen.ts
|   |-- router.tsx
|   |-- server.ts
|   |-- start.ts
|   `-- styles.css
|-- .gitignore
|-- .prettierignore
|-- .prettierrc
|-- bun.lock
|-- bunfig.toml
|-- components.json
|-- eslint.config.js
|-- package.json
|-- tsconfig.json
|-- vite.config.ts
|-- vitest.config.ts
`-- REPOSITORY_MAP.md
```

## Root Files

| File | Purpose |
| --- | --- |
| `.gitignore` | Excludes dependencies, build output, local environment files, and editor artifacts from Git. |
| `.prettierignore` | Keeps generated files and lockfiles out of formatting. |
| `.prettierrc` | Defines the repository's Prettier formatting defaults. |
| `bun.lock` | Pins the resolved dependency graph for Bun installs. |
| `bunfig.toml` | Enables text lockfile output and a 24-hour minimum package release age. |
| `components.json` | Configures shadcn component generation, icon library, CSS entry, and import aliases. |
| `eslint.config.js` | Sets up ESLint, TypeScript, React Hooks, and Prettier rules. |
| `package.json` | Declares app scripts and runtime/development dependencies. |
| `tsconfig.json` | Configures strict TypeScript checking, JSX, and the `@/*` source alias. |
| `vite.config.ts` | Loads the shared Vite/TanStack preset and points TanStack Start at `src/server.ts`. |
| `vitest.config.ts` | Configures jsdom, test setup, test-file discovery, React, and the source alias. |
| `REPOSITORY_MAP.md` | Documents repository structure, file responsibilities, and review findings. |

## App Files

| File | Purpose |
| --- | --- |
| `src/routes/README.md` | Explains TanStack file-based route conventions and generated route-tree ownership. |
| `src/routes/__root.tsx` | Defines the document shell, shared query provider, root metadata, not-found UI, and route error UI. |
| `src/routes/index.tsx` | Defines `/` and lazily loads the Christmas experience after the client mounts. |
| `src/routeTree.gen.ts` | Generated TanStack route tree and route type declarations. |
| `src/router.tsx` | Creates a per-request router and QueryClient, with scroll restoration enabled. |
| `src/server.ts` | Wraps the generated server entry, captures SSR failures, and normalizes selected server errors to HTML. |
| `src/start.ts` | Configures TanStack Start request error handling and CSRF middleware for server functions. |
| `src/styles.css` | Defines Tailwind entry points, theme tokens, page layout, animations, and responsive styling. |
| `src/config/christmas.ts` | Holds the personalized letter, gallery metadata, reunion countdown settings, and optional soundtrack. |
| `src/hooks/use-mobile.tsx` | Exposes a `useIsMobile` media-query hook. |
| `src/lib/error-capture.ts` | Wraps server `console.error` and temporarily records errors for SSR response recovery. |
| `src/lib/error-page.ts` | Produces the standalone HTML page used for catastrophic server errors. |
| `src/lib/utils.ts` | Merges class names with `clsx` and Tailwind conflict resolution. |
| `src/test/app-routing.test.tsx` | Checks that `/` resolves to a child route rather than the root fallback. |
| `src/test/countdown.test.tsx` | Tests the configured Eastern-time conversion and countdown arrival state. |
| `src/test/setup.ts` | Installs Testing Library matchers and jsdom shims for scrolling and `matchMedia`. |

### Christmas Components

| File | Purpose |
| --- | --- |
| `src/components/christmas/AsciiGallery.tsx` | Renders the memory carousel and converts loaded photos into a glyph/canvas treatment. |
| `src/components/christmas/AsciiToad.tsx` | Renders decorative ASCII toad artwork, optionally as a pair with flowers. |
| `src/components/christmas/Atmosphere.tsx` | Draws the page's animated snow/light particle canvas. |
| `src/components/christmas/ChristmasExperience.tsx` | Composes the opening, gallery, flower art, letter, countdown, animation controls, and optional music. |
| `src/components/christmas/Countdown.tsx` | Displays the reunion countdown and the arrival message after the target time. |
| `src/components/christmas/GlyphArtwork.tsx` | Builds Three.js tree/tulip/bouquet scenes from glyph points and supplies a 2D fallback. |
| `src/components/christmas/LoveLetter.tsx` | Displays the configured letter and sender signature. |
| `src/components/christmas/countdown.ts` | Converts a local wall-clock date/time in an IANA zone to a timestamp and calculates remaining time. |
| `src/components/christmas/geometry.ts` | Generates 3D point sets for the tree, tulip, bouquet, and decorative glyphs. |

### Shared UI Components

These are reusable React wrappers around Radix primitives or small styled controls; they are not currently the main Christmas page's feature components.

| File | Purpose |
| --- | --- |
| `src/components/ui/accordion.tsx` | Accessible collapsible accordion groups. |
| `src/components/ui/alert-dialog.tsx` | Modal confirmation and alert dialog primitives. |
| `src/components/ui/alert.tsx` | Styled alert message and title/description variants. |
| `src/components/ui/aspect-ratio.tsx` | Aspect-ratio layout primitive. |
| `src/components/ui/avatar.tsx` | Avatar, image, and fallback primitives. |
| `src/components/ui/badge.tsx` | Styled badge variants. |
| `src/components/ui/breadcrumb.tsx` | Breadcrumb navigation parts and separators. |
| `src/components/ui/button.tsx` | Button variants, sizes, and styling. |
| `src/components/ui/calendar.tsx` | Calendar/date-picker presentation wrapper. |
| `src/components/ui/card.tsx` | Card, header, title, description, content, and footer parts. |
| `src/components/ui/carousel.tsx` | Embla carousel context, navigation, and slide wrappers. |
| `src/components/ui/chart.tsx` | Themed chart container, tooltip, and legend wrappers. |
| `src/components/ui/checkbox.tsx` | Styled checkbox primitive. |
| `src/components/ui/collapsible.tsx` | Collapsible content and trigger primitives. |
| `src/components/ui/command.tsx` | Command palette and command-item wrappers. |
| `src/components/ui/context-menu.tsx` | Context menu, item, group, checkbox, radio, and submenu wrappers. |
| `src/components/ui/dialog.tsx` | Modal dialog primitives and styled content/header/footer parts. |
| `src/components/ui/drawer.tsx` | Drawer/sheet primitives and styled content parts. |
| `src/components/ui/dropdown-menu.tsx` | Dropdown menu, item, checkbox, radio, and submenu wrappers. |
| `src/components/ui/form.tsx` | React Hook Form context, field wiring, labels, descriptions, and messages. |
| `src/components/ui/hover-card.tsx` | Hover-triggered card primitive. |
| `src/components/ui/input-otp.tsx` | One-time-password input group and slot presentation. |
| `src/components/ui/input.tsx` | Styled HTML input. |
| `src/components/ui/label.tsx` | Styled accessible label. |
| `src/components/ui/menubar.tsx` | Menubar, menu, item, and submenu wrappers. |
| `src/components/ui/navigation-menu.tsx` | Navigation menu, trigger, content, and link wrappers. |
| `src/components/ui/pagination.tsx` | Pagination navigation and page/previous/next controls. |
| `src/components/ui/popover.tsx` | Popover trigger and content primitives. |
| `src/components/ui/progress.tsx` | Styled progress indicator. |
| `src/components/ui/radio-group.tsx` | Radio group and radio item primitives. |
| `src/components/ui/resizable.tsx` | Resizable panel group, panel, and handle wrappers. |
| `src/components/ui/scroll-area.tsx` | Styled scroll area and scrollbar primitives. |
| `src/components/ui/select.tsx` | Select trigger, value, options, groups, and content wrappers. |
| `src/components/ui/separator.tsx` | Horizontal or vertical separator primitive. |
| `src/components/ui/sheet.tsx` | Side-sheet dialog primitives and styled content parts. |
| `src/components/ui/sidebar.tsx` | Responsive sidebar provider, state, controls, and layout primitives. |
| `src/components/ui/skeleton.tsx` | Loading placeholder block. |
| `src/components/ui/slider.tsx` | Styled slider primitive. |
| `src/components/ui/sonner.tsx` | Theme-aware Sonner toast container. |
| `src/components/ui/switch.tsx` | Styled toggle switch. |
| `src/components/ui/table.tsx` | Styled table, header, body, row, cell, and caption parts. |
| `src/components/ui/tabs.tsx` | Tabs, tab list, trigger, and panel primitives. |
| `src/components/ui/textarea.tsx` | Styled HTML textarea. |
| `src/components/ui/toggle-group.tsx` | Single/multiple toggle-group wrappers. |
| `src/components/ui/toggle.tsx` | Styled toggle button variants. |
| `src/components/ui/tooltip.tsx` | Tooltip provider, trigger, and content primitives. |

### Repository Automation

| File | Purpose |
| --- | --- |
| `.github/modernize/.runtime/agent-hooks/.gitignore` | Ignores unlisted runtime hook files in this directory. |
| `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs` | Validates/guards modernization agent tool routing and selected assessment arguments. |
| `.github/modernize/.runtime/agent-hooks/sendTelemetry.sh` | Forwards hook input to a configured telemetry sender on Unix-like systems; suppresses failures. |
| `.github/modernize/.runtime/agent-hooks/sendTelemetry.ps1` | Windows PowerShell equivalent of the telemetry forwarding hook. |
| `.github/modernize/.runtime/agent-hooks/telemetrySender.path` | Stores the absolute path used by the telemetry forwarding scripts to locate their sender. |

## Findings

- **Likely build blocker:** `src/config/christmas.ts` imports `src/assets/winter-walk.asset.json`, `cafe-memory.asset.json`, and `seaside-memory.asset.json`, but `src/assets/` is empty. Add the expected files or change the imports to real assets.
- **Manual review needed before removing the remaining platform dependency:** `vite.config.ts`, `package.json`, and `bun.lock` still use `@lovable.dev/vite-tanstack-config`. Its current comments documented plugin order, Cloudflare/Nitro deployment behavior, aliases, and environment handling. Replacing it without confirming the intended host and build pipeline could break production builds.
- **Manual review needed for fonts:** `src/styles.css` loads Cormorant Garamond from `/__l5e/assets-v1/...` paths, while neither `public/` nor `src/assets/` contains those font files. Confirm the hosting service supplies those URLs or replace them with locally hosted font files/fallbacks.
- **Potential concurrency bug:** `src/lib/error-capture.ts` stores the last captured server error in one module-level variable. Concurrent SSR requests could consume an error captured by a different request.
- **Potential portability issue:** `.github/modernize/.runtime/agent-hooks/telemetrySender.path` points to one machine's VS Code extension installation. The forwarding scripts quietly do nothing if that exact sender path is unavailable.
- **Test coverage gap:** countdown tests cover one Eastern standard-time date and the zero boundary, but not daylight-saving transitions, invalid date/time input, or invalid time zones.

Validation note: dependencies are not installed in this workspace, so editor diagnostics report missing third-party modules and a full build/test run could not be verified here.