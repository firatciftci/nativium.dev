<script module lang="ts">
  export { default as pre } from "./code-block.svelte";
  export * as directives from "./directives.ts";
</script>

<script lang="ts">
  import type { PluginData } from "mdsvex";
  import type { Snippet } from "svelte";
  import { resolve } from "$app/paths";
  import { contents } from "#lib/contents.svelte.js";
  import Chapter from "./chapter.svelte";
  import { setPageState } from "./examples.ts";
  import { strings } from "./strings.ts";
  import Weave from "./weave.svelte";

  const {
    title,
    slug,
    chapter,
    path,
    previous,
    next,
    plugin_data,
    children,
  }: {
    title: string;
    slug: string;
    chapter: { title: string; pages: Array<{ slug: string; title: string }> };
    path: string;
    previous: { slug: string; title: string; weave: number } | null;
    next: { slug: string; title: string; weave: number } | null;
    plugin_data?: PluginData;
    children: Snippet;
  } = $props();

  const headings = $derived(plugin_data?.toc?.headings ?? []);

  const files = $state<Record<string, string>>({});

  setPageState({
    get path() {
      return path;
    },
    files,
  });
</script>

<div
  class="mx-auto grid grid-cols-[15rem_minmax(0,1fr)] gap-x-[clamp(2.5rem,6vw,7rem)] px-5 max-inline-384 md:px-10 max-lg:grid-cols-1"
>
  <Chapter
    title={chapter.title}
    pages={chapter.pages}
    current={slug}
    {headings}
  />
  <main id="main" class="pbs-10 min-inline-0 max-md:pbs-6">
    <article data-pagefind-body class="docs">
      <h1 class="page-title">{title}</h1>
      {@render children()}
    </article>
    <p class="mbs-16">
      <a
        href="https://github.com/firatciftci/nativium/edit/main/documentation/docs/{path}"
        class="text-[0.9375rem] text-muted no-underline transition-colors hover:text-ink"
        >{strings.edit_page}</a
      >
    </p>
  </main>
</div>

{#if next != null}
  <a
    href={resolve("/docs/[slug]", { slug: next.slug })}
    rel="next"
    aria-label="{strings.next_page}: {next.title}"
    class="group relative mbs-20 flex items-end overflow-hidden bg-[#070a09] no-underline block-[clamp(16rem,46vh,30rem)]"
  >
    <Weave
      index={next.weave}
      size={22}
      class="cloth absolute inset-0 block-full inline-full"
    />
    <span
      class="absolute inset-0 bg-linear-to-t from-[#070a09] via-[#070a09]/70 to-[#070a09]/10"
    ></span>
    <span
      class="relative mx-auto px-5 pbe-10 inline-full max-inline-384 md:px-10 md:pbe-14"
    >
      <span
        data-title
        class="inline-block display text-[clamp(2.5rem,7vw,6rem)] text-[#f6f4f0]"
        >{next.title}</span
      >
    </span>
  </a>
{:else if previous != null}
  <div class="mbs-20"></div>
{/if}

<button
  type="button"
  class="fixed inset-x-5 inset-be-[max(1.25rem,env(safe-area-inset-bottom))] z-30 mx-auto flex items-center justify-between gap-3 rounded-full bg-ink ps-5 pe-4 text-start font-medium text-page shadow-[0_12px_32px_-8px_rgb(0_0_0/0.5)] block-13 max-inline-sm lg:hidden"
  onclick={() => {
    contents.isOpen = true;
  }}
  aria-label={strings.open_contents}
>
  <span class="truncate">{title}</span>
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    class="shrink-0 fill-none stroke-current stroke-[1.8] [stroke-linecap:round] block-6 inline-6"
  >
    <path d="M4 7h16M4 12h16M4 17h10" />
  </svg>
</button>

<style>
  .page-title {
    inline-size: fit-content;
    view-transition-name: page-title;
  }

  a :global(.cloth) {
    transition: scale 1.2s var(--ease-settle);
  }

  a:hover :global(.cloth) {
    scale: 1.04;
  }

  @media (prefers-reduced-motion: reduce) {
    a:hover :global(.cloth) {
      scale: none;
    }
  }
</style>
