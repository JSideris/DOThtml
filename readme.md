# DOThtml

**DOThtml** is a lightweight, reactive TypeScript UI framework for drop-in widgets and full web applications. It is stable and ready for production use.

## Start Here

**Documentation:** [https://dothtml.org/](https://dothtml.org/)  
**AI Agent Guide:** [https://dothtml.org/docs/ai-agents.md](https://dothtml.org/docs/ai-agents.md)  
**LLM Context:** [https://dothtml.org/llms.txt](https://dothtml.org/llms.txt) · [llms-full.txt](https://dothtml.org/llms-full.txt)

## Quick Start

### Via the official CLI (recommended)

The fastest way to start a new project is with `create-dothtml`. It scaffolds a Vite app with Hot Module Replacement.

```bash
npm init dothtml my-app
cd my-app
npm install
npm run dev
```

By default this scaffolds a TypeScript project. To use JavaScript instead:

```bash
npm init dothtml my-app -- --js
```

### Via npm

```bash
npm install dothtml
```

```typescript
import { dot } from "dothtml";

dot(document.body).h1("Hello DOThtml!");
```

### Via CDN

To try DOThtml without a build step, add this to your HTML:

```html
<script src="https://unpkg.com/dothtml@latest/dist/index.global.js"></script>
<script>
  dot("body").h1("Hello DOThtml!");
</script>
```

## The DOThtml Paradigm

Most modern web frameworks are "all or nothing." DOThtml is different. It is a **UI Engine** designed to provide a component-based, reactive workflow to projects that have their own primary architecture.

Whether you are building a high-performance game, a browser extension, or modernizing a legacy enterprise app, DOThtml stays out of your way while giving you the power of modern web components. Of course, it also works perfectly as a full-scale framework for building entire web applications from scratch.

DOThtml bridges the feature gap with larger frameworks by providing built-in **VDOM Transitions**, allowing for declarative entry and exit animations without manual state management.

## Performance

DOThtml is engineered for high-performance applications. By bypassing the Virtual DOM and updating elements directly via Signals, it achieves strong performance at scale with a small footprint — 26.1 kB min + brotli.

For measurements and comparisons, see the [full benchmark report](https://dothtml.org/docs/benchmarks).

## Status

DOThtml is stable and ready for production use. The current major line is 6.x, which has been the supported release series since May 2026.

Special thanks to [dosy](https://www.npmjs.com/~dosy) for giving me the module on NPM. Please check out ViewFinderJs - [a remote isolated browser with co-browsing](https://github.com/i5ik/ViewFinderJS).

## Style builder

The fluent style builder covers most CSS, including pseudo-classes via class selectors (for example `.class("card:hover", ...)`). Shorthand lengths can be written as CSS strings (`.padding("10px 20px")`) or with unit helpers that take multiple values (`.paddingPx(10, 20)`). A few CSS features — notably `@font-face` — are better served by a stylesheet or `dot.useGlobalStyles()`. See the [styling guide](https://dothtml.org/docs/styling) for details.

## Release Process

DOThtml uses a monorepo structure and [Changesets](https://github.com/changesets/changesets) to keep `dothtml`, `dothtml-interfaces`, and `create-dothtml` on the same version. Version bumps are prepared locally. GitHub Actions publishes to npm via [trusted publishing](https://docs.npmjs.com/trusted-publishers/) (no OTP).

### Patch, minor, or major release

1. Record the change:
   ```bash
   npx changeset
   ```
   Choose **patch**, **minor**, or **major**. The three packages version together, so all of them bump.

2. Apply it:
   ```bash
   npm run version-packages
   ```
   This updates versions and changelogs.

3. Commit and push to `master`.

4. Stop. The **Publish** workflow (`.github/workflows/publish.yml`) builds and publishes any versions that are not already on npm.

`npm run release-all` still does steps 1–2 in one go when local versions match npm. It does not publish. After it finishes, commit and push.

### Local publish fallback

If Actions cannot publish, you can upload from your machine (this will prompt for an npm OTP):

```bash
npm run release
```

Use this only as a fallback. Day-to-day publishes should go through GitHub Actions.

## License

ISC © 2018-2026 Joshua Sideris. See [LICENSE](LICENSE).
