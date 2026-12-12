<script lang="ts">
  import { strings } from "./strings.ts";

  const { sources }: { sources: Array<{ name: string; html: string }> } =
    $props();
</script>

<div
  role="group"
  aria-label={strings.source_label}
  class="flex snap-x overflow-x-auto overscroll-x-contain rounded-xl border border-line bg-wash lg:grid lg:grid-cols-[9fr_10fr_11fr]"
>
  {#each sources as source (source.name)}
    <!-- eslint-disable svelte/no-at-html-tags, svelte/no-noninteractive-tabindex -->
    <div
      class="flex shrink-0 snap-start flex-col border-line inline-[min(86cqi,32rem)] not-first:border-s lg:inline-auto lg:min-inline-0"
    >
      <h3 class="px-6 pbs-5 font-mono text-[0.8125rem] text-ink">
        {source.name}
      </h3>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div
        role="region"
        aria-label={source.name}
        tabindex="0"
        class="scrollbar-thin [scrollbar-color:var(--line)_transparent] overflow-auto overscroll-contain px-6 py-4 font-mono text-[0.75rem]/[1.75] text-text block-[min(36rem,70svh)]"
      >
        {@html source.html}
      </div>
    </div>
    <!-- eslint-enable svelte/no-at-html-tags, svelte/no-noninteractive-tabindex -->
  {/each}
</div>
