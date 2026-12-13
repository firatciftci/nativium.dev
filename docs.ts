import type { Bundle, NodeView, Rewrite } from "mdsvex";
import type { Plugin } from "vite";
import { heading_slug } from "mdsvex/compile";
import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import path from "node:path";
import { slug } from "./src/lib/docs/slug.ts";

const REPOSITORY = "https://github.com/firatciftci/nativium.git";
const REF = "ee3cadd945314557944ce1916e626e2a4824b113";
const DOCS = "documentation/docs";
const ORACLE = "tools/oracle";
const SUPPORT = [
  ["css-support.json", "property"],
  ["html-support.json", "element"],
  ["api-support.json", "interface"],
] as const;
const PAGE = /^\d+-.+\.md$/;
const SLUG_LINK = /^([a-z0-9-]+)(?:#(.*))?$/;
const HEADING = /^#{2,6} (.+)$/;
const FILE_LINK = /^(?![a-z][a-z0-9+.-]*:|[/#])([^?#]+\.md)(#.*)?$/i;
const FILE_COMMENT =
  /^(```[^\n]*)\n(?:\/\/\/ file: (.+)|<!--- file: (.+?) --->)\n/gm;

const ALERT = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION|LEGACY|DETAILS)\][ \t]*/;
const CALLOUTS = new Set(["note", "tip", "important", "warning", "caution"]);
const BREAKS = new Set(["soft_break", "hard_break"]);

const content = path.join(import.meta.dirname, "src", "docs");
const pages = new Map<string, string>();

function checkout(): string {
  const directory = path.join(import.meta.dirname, ".docs-source", REF);
  if (existsSync(path.join(directory, ORACLE))) return directory;
  rmSync(directory, { recursive: true, force: true });
  mkdirSync(directory, { recursive: true });
  const git = (...args: Array<string>): void => {
    execFileSync("git", args, { cwd: directory, stdio: "ignore" });
  };
  git("init", "--quiet");
  git("remote", "add", "origin", REPOSITORY);
  git("sparse-checkout", "set", DOCS, ORACLE);
  git("fetch", "--quiet", "--depth=1", "--filter=blob:none", "origin", REF);
  git("checkout", "--quiet", "FETCH_HEAD");
  return directory;
}

function support(root: string): Record<string, Record<string, boolean>> {
  return Object.fromEntries(
    SUPPORT.map(([file, kind]) => {
      const { items } = JSON.parse(
        readFileSync(path.join(root, ORACLE, file), "utf8"),
      ) as { items: Record<string, { chromium: boolean; status: string }> };
      const prefix = `${kind}:`;
      const names = Object.entries(items)
        .filter(([key, { chromium }]) => chromium && key.startsWith(prefix))
        .map(([key, { status }]): [string, boolean] => [
          key.slice(prefix.length),
          status === "supported",
        ]);
      return [
        kind,
        Object.fromEntries(
          names.toSorted(([a], [b]) =>
            a.replace(/^-+/, "").localeCompare(b.replace(/^-+/, "")),
          ),
        ),
      ];
    }),
  );
}

function isDraft(file: string): boolean {
  if (!PAGE.test(path.basename(file))) return false;
  const body = readFileSync(file, "utf8").replace(/^---\n[\s\S]*?\n---\n/, "");
  return body.trim() === "";
}

function headingIds(file: string): Set<string> {
  const ids = new Set<string>();
  let isCode = false;
  for (const line of readFileSync(file, "utf8").split("\n")) {
    if (line.startsWith("```")) isCode = !isCode;
    const heading = isCode ? null : HEADING.exec(line);
    if (heading == null) continue;
    const text = (heading[1] ?? "")
      .replaceAll(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replaceAll("`", "");
    const id = heading_slug(text);
    let unique = id;
    for (let count = 1; ids.has(unique); count++) unique = `${id}-${count}`;
    ids.add(unique);
  }
  return ids;
}

function index(): void {
  pages.clear();
  const entries = readdirSync(content, {
    recursive: true,
    withFileTypes: true,
  });
  for (const entry of entries) {
    if (!entry.isFile() || !PAGE.test(entry.name)) continue;
    const name = slug(entry.name);
    const file = path.join(entry.parentPath, entry.name);
    const existing = pages.get(name);
    if (existing != null)
      throw new Error(`${existing} and ${file} share the slug ${name}`);
    pages.set(name, file);
  }
}

function demo(stem: string): string {
  const html = readFileSync(`${stem}.html`, "utf8");
  const css = readFileSync(`${stem}.css`, "utf8").replace(
    "color-scheme: light dark;",
    "",
  );
  const code = stripTypeScriptTypes(readFileSync(`${stem}.ts`, "utf8"));
  const script = code.replaceAll(/^import .+\n/gm, "");
  return `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><style>${css}</style><body>${html}<script type="module">${script}</script>`;
}

export function docs(source: string | undefined): Plugin {
  let isSynced = false;
  return {
    name: "nativium-docs",
    enforce: "pre",
    buildStart() {
      if (isSynced) return;
      isSynced = true;
      const root = source == null ? checkout() : path.resolve(source);
      rmSync(content, { recursive: true, force: true });
      cpSync(path.join(root, DOCS), content, {
        recursive: true,
        filter: (file) => !isDraft(file),
      });
      writeFileSync(
        path.join(content, "support.json"),
        JSON.stringify(support(root)),
      );
      index();
    },
    configureServer(server) {
      if (source == null) return;
      const local = path.resolve(source, DOCS);
      server.watcher.add(local);
      server.watcher.on("all", (_, file) => {
        if (!file.startsWith(`${local}${path.sep}`)) return;
        const target = path.join(content, path.relative(local, file));
        rmSync(target, { recursive: true, force: true });
        if (existsSync(file) && !isDraft(file)) {
          mkdirSync(path.dirname(target), { recursive: true });
          cpSync(file, target, { recursive: true });
        }
        index();
      });
    },
    load(id) {
      if (!id.endsWith(".html?demo")) return;
      return `export default ${JSON.stringify(demo(id.slice(0, -".html?demo".length)))};`;
    },
    transform: {
      order: "pre",
      handler(code, id) {
        if (!id.startsWith(content) || !id.endsWith(".md")) return;
        const titled = code.replaceAll(
          FILE_COMMENT,
          (
            _,
            fence: string,
            script: string | undefined,
            markup: string | undefined,
          ) => `\n${fence} title="${script ?? markup ?? ""}"\n`,
        );
        return { code: titled, map: null };
      },
    },
  };
}

export function slugLinks(isStrict: boolean): Bundle {
  return {
    name: "slug-links",
    parse: {
      link: {
        parse(node, ctx) {
          return () => {
            const href: unknown = node.attrs.href;
            const match =
              typeof href === "string" ? SLUG_LINK.exec(href) : null;
            if (match == null || ctx.filename == null) return;
            const [, name = "", hash] = match;
            const file = pages.get(name);
            const problem =
              file == null
                ? "links to no docs page"
                : hash == null || headingIds(file).has(hash)
                  ? null
                  : `links to no heading of ${name}`;
            if (problem != null) {
              const message = `${String(href)} ${problem}`;
              if (isStrict) throw new Error(`${ctx.filename}: ${message}`);
              ctx.warn("unknown_page", message, node);
              return;
            }
            node.attrs.href = `/docs/${name}${hash == null ? "" : `#${hash}`}`;
          };
        },
      },
    },
  };
}

export const rewrite: Rewrite = (url) => {
  const match = FILE_LINK.exec(url);
  if (match == null) return;
  return `/docs/${slug(match[1] ?? "")}${match[2] ?? ""}`;
};

function firstLine(paragraph: NodeView): Array<NodeView> {
  const nodes: Array<NodeView> = [];
  for (let child = paragraph.first_child; child != null; child = child.next) {
    nodes.push(child);
    if (BREAKS.has(child.type)) break;
  }
  return nodes;
}

export const alerts: Bundle = {
  name: "alerts",
  parse: {
    sequential: true,
    block_quote: {
      parse(node) {
        const paragraph = node.first_child;
        if (paragraph?.type !== "paragraph") return;
        const line = firstLine(paragraph);
        const text = line.map((child) => child.text_content).join("");
        const match = ALERT.exec(text);
        if (match == null) return;
        const kind = (match[1] ?? "").toLowerCase();
        const rest = text.slice(match[0].length).trim();
        node.type = "directive_container";
        if (CALLOUTS.has(kind)) {
          node.attrs.name = kind;
          node.attrs.args = {
            kind,
            title: `${kind.charAt(0).toUpperCase()}${kind.slice(1)}`,
          };
        } else {
          node.attrs.name = "details";
          node.attrs.args = {
            summary: kind === "legacy" ? "Legacy mode" : rest,
          };
        }
        if (rest !== "" && CALLOUTS.has(kind)) return;
        for (const child of line) child.remove();
        if (paragraph.first_child == null) paragraph.remove();
      },
    },
    text(run) {
      const paragraph = run.parent;
      const alert = paragraph.parent;
      if (paragraph.prev != null || alert?.type !== "directive_container")
        return;
      const match = ALERT.exec(run.text);
      if (match != null) run.replace(0, match[0].length, "text", "");
    },
  },
};
