<script lang="ts">
  const {
    label,
    sources,
  }: { label: string; sources: Array<{ name: string; html: string }> } =
    $props();

  const id = $props.id();
  let shown = $state(0);
</script>

<div class="rounded-lg border border-line bg-wash min-inline-0">
  <fieldset class="flex flex-wrap gap-x-6 border-be border-line px-5">
    <legend class="sr-only">{label}</legend>
    {#each sources as { name }, index (name)}
      <label
        class="cursor-pointer py-3 text-[0.9375rem] text-muted transition-colors hover:text-ink has-checked:text-ink"
      >
        <input
          type="radio"
          name="{id}-source"
          value={index}
          bind:group={shown}
          class="peer sr-only"
        />
        <span
          class="peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-web"
          >{name}</span
        >
      </label>
    {/each}
  </fieldset>
  <div class="grid">
    {#each sources as { name, html }, index (name)}
      <!-- eslint-disable svelte/no-at-html-tags -->
      <div
        class={[
          "col-start-1 row-start-1 overflow-x-auto px-5 py-4 font-mono text-[0.8125rem]/[1.7] text-text",
          { invisible: index !== shown },
        ]}
      >
        {@html html}
      </div>
      <!-- eslint-enable svelte/no-at-html-tags -->
    {/each}
  </div>
</div>
