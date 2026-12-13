import { to_html } from "@twinkleplop/core";
import { language_loaders } from "mdsvex/highlight";
import * as kotlin from "#docs/kotlin";
import * as swift from "#docs/swift";
import { configs } from "#lib/home/configs.js";
import board from "#lib/home/engine/board.css?raw";
import css from "#lib/home/flights/flights.css?raw";
import html from "#lib/home/flights/flights.html?raw";
import script from "#lib/home/flights/flights.ts?raw";
import globe from "#lib/home/flights/globe.ts?raw";
import { frameworks, metaframeworks } from "#lib/home/frameworks.js";
import spec from "#lib/home/snippets/battery.txt?raw";
import kotlinModule from "#lib/home/snippets/BatteryModule.kt?raw";
import swiftModule from "#lib/home/snippets/BatteryModule.swift?raw";
import release from "#lib/home/snippets/build.txt?raw";
import drive from "#lib/home/snippets/drive.txt?raw";
import test from "#lib/home/snippets/test.txt?raw";
import { strings } from "#lib/home/strings.js";
import type { PageServerLoad } from "./$types";

const components = import.meta.glob<string>("#lib/home/frameworks/*.txt", {
  query: "?raw",
  import: "default",
  eager: true,
});

type Language = Awaited<
  ReturnType<NonNullable<(typeof language_loaders)[string]>>
>;

async function load_language(name: string): Promise<Language> {
  const module = await language_loaders[name]?.();
  if (module == null) throw new Error(`There is no ${name} highlighter`);
  return module;
}

function highlight(
  name: string,
  language: Pick<Language, "tokenize">,
  code: string,
): { name: string; html: string } {
  return { name, html: to_html(code, language.tokenize()(code)) };
}

function mark({ name, html }: { name: string; html: string }): {
  name: string;
  html: string;
} {
  return {
    name,
    html: html
      .split("\n")
      .map((line) =>
        line.includes("nativium")
          ? line.replace('class="l"', 'class="l mark"')
          : line,
      )
      .join("\n"),
  };
}

function excerpt(source: string, start: string, end: string): string {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from);
  if (from === -1 || to === -1)
    throw new Error(`The app no longer has the lines from ${start}`);
  const lines = source
    .slice(source.lastIndexOf("\n", from) + 1, to + end.length)
    .split("\n");
  const indent = /^ */.exec(lines[0] ?? "")?.[0].length ?? 0;
  return lines.map((line) => line.slice(indent)).join("\n");
}

export const load: PageServerLoad = async () => {
  const typescript = await load_language("typescript");
  const markup = await load_language("html");
  const styles = await load_language("css");
  return {
    board: highlight("board.css", styles, excerpt(board, ".board {", "}")).html,
    features: [
      {
        clip: "menu",
        title: strings.menu_title,
        text: strings.menu_text,
        ...highlight(
          "flights.html",
          markup,
          excerpt(html, "<select", "</select>"),
        ),
        ios: "UIMenu",
        android: "AlertDialog",
      },
      {
        clip: "type",
        title: strings.type_title,
        text: strings.type_text,
        ...highlight(
          "flights.html",
          markup,
          excerpt(html, '<input\n      type="search"', "/>"),
        ),
        ios: "UITextField",
        android: "EditText",
      },
      {
        clip: "scroll",
        title: strings.scroll_title,
        text: strings.scroll_text,
        ...highlight(
          "flights.css",
          styles,
          `${excerpt(css, "canvas {\n      animation", "}")}\n\n${excerpt(css, "@keyframes recede", "\n}")}`,
        ),
        ios: "UIScrollView",
        android: "OverScroller",
      },
      {
        clip: "open",
        title: strings.open_title,
        text: strings.open_text,
        ...highlight(
          "flights.ts",
          typescript,
          excerpt(script, "const from = boxes", "GLIDE);"),
        ),
        ios: "CALayer",
        android: "ViewGroup",
      },
      {
        clip: "spin",
        title: strings.spin_title,
        text: strings.spin_text,
        ...highlight(
          "globe.ts",
          typescript,
          `${excerpt(globe, "const gl = canvas.getContext", "!;")}\n\n${excerpt(globe, "gl.bindBuffer(gl.ARRAY_BUFFER, spots)", "land.length / 2);")}`,
        ),
        ios: "CAMetalLayer",
        android: "TextureView",
      },
      {
        clip: "reader",
        title: strings.reader_title,
        text: strings.reader_text,
        ...highlight(
          "flights.html",
          markup,
          excerpt(html, '<input\n        type="range"', "/>"),
        ),
        ios: "UIAccessibilityElement",
        android: "AccessibilityNodeInfo",
      },
    ],
    modules: [
      highlight("battery.native.ts", typescript, spec),
      highlight("ios/BatteryModule.swift", swift, swiftModule),
      highlight("android/BatteryModule.kt", kotlin, kotlinModule),
    ],
    apps: await Promise.all(
      [...frameworks, ...metaframeworks].map(
        async ({ id, file, language, config }) => {
          const [, component] =
            Object.entries(components).find(([path]) =>
              path.endsWith(`/${id}.txt`),
            ) ?? [];
          if (component == null) throw new Error(`There is no ${id} component`);
          return {
            id,
            component: highlight(
              file,
              await load_language(language),
              component,
            ),
            config: mark(highlight(config, typescript, configs[id])),
          };
        },
      ),
    ),
    tools: {
      test: highlight("flights.test.ts", typescript, test).html,
      drive: highlight("drive", await load_language("bash"), drive).html,
      build: highlight("build", await load_language("bash"), release).html,
    },
  };
};
