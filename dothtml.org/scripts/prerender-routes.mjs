#!/usr/bin/env node
/**
 * Post-build prerender for dothtml.org on GitHub Pages.
 *
 * Vite emits a single SPA shell at dist/index.html. Unknown paths then fall
 * through to public/404.html (the spa-github-pages redirect), which GitHub
 * Pages serves with HTTP 404. Browsers follow the redirect and the client
 * router paints the page; crawlers, unfurlers, and citation checkers do not.
 *
 * This script writes dist/<route>/index.html for every known route, with
 * per-route title, description, canonical, Open Graph/Twitter tags, and a
 * prerendered content preview (hidden as soon as JS runs so the SPA does
 * not flash a second copy). Unknown paths still hit 404.html and stay 404.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(siteRoot, "..");
const distDir = path.join(siteRoot, "dist");
const publicDir = path.join(siteRoot, "public");
const srcDir = path.join(siteRoot, "src");

const SITE = "https://dothtml.org";
const DEFAULT_TITLE = "DOThtml";
const DEFAULT_DESCRIPTION =
	"DOThtml is a powerful but light-weight framework for building modern web applications in TypeScript.";
const OG_IMAGE = `${SITE}/images/preview.jpg`;
const ROUTER_HOME_TITLE = "DOThtml - The Modern Web Framework";

function read(file) {
	return fs.readFileSync(file, "utf8");
}

function escapeHtml(str) {
	return String(str)
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;");
}

function escapeAttr(str) {
	return escapeHtml(str).replace(/\n/g, " ");
}

function loadGeneratedConstants() {
	const versionSrc = read(path.join(srcDir, "generated/version.ts"));
	const sizeSrc = read(path.join(srcDir, "generated/size.ts"));
	const version = (versionSrc.match(/DOTHTML_VERSION\s*=\s*"([^"]+)"/) || [])[1] || "";
	const size = (sizeSrc.match(/DOTHTML_COMPRESSED_SIZE\s*=\s*([0-9.]+)/) || [])[1] || "";
	const sizeFull = (sizeSrc.match(/DOTHTML_COMPRESSED_SIZE_FULL\s*=\s*([0-9.]+)/) || [])[1] || "";
	return { version, size, sizeFull };
}

function applyPlaceholders(markdown, constants) {
	return markdown
		.replace(/%%DOTHTML_COMPRESSED_SIZE%%/g, constants.size)
		.replace(/%%DOTHTML_COMPRESSED_SIZE_FULL%%/g, constants.sizeFull)
		.replace(/%%DOTHTML_VERSION%%/g, constants.version);
}

function stripFrontmatter(markdown) {
	const match = markdown.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/);
	if (!match) return markdown;
	return markdown.slice(match[0].length);
}

function firstHeading(markdown) {
	const match = stripFrontmatter(markdown).match(/^#\s+(.+)$/m);
	return match ? match[1].trim() : "";
}

function descriptionFromMarkdown(markdown) {
	let text = stripFrontmatter(markdown);
	text = text.replace(/```[\s\S]*?```/g, "\n");
	text = text.replace(/^#+\s+/gm, "");
	text = text.replace(/^\s*>\s?/gm, "");
	text = text.replace(/!\[[^\]]*\]\([^)]+\)/g, "");
	text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
	text = text.replace(/[*_`#]/g, "");
	const paragraphs = text
		.split(/\n\s*\n/)
		.map((p) => p.replace(/\s+/g, " ").trim())
		.filter((p) => p.length > 40 && !/^\|/.test(p));
	let desc = (paragraphs[0] || text.replace(/\s+/g, " ").trim()).slice(0, 220);
	if (desc.length === 220) {
		const cut = desc.lastIndexOf(" ");
		if (cut > 140) desc = desc.slice(0, cut);
		desc = desc.replace(/[.,;:]*$/, "") + "…";
	}
	return desc || DEFAULT_DESCRIPTION;
}

function markdownToHtml(markdown) {
	const codeBlocks = [];
	let text = stripFrontmatter(markdown).replace(/\r\n/g, "\n").trim();
	text = text.replace(/<!--[\s\S]*?-->/g, "");
	text = text.replace(/^(\s*)```(\w+)?\n([\s\S]*?)\n\s*```/gm, (match, indent, lang, code) => {
		const index = codeBlocks.length;
		const cls = lang ? ` class="language-${escapeAttr(lang)}"` : "";
		codeBlocks.push(`<pre><code${cls}>${escapeHtml(code.trim())}</code></pre>`);
		return `${indent}:::CB-ID-${index}:::`;
	});
	text = escapeHtml(text);

	const slugify = (s) =>
		s
			.toLowerCase()
			.replace(/[^\w]+/g, "-")
			.replace(/^-|-$/g, "");

	text = text.replace(/^---$/gm, "<hr />");
	text = text.replace(/^###### (.*)$/gm, (_, t) => `<h6 id="${slugify(t)}">${t}</h6>`);
	text = text.replace(/^##### (.*)$/gm, (_, t) => `<h5 id="${slugify(t)}">${t}</h5>`);
	text = text.replace(/^#### (.*)$/gm, (_, t) => `<h4 id="${slugify(t)}">${t}</h4>`);
	text = text.replace(/^### (.*)$/gm, (_, t) => `<h3 id="${slugify(t)}">${t}</h3>`);
	text = text.replace(/^## (.*)$/gm, (_, t) => `<h2 id="${slugify(t)}">${t}</h2>`);
	text = text.replace(/^# (.*)$/gm, (_, t) => `<h1 id="${slugify(t)}">${t}</h1>`);

	// Lists (consecutive items)
	text = text.replace(/((?:^[\t ]*[-*] .+$\n?)+)/gm, (block) => {
		const items = block
			.trim()
			.split(/\n/)
			.map((line) => line.replace(/^[\t ]*[-*] (.+)$/, "<li>$1</li>"))
			.join("");
		return `<ul>${items}</ul>\n`;
	});
	text = text.replace(/((?:^[\t ]*\d+\. .+$\n?)+)/gm, (block) => {
		const items = block
			.trim()
			.split(/\n/)
			.map((line) => line.replace(/^[\t ]*\d+\. (.+)$/, "<li>$1</li>"))
			.join("");
		return `<ol>${items}</ol>\n`;
	});

	text = text.replace(/`([^`]+)`/g, "<code>$1</code>");
	text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
	text = text.replace(/\*([^*]+)\*/g, "<em>$1</em>");
	text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
		const safe = href.replace(/&amp;/g, "&");
		return `<a href="${escapeAttr(safe)}">${label}</a>`;
	});

	// Paragraphs: wrap leftover text blocks that are not already tags
	text = text
		.split(/\n{2,}/)
		.map((block) => {
			const trimmed = block.trim();
			if (!trimmed) return "";
			if (/^<\/?(h[1-6]|ul|ol|li|pre|hr|blockquote)/.test(trimmed)) return trimmed;
			if (/^:::CB-ID-\d+:::$/.test(trimmed)) return trimmed;
			return `<p>${trimmed.replace(/\n/g, "<br />")}</p>`;
		})
		.join("\n");

	text = text.replace(/:::CB-ID-(\d+):::/g, (_, i) => codeBlocks[Number(i)]);
	return text;
}

