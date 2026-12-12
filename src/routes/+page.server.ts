import { to_html } from "@twinkleplop/core";
import { language_loaders } from "mdsvex/highlight";
import android from "#lib/home/captures/android.mp4";
import ios from "#lib/home/captures/ios.mp4";
import type { PageServerLoad } from "./$types";

const files = import.meta.glob<string>(
  "/src/docs/*/examples/daylight/daylight.{html,css,ts}",
  { query: "?raw", import: "default", eager: true },
);
const demos = import.meta.glob<string>("/src/docs/*/examples/daylight/*.html", {
  query: "?demo",
  import: "default",
  eager: true,
});
const captures = import.meta.glob<string>(
  "/src/docs/*/examples/daylight/daylight.*.webp",
  { query: "?url", import: "default", eager: true },
);

function pick(record: Record<string, string>, name: string): string {
  for (const [file, value] of Object.entries(record))
    if (file.endsWith(`/${name}`)) return value;
  throw new Error(`The docs have no example file named ${name}`);
}

async function highlight(
  language: "html" | "css" | "typescript",
  code: string,
): Promise<string> {
  const module = await language_loaders[language]?.();
  if (module == null) throw new Error(`There is no ${language} highlighter`);
  return to_html(code, module.tokenize()(code));
}

export const load: PageServerLoad = async () => {
  const html = pick(files, "daylight.html");
  const css = pick(files, "daylight.css");
  const script = pick(files, "daylight.ts");
  return {
    sources: [
      { name: "daylight.html", html: await highlight("html", html) },
      { name: "daylight.css", html: await highlight("css", css) },
      { name: "daylight.ts", html: await highlight("typescript", script) },
    ],
    demo: pick(demos, "daylight.html"),
    captures: {
      ios: { video: ios, poster: pick(captures, "daylight.ios.webp") },
      android: {
        video: android,
        poster: pick(captures, "daylight.android.webp"),
      },
    },
  };
};
