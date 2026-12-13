<script lang="ts">
  const {
    label,
    sources,
  }: { label: string; sources: Array<{ name: string; html: string }> } =
    $props();
</script>

<div
  role="group"
  aria-label={label}
  class="flex snap-x overflow-x-auto overscroll-x-contain border-y border-line lg:grid lg:grid-cols-[4fr_4fr_5fr]"
>
  {#each sources as source (source.name)}
    <!-- eslint-disable svelte/no-at-html-tags, svelte/no-noninteractive-tabindex -->
    <div
      class="flex shrink-0 snap-start flex-col border-line inline-[min(86cqi,32rem)] not-first:border-s lg:inline-auto lg:min-inline-0"
    >
      <h3
        class="border-be border-line px-5 py-3 font-mono text-[0.8125rem] text-ink"
      >
        {source.name}
      </h3>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div
        role="region"
        aria-label={source.name}
        tabindex="0"
        class="scrollbar-thin [scrollbar-color:var(--line)_transparent] overflow-auto overscroll-contain px-5 py-4 font-mono text-[0.8125rem]/[1.7] text-text max-block-[min(34rem,70svh)] max-lg:max-block-96"
      >
        {@html source.html}
      </div>
    </div>
    <!-- eslint-enable svelte/no-at-html-tags, svelte/no-noninteractive-tabindex -->
  {/each}
</div>
