<script lang="ts">
  import type { TocHeading } from "@mdsvex/plugin-toc";
  import { resolve } from "$app/paths";
  import { onMount } from "svelte";
  import { strings } from "./strings.ts";

  const {
    title,
    pages,
    current,
    headings,
  }: {
    title: string;
    pages: Array<{ slug: string; title: string }>;
    current: string;
    headings: Array<TocHeading>;
  } = $props();

  let list = $state<HTMLElement>();
  let thread = $state({ start: 0, length: 0 });
  let visible = $state<Array<string>>([]);

  const sections = $derived(headings.filter(({ depth }) => depth === 2));

  function measure(): void {
    const marks = sections.map(({ id }) => ({
      id,
      top: document.getElementById(id)?.getBoundingClientRect().top ?? 0,
    }));
    const found: Array<string> = [];
    for (const [index, { id, top }] of marks.entries()) {
      const end = marks[index + 1]?.top ?? Number.POSITIVE_INFINITY;
      if (top < innerHeight * 0.82 && end > 120) found.push(id);
    }
    visible = found;
    const links = [
      ...(list?.querySelectorAll<HTMLElement>("[data-heading]") ?? []),
    ].filter(({ dataset }) => found.includes(dataset.heading ?? ""));
    const first = links[0];
    const last = links.at(-1);
    if (first == null || last == null) {
      thread = { start: 0, length: 0 };
      return;
    }
    thread = {
      start: first.offsetTop,
      length: last.offsetTop + last.offsetHeight - first.offsetTop,
    };
    const rail = list?.closest("nav");
    if (rail == null) return;
    const box = last.getBoundingClientRect();
    const frame = rail.getBoundingClientRect();
    if (box.bottom > frame.bottom - 48)
      rail.scrollBy({ top: box.bottom - frame.bottom + 96 });
    else if (first.getBoundingClientRect().top < frame.top + 48)
      rail.scrollBy({
        top: first.getBoundingClientRect().top - frame.top - 96,
      });
  }

  onMount(measure);
</script>

<svelte:window onscroll={measure} onresize={measure} />

<nav
  aria-label={title}
  class="chapter sticky inset-bs-18 self-start overflow-y-auto pe-4 pbs-10 pbe-16 max-block-[calc(100dvh-4.5rem)] max-lg:hidden"
>
  <ul>
    {#each pages as page (page.slug)}
      {const isCurrent = $derived(page.slug === current)}
      <li>
        <a
          href={resolve("/docs/[slug]", { slug: page.slug })}
          aria-current={isCurrent ? "page" : undefined}
          class="block py-1.25 leading-snug text-muted no-underline transition-colors hover:text-ink aria-[current=page]:font-medium aria-[current=page]:text-ink"
          ><span data-title>{page.title}</span></a
        >
        {#if isCurrent && sections.length > 0}
          <ul
            bind:this={list}
            aria-label={strings.on_this_page}
            class="relative mbs-1 mbe-3 border-s border-line"
          >
            <li
              aria-hidden="true"
              class="thread absolute -inset-s-px inset-bs-0 bg-web inline-0.5"
              style:height="{thread.length}px"
              style:translate="0 {thread.start}px"
            ></li>
            {#each sections as { id, text } (id)}
              <li data-heading={id}>
                <a
                  href="#{id}"
                  class={[
                    "block py-1 ps-4 text-[0.9375rem] leading-snug no-underline transition-colors hover:text-ink",
                    {
                      "text-ink": visible.includes(id),
                      "text-muted": !visible.includes(id),
                    },
                  ]}>{text}</a
                >
              </li>
            {/each}
          </ul>
        {/if}
      </li>
    {/each}
  </ul>
</nav>

<style>
  .chapter {
    scrollbar-width: none;
    view-transition-name: chapter;
  }

  .thread {
    transition:
      height 0.45s var(--ease-settle),
      translate 0.45s var(--ease-settle);
  }

  @media (prefers-reduced-motion: reduce) {
    .thread {
      transition: none;
    }
  }
</style>
