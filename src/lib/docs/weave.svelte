<script lang="ts">
  import { weaves } from "./weaves.ts";

  const {
    index,
    size = 12,
    class: className,
  }: { index: number; size?: number; class?: string } = $props();

  const id = $props.id();
  const cells = $derived(weaves[index % weaves.length] ?? []);
  const width = $derived((cells[0]?.length ?? 0) * size);
  const height = $derived(cells.length * size);
  const inset = $derived(size * 0.07);
  const thread = $derived(size - inset * 2);
</script>

<svg aria-hidden="true" class={className}>
  <defs>
    <linearGradient id="{id}-web" x2="0" y2="1">
      <stop offset="0" stop-color="#0f4a3d" />
      <stop offset="0.35" stop-color="#3fa88f" />
      <stop offset="1" stop-color="#0c3b31" />
    </linearGradient>
    <linearGradient id="{id}-native">
      <stop offset="0" stop-color="#7a3415" />
      <stop offset="0.35" stop-color="#ee8d5c" />
      <stop offset="1" stop-color="#6a2c11" />
    </linearGradient>
    <pattern id="{id}-cloth" {width} {height} patternUnits="userSpaceOnUse">
      <rect {width} {height} fill="#0a100e" />
      {#each cells as row, y (y)}
        {#each row as isOver, x (x)}
          {#if isOver}
            <rect
              x={x * size + inset}
              y={y * size}
              width={thread}
              height={size}
              fill="url(#{id}-native)"
            />
          {:else}
            <rect
              x={x * size}
              y={y * size + inset}
              width={size}
              height={thread}
              fill="url(#{id}-web)"
            />
          {/if}
        {/each}
      {/each}
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="url(#{id}-cloth)" />
</svg>
