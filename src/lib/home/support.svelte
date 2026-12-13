<script lang="ts">
  import { strings } from "./strings.ts";

  const {
    kinds,
  }: {
    kinds: Array<{
      name: string;
      items: Array<[name: string, works: boolean]>;
    }>;
  } = $props();

  const id = $props.id();
  let shown = $state(0);
</script>

<fieldset class="flex flex-wrap gap-x-8 gap-y-3 font-sans">
  <legend class="sr-only">{strings.support_kind}</legend>
  {#each kinds as kind, index (kind.name)}
    {const works = $derived(kind.items.filter(([, works]) => works).length)}
    <label
      class="group cursor-pointer text-muted transition-colors hover:text-ink has-checked:text-ink"
    >
      <input
        type="radio"
        name="{id}-kind"
        value={index}
        bind:group={shown}
        class="peer sr-only"
      />
      <span
        class="block border-be-2 border-transparent pbe-2 text-lg font-medium peer-checked:border-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-web"
        >{kind.name}
        <span class="ms-2 font-mono text-[0.875rem] font-normal tabular-nums"
          >{strings.support_count
            .replace("{supported}", String(works))
            .replace("{total}", String(kind.items.length))}</span
        ></span
      >
    </label>
  {/each}
</fieldset>
{#each kinds as kind, index (kind.name)}
  <!-- eslint-disable svelte/no-noninteractive-tabindex -->
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <p
    role="region"
    aria-label={kind.name}
    tabindex="0"
    hidden={index !== shown}
    class="names mbs-8 scrollbar-thin [scrollbar-color:var(--line)_transparent] overflow-y-auto overscroll-auto font-mono text-[0.75rem]/[1.75] text-ink max-md:max-block-[70svh]"
  >
    {#each kind.items as [name, works] (name)}
      {#if works}<span>{name}</span>{:else}<s>{name}</s>{/if}{" "}
    {/each}
  </p>
  <!-- eslint-enable svelte/no-noninteractive-tabindex -->
{/each}

<style>
  .names :is(span, s) {
    display: inline-block;
    margin-inline-end: 1.1ch;
  }

  s {
    color: #5f6f68;
    text-decoration: none;
  }
</style>
