import { error } from "@sveltejs/kit";
import { pages, sections } from "#docs/pages";
import type { EntryGenerator, PageLoad } from "./$types";

export const entries: EntryGenerator = () =>
  pages.map(({ slug }) => ({ slug }));

function link(entry: (typeof pages)[number] | undefined) {
  return entry == null
    ? null
    : {
        slug: entry.slug,
        title: entry.title,
        weave: sections.findIndex(({ title }) => title === entry.section),
      };
}

export const load: PageLoad = async ({ params }) => {
  const index = pages.findIndex(({ slug }) => slug === params.slug);
  const page = pages[index];
  const chapter = sections.find(({ title }) => title === page?.section);
  if (page == null || chapter == null) error(404);
  return {
    slug: page.slug,
    title: page.title,
    chapter: {
      title: chapter.title,
      pages: chapter.pages.map(({ slug, title }) => ({ slug, title })),
    },
    path: page.file.slice("/src/docs/".length),
    previous: link(pages[index - 1]),
    next: link(pages[index + 1]),
    component: await page.load(),
  };
};
