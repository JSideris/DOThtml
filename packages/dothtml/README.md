# DOThtml

**DOThtml** is a lightweight, reactive TypeScript UI framework for drop-in widgets and full web applications. It is stable and ready for production use.

By bypassing the Virtual DOM and updating elements directly via Signals, it achieves strong performance at scale with a small footprint (26.1 kB min + brotli).

## Start Here

**Documentation:** [https://dothtml.org/](https://dothtml.org/)  
**AI Agent Guide:** [https://dothtml.org/docs/ai-agents.md](https://dothtml.org/docs/ai-agents.md)  
**LLM Context:** [https://dothtml.org/llms.txt](https://dothtml.org/llms.txt) · [llms-full.txt](https://dothtml.org/llms-full.txt)

## Installation

```bash
npm install dothtml
```

To scaffold a new project with Vite:

```bash
npm init dothtml my-app
```

## Quick Start

```typescript
import { dot } from 'dothtml';

dot(document.body).h1("Hello DOThtml!");
```

Without a build step, you can also load it from a CDN:

```html
<script src="https://unpkg.com/dothtml@latest/dist/index.global.js"></script>
<script>
  dot("body").h1("Hello DOThtml!");
</script>
```

For more examples and comprehensive documentation, visit [dothtml.org](https://dothtml.org/).

## License

ISC © 2018-2026 Joshua Sideris. See [LICENSE](LICENSE).
