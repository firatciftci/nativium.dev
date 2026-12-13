<script lang="ts">
  import { resolve } from "$app/paths";
  import { strings } from "./strings.ts";

  const { tools }: { tools: Record<"build" | "drive" | "test", string> } =
    $props();

  const PARTS = [
    {
      id: "test",
      title: strings.test_title,
      text: strings.test_text,
      link: strings.test_link,
      slug: "headless-tests",
    },
    {
      id: "drive",
      title: strings.drive_title,
      text: strings.drive_text,
      link: strings.drive_link,
      slug: "driving-a-device",
    },
    {
      id: "build",
      title: strings.build_title,
      text: strings.build_text,
      link: strings.build_link,
      slug: "building-for-release",
    },
  ] as const;
</script>

<ul
  class="mbs-16 grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-14 lg:mbs-24 lg:grid-cols-3 lg:grid-rows-[auto_auto_1fr_auto]"
>
  {#each PARTS as { id, title, text, link, slug } (id)}
    <li
      class="grid content-start min-inline-0 lg:row-span-4 lg:grid-rows-subgrid lg:gap-y-0"
    >
      <h3 class="text-xl font-semibold tracking-tight text-ink">{title}</h3>
      <p class="mbs-2 text-pretty">{text}</p>
      <!-- eslint-disable svelte/no-at-html-tags -->
      <div
        class="mbs-5 overflow-x-auto rounded-lg border border-line bg-wash px-5 py-4 font-mono text-[0.8125rem]/[1.7] text-text"
      >
        {@html tools[id]}
      </div>
      <!-- eslint-enable svelte/no-at-html-tags -->
      <p class="mbs-5">
        <a
          href={resolve("/docs/[slug]", { slug })}
          class="font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >{link}</a
        >
      </p>
    </li>
  {/each}
</ul>
