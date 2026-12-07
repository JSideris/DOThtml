# dothtml.org

The [dothtml.org](https://dothtml.org/) website and documentation site for DOThtml.

## Local development

From the monorepo root:

```bash
npm install
npm run dev
```

This starts the Vite dev server for the site. Documentation markdown lives in `/docs` at the repo root and is copied into `public/docs` (with size, version, and benchmark placeholders filled in) when the `dothtml` package is built.

```bash
npm run build -w dothtml       # regenerate docs, size constants, and llms-full.txt
npm run build -w dothtml.org   # production site build + prerender
```

The production site is deployed to GitHub Pages from `dothtml.org/dist` on every push to `master`.

## License

ISC © 2018-2026 Joshua Sideris. See [LICENSE](../LICENSE).
