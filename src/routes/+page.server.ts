import { to_html } from "@twinkleplop/core";
import { language_loaders } from "mdsvex/highlight";
import * as kotlin from "#docs/kotlin";
import * as swift from "#docs/swift";
import css from "#lib/home/app/issues.css?raw";
import demo from "#lib/home/app/issues.html?demo";
import html from "#lib/home/app/issues.html?raw";
import script from "#lib/home/app/issues.ts?raw";
import spec from "#lib/home/snippets/battery.txt?raw";
import kotlinModule from "#lib/home/snippets/BatteryModule.kt?raw";
import swiftModule from "#lib/home/snippets/BatteryModule.swift?raw";
import none from "#lib/home/snippets/none.txt?raw";
import preact from "#lib/home/snippets/preact.txt?raw";
import svelte from "#lib/home/snippets/svelte.txt?raw";
import sveltekit from "#lib/home/snippets/sveltekit.txt?raw";
import { strings } from "#lib/home/strings.js";
import type { PageServerLoad } from "./$types";

type Language = Awaited<
  ReturnType<NonNullable<(typeof language_loaders)[string]>>
>;

const reports = import.meta.glob<
  Record<"property" | "element" | "interface", Record<string, boolean>>
>("/src/docs/support.json", { import: "default", eager: true });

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

export const load: PageServerLoad = async () => {
  const support = reports["/src/docs/support.json"];
  if (support == null) throw new Error("The docs have no support report");
  const typescript = await load_language("typescript");
  return {
    demo,
    sources: [
      highlight("issues.html", await load_language("html"), html),
      highlight("issues.css", await load_language("css"), css),
      highlight("issues.ts", typescript, script),
    ],
    modules: [
      highlight("battery.native.ts", typescript, spec),
      highlight("ios/BatteryModule.swift", swift, swiftModule),
      highlight("android/BatteryModule.kt", kotlin, kotlinModule),
    ],
    configs: [
      highlight("Svelte", typescript, svelte),
      highlight("SvelteKit", typescript, sveltekit),
      highlight("Preact", typescript, preact),
      highlight(strings.no_framework, typescript, none),
    ],
    support: [
      { name: strings.support_css, items: Object.entries(support.property) },
      { name: strings.support_html, items: Object.entries(support.element) },
      { name: strings.support_api, items: Object.entries(support.interface) },
    ],
  };
};