function loadDocs() {
	const src = read(path.join(srcDir, "areas/docs/docs.ts"));
	const docs = [];
	const re = /\{\s*id:\s*"([^"]+)"\s*,\s*label:\s*"([^"]+)"\s*\}/g;
	let match;
	while ((match = re.exec(src))) {
		docs.push({ id: match[1], label: match[2] });
	}
	if (docs.length === 0) {
		throw new Error("Failed to parse docs list from docs.ts");
	}
	const known = new Set(docs.map((d) => d.id));
	const docsDir = path.join(publicDir, "docs");
	for (const name of fs.readdirSync(docsDir).filter((f) => f.endsWith(".md")).sort()) {
		const id = name.replace(/\.md$/, "");
		if (known.has(id)) continue;
		const heading = firstHeading(read(path.join(docsDir, name)));
		docs.push({ id, label: heading || id });
	}
	return docs;
}

function loadPosts() {
	const src = read(path.join(srcDir, "areas/blog/posts.ts"))
		.replace(/export interface[\s\S]*?\n\}\n/, "")
		.replace(/export const posts:\s*BlogPost\[\]\s*=/, "const posts =");
	let posts;
	try {
		posts = Function(`${src}\nreturn posts;`)();
	} catch (err) {
		throw new Error(`Failed to parse posts.ts: ${err.message}`);
	}
	if (!Array.isArray(posts)) throw new Error("posts.ts did not evaluate to an array");
	return posts.filter((p) => !p.draft);
}

