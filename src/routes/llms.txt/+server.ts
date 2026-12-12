import { sections } from "#docs/pages";
import { strings } from "#docs/strings";

const SITE = "https://nativium.dev";

export const prerender = true;

export function GET(): Response {
  const lines = [
    "# Nativium",
    "",
    `> ${strings.llms_description}`,
    "",
    `- [${strings.llms_full}](${SITE}/llms-full.txt)`,
  ];
  for (const section of sections) {
    lines.push("", `## ${section.title}`, "");
    for (const page of section.pages)
      lines.push(`- [${page.title}](${SITE}/docs/${page.slug})`);
  }
  return new Response(`${lines.join("\n")}\n`, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
