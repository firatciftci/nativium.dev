<script lang="ts">
  import { strings } from "./strings.ts";

  const { configs }: { configs: Array<{ name: string; html: string }> } =
    $props();

  const id = $props.id();
  let shown = $state(0);
</script>

<div class="border border-line">
  <fieldset class="flex flex-wrap gap-x-6 border-be border-line px-5">
    <legend class="sr-only">{strings.framework}</legend>
    {#each configs as { name }, index (name)}
      <label
        class="cursor-pointer py-3 text-[0.9375rem] text-muted transition-colors hover:text-ink has-checked:text-ink"
      >
        <input
          type="radio"
          name="{id}-framework"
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
    {#each configs as { name, html }, index (name)}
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
