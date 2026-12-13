<script lang="ts">
  import { resolve } from "$app/paths";
  import { frameworks, metaframeworks } from "./frameworks.ts";
  import Logo from "./logo.svelte";
  import { logos } from "./logos.ts";
  import { strings } from "./strings.ts";

  type Source = { name: string; html: string };
  const {
    apps,
  }: { apps: Array<{ id: string; component: Source; config: Source }> } =
    $props();

  const id = $props.id();
  const GROUPS = [
    { label: strings.framework_list, items: frameworks, columns: 4 },
    { label: strings.metaframework_list, items: metaframeworks, columns: 3 },
  ];
  const all = new Map(
    [...frameworks, ...metaframeworks].map((item) => [String(item.id), item]),
  );

  let chosen = $state("react");
</script>

{#snippet code(kind: "component" | "config")}
  <div class="rounded-lg border border-line bg-wash min-inline-0">
    <div class="grid">
      {#each apps as app (app.id)}
        {const source = $derived(app[kind])}
        {const item = $derived(all.get(app.id))}
        <div
          class={[
            "col-start-1 row-start-1 transition-opacity duration-200 min-inline-0",
            { "max-xl:hidden xl:invisible xl:opacity-0": app.id !== chosen },
          ]}
        >
          <p
            class="flex justify-between gap-4 border-be border-line px-5 py-2.5 text-[0.8125rem] text-muted"
          >
            <span class="font-mono">{source.name}</span>
            {#if kind === "component" && item != null}
              <a
                href="{resolve('/docs/[slug]', { slug: item.slug })}{item.hash}"
                class="text-sm font-semibold whitespace-nowrap text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
                >{strings.framework_docs.replace("{name}", item.name)}</a
              >
            {/if}
          </p>
          <!-- eslint-disable svelte/no-at-html-tags -->
          <div
            class={[
              "overflow-x-auto px-5 py-4 font-mono text-[0.8125rem]/[1.65] text-text",
              { config: kind === "config" },
            ]}
          >
            {@html source.html}
          </div>
          <!-- eslint-enable svelte/no-at-html-tags -->
        </div>
      {/each}
    </div>
  </div>
{/snippet}

<div
  class="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-4 xl:grid-cols-2 xl:gap-y-10"
>
  <div>
    <h2 id="frameworks" class="text-[clamp(1.75rem,3.4cqi,2.75rem)] display">
      {strings.frameworks_title}
    </h2>
    <p class="mbs-4 text-lg/relaxed text-pretty max-inline-120">
      {strings.frameworks_text}
    </p>
    {#each GROUPS as { label, items, columns } (label)}
      <fieldset class="mbs-8">
        <legend class="text-[0.9375rem] text-muted">{label}</legend>
        <div
          class={[
            "mbs-3 grid grid-cols-2 gap-2",
            {
              "sm:grid-cols-4": columns === 4,
              "sm:grid-cols-3": columns === 3,
            },
          ]}
        >
          {#each items as item (item.id)}
            <label
              style:--brand={logos[item.logo].color}
              class="flex cursor-pointer items-center gap-3 rounded-md border border-line px-3 text-[0.9375rem] whitespace-nowrap text-text transition-colors block-12 hover:border-muted has-checked:border-(--brand) has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-web"
            >
              <input
                type="radio"
                name="{id}-framework"
                value={item.id}
                bind:group={chosen}
                class="peer sr-only"
              />
              <Logo
                name={item.logo}
                class="shrink-0 text-muted transition-colors block-5 peer-checked:text-(--brand)"
              />
              {item.name}
            </label>
          {/each}
        </div>
      </fieldset>
    {/each}
    <div class="mbs-8">{@render code("config")}</div>
  </div>
  {@render code("component")}
</div>

<style>
  .config :global(.l) {
    opacity: 0.55;
  }

  .config :global(.l.mark) {
    opacity: 1;
  }
</style>
