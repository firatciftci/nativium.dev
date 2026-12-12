import { createContext } from "svelte";

const PLATFORMS = [
  { name: "iOS", suffix: "ios", kind: "iphone" },
  { name: "Android", suffix: "android", kind: "android" },
] as const;

const demos = import.meta.glob<string>("/src/docs/*/examples/*/*.html", {
  query: "?demo",
  import: "default",
  eager: true,
});
const captures = import.meta.glob<string>("/src/docs/*/examples/*/*.webp", {
  query: "?url",
  import: "default",
  eager: true,
});

export const [pageState, setPageState] = createContext<{
  readonly path: string;
  files: Record<string, string>;
}>();

export function example(page: string, src: string) {
  const { pathname } = new URL(src, `file:///src/docs/${page}`);
  const [stem = "", extension = ""] = pathname.split(".", 2);
  const demo = demos[`${stem}.html`];
  if (demo == null) return null;
  const name = stem.slice(stem.lastIndexOf("/") + 1);
  return {
    stem,
    extension,
    demo,
    files: ["html", "css", "ts"].map((kind) => ({
      kind,
      name: `${name}.${kind}`,
    })),
    devices: PLATFORMS.flatMap(({ name: platform, suffix, kind }) => {
      const url = captures[`${stem}.${suffix}.webp`];
      return url == null ? [] : { name: platform, kind, url };
    }),
  };
}