function canonicalFor(routePath) {
	if (routePath === "/") return `${SITE}/`;
	return `${SITE}${routePath}/`;
}

function setOrInsertMeta(html, pattern, tag) {
	if (pattern.test(html)) return html.replace(pattern, tag);
	return html.replace(/<\/head>/i, `\t${tag}\n</head>`);
}

function applyHead(html, { title, description, canonical, ogType, publishedTime }) {
	let out = html;
	out = out.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`);
	out = setOrInsertMeta(
		out,
		/<meta\s+name="description"\s+content="[^"]*">/,
		`<meta name="description" content="${escapeAttr(description)}">`
	);
	out = setOrInsertMeta(
		out,
		/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
		`<link rel="canonical" href="${escapeAttr(canonical)}">`
	);
	out = setOrInsertMeta(
		out,
		/<meta\s+property="og:title"\s+content="[^"]*">/,
		`<meta property="og:title" content="${escapeAttr(title)}">`
	);
	out = setOrInsertMeta(
		out,
		/<meta\s+property="og:description"\s+content="[^"]*">/,
		`<meta property="og:description" content="${escapeAttr(description)}">`
	);
	out = setOrInsertMeta(
		out,
		/<meta\s+property="og:url"\s+content="[^"]*">/,
		`<meta property="og:url" content="${escapeAttr(canonical)}">`
	);
	out = setOrInsertMeta(
		out,
		/<meta\s+property="og:type"\s+content="[^"]*">/,
		`<meta property="og:type" content="${escapeAttr(ogType || "website")}">`
	);
	out = setOrInsertMeta(
		out,
		/<meta\s+property="og:image"\s+content="[^"]*">/,
		`<meta property="og:image" content="${escapeAttr(OG_IMAGE)}">`
	);
	out = setOrInsertMeta(
		out,
		/<meta\s+name="twitter:card"\s+content="[^"]*">/,
		`<meta name="twitter:card" content="summary_large_image">`
	);
	out = setOrInsertMeta(
		out,
		/<meta\s+name="twitter:title"\s+content="[^"]*">/,
		`<meta name="twitter:title" content="${escapeAttr(title)}">`
	);
	out = setOrInsertMeta(
		out,
		/<meta\s+name="twitter:description"\s+content="[^"]*">/,
		`<meta name="twitter:description" content="${escapeAttr(description)}">`
	);
	out = setOrInsertMeta(
		out,
		/<meta\s+name="twitter:image"\s+content="[^"]*">/,
		`<meta name="twitter:image" content="${escapeAttr(OG_IMAGE)}">`
	);
	if (publishedTime) {
		out = setOrInsertMeta(
			out,
			/<meta\s+property="article:published_time"\s+content="[^"]*">/,
			`<meta property="article:published_time" content="${escapeAttr(publishedTime)}">`
		);
	}
	return out;
}

function injectPrerendered(html, inner) {
	const block = [
		`<div id="prerendered">`,
		inner,
		`</div>`,
		`<script>document.getElementById("prerendered")&&document.getElementById("prerendered").setAttribute("hidden","");</script>`,
	].join("\n\t");
	if (/<div id="prerendered">/.test(html)) {
		return html.replace(/<div id="prerendered">[\s\S]*?<\/div>\s*<script>document\.getElementById\("prerendered"\)[\s\S]*?<\/script>/, block);
	}
	if (!/<body[^>]*>/i.test(html)) {
		throw new Error("Built index.html has no <body> tag");
	}
	return html.replace(/<body[^>]*>/i, (open) => `${open}\n\t${block}`);
}

function writeRoute(shell, route) {
	const html = injectPrerendered(
		applyHead(shell, route),
		route.content
	);
	let outFile;
	if (route.path === "/") {
		outFile = path.join(distDir, "index.html");
	} else {
		const dir = path.join(distDir, route.path.replace(/^\//, ""));
		fs.mkdirSync(dir, { recursive: true });
		outFile = path.join(dir, "index.html");
	}
	fs.writeFileSync(outFile, html);
	return outFile;
}

function writeSitemap(routes) {
	const urls = routes
		.filter((r) => !r.excludeFromSitemap)
		.map((r) => {
			const lastmod = r.publishedTime ? `\n    <lastmod>${r.publishedTime}</lastmod>` : "";
			const priority = r.path === "/" ? "1.0" : r.path.startsWith("/blog/") && r.path !== "/blog" ? "0.7" : r.path.startsWith("/docs") ? "0.8" : "0.6";
			return `  <url>\n    <loc>${escapeHtml(r.canonical)}</loc>${lastmod}\n    <priority>${priority}</priority>\n  </url>`;
		})
		.join("\n");
	const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
	fs.writeFileSync(path.join(distDir, "sitemap.xml"), xml);
}

function buildRoutes(constants) {
	const docs = loadDocs();
	const posts = loadPosts();
	const routes = [];

	routes.push({
		path: "/",
		title: DEFAULT_TITLE,
		description: DEFAULT_DESCRIPTION,
		canonical: canonicalFor("/"),
		content: [
			`<h1>DOThtml</h1>`,
			`<p>${escapeHtml(DEFAULT_DESCRIPTION)}</p>`,
			`<nav>`,
			`<a href="/docs/">Documentation</a>`,
			`<a href="/blog/">Blog</a>`,
			`</nav>`,
		].join("\n"),
	});

	const docsIndexLinks = docs
		.map((d) => `<li><a href="/docs/${escapeAttr(d.id)}/">${escapeHtml(d.label)}</a></li>`)
		.join("");
	routes.push({
		path: "/docs",
		title: "DOThtml Documentation",
		description: "Documentation for DOThtml, a light-weight TypeScript framework for building modern web applications.",
		canonical: canonicalFor("/docs"),
		content: `<h1>DOThtml Documentation</h1><nav><ul>${docsIndexLinks}</ul></nav>`,
	});

	for (const doc of docs) {
		const mdPath = path.join(publicDir, "docs", `${doc.id}.md`);
		if (!fs.existsSync(mdPath)) {
			throw new Error(`Missing docs markdown: ${mdPath}`);
		}
		const raw = applyPlaceholders(read(mdPath), constants);
		routes.push({
			path: `/docs/${doc.id}`,
			title: `${doc.label} | DOThtml Documentation`,
			description: descriptionFromMarkdown(raw),
			canonical: canonicalFor(`/docs/${doc.id}`),
			content: markdownToHtml(raw),
		});
	}

	const blogIndexItems = posts
		.map((p) => {
			const summary = p.summary ? `<p>${escapeHtml(p.summary)}</p>` : "";
			return `<li><a href="/blog/${escapeAttr(p.slug)}/"><h2>${escapeHtml(p.title)}</h2></a><p>${escapeHtml(p.date)}</p>${summary}</li>`;
		})
		.join("");
	routes.push({
		path: "/blog",
		title: "DOThtml Blog",
		description: "Updates, announcements, and insights from the DOThtml team.",
		canonical: canonicalFor("/blog"),
		content: `<h1>Blog</h1><p>Updates, announcements, and insights from the DOThtml team.</p><ul>${blogIndexItems}</ul>`,
	});

	for (const post of posts) {
		const mdPath = path.join(publicDir, "blog", post.filename);
		if (!fs.existsSync(mdPath)) {
			throw new Error(`Missing blog markdown: ${mdPath}`);
		}
		const raw = applyPlaceholders(read(mdPath), constants);
		routes.push({
			path: `/blog/${post.slug}`,
			title: `${post.title} | DOThtml Blog`,
			description: post.summary || descriptionFromMarkdown(raw),
			canonical: canonicalFor(`/blog/${post.slug}`),
			ogType: "article",
			publishedTime: post.date,
			content: `<article><h1>${escapeHtml(post.title)}</h1><p>${escapeHtml(post.date)}</p>${markdownToHtml(raw)}</article>`,
		});
	}

	routes.push({
		path: "/profiling",
		title: "DOThtml Profiling",
		description: "Browser profiling tools for the DOThtml framework.",
		canonical: canonicalFor("/profiling"),
		excludeFromSitemap: true,
		content: `<h1>DOThtml Profiling</h1><p>Browser profiling tools for the DOThtml framework.</p>`,
	});

	return routes;
}

function assertBuiltOutput(routes) {
	const failures = [];
	for (const route of routes) {
		const file =
			route.path === "/"
				? path.join(distDir, "index.html")
				: path.join(distDir, route.path.replace(/^\//, ""), "index.html");
		if (!fs.existsSync(file)) {
			failures.push(`missing ${file}`);
			continue;
		}
		const html = read(file);
		if (!html.includes(`<title>${escapeHtml(route.title)}</title>`)) {
			failures.push(`${route.path}: missing title ${route.title}`);
		}
		if (!html.includes(`rel="canonical"`) || !html.includes(route.canonical)) {
			failures.push(`${route.path}: missing canonical ${route.canonical}`);
		}
		if (!html.includes(`name="description"`)) {
			failures.push(`${route.path}: missing description`);
		}
		if (!html.includes('id="prerendered"')) {
			failures.push(`${route.path}: missing prerendered content`);
		}
	}
	const sitemap = path.join(distDir, "sitemap.xml");
	if (!fs.existsSync(sitemap)) failures.push("missing sitemap.xml");
	else {
		const xml = read(sitemap);
		if (!xml.includes(`${SITE}/blog/why-dothtml-exists/`)) {
			failures.push("sitemap.xml missing a known blog URL");
		}
		if (xml.includes(`${SITE}/profiling`)) {
			failures.push("sitemap.xml should omit /profiling");
		}
	}
	const notFound = path.join(distDir, "404.html");
	if (!fs.existsSync(notFound)) failures.push("missing 404.html");
	if (failures.length) {
		throw new Error(`Prerender verification failed:\n- ${failures.join("\n- ")}`);
	}
}

function main() {
	const shellPath = path.join(distDir, "index.html");
	if (!fs.existsSync(shellPath)) {
		throw new Error(`Expected Vite output at ${shellPath}. Run this script after vite build.`);
	}
	const shell = read(shellPath);
	const constants = loadGeneratedConstants();
	const routes = buildRoutes(constants);
	for (const route of routes) writeRoute(shell, route);
	writeSitemap(routes);
	assertBuiltOutput(routes);
	console.log(`Prerendered ${routes.length} routes:`);
	for (const route of routes) {
		console.log(`  ${route.path.padEnd(42)} ${route.title}`);
	}
}

main();
