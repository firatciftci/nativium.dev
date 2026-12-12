<script lang="ts">
  import type { Snippet } from "svelte";
  import { untrack } from "svelte";
  import { example, pageState } from "./examples.ts";
  import Stage from "./stage.svelte";
  import { strings } from "./strings.ts";

  const {
    children,
    code,
    title,
    src,
  }: { children: Snippet; code: string; title?: string; src?: string } =
    $props();

  const page = pageState();
  const part = $derived(src == null ? null : example(page.path, src));
  const shown = $derived(part == null ? null : page.files[part.stem]);
  const isLead = untrack(() => {
    if (part == null || page.files[part.stem] != null) return false;
    page.files[part.stem] = part.extension;
    return true;
  });
  const order = $derived(
    part?.files.toSorted(
      (a, b) =>
        Number(b.kind === part.extension) - Number(a.kind === part.extension),
    ),
  );

  let isCopied = $state(false);

  async function copy(): Promise<void> {
    await navigator.clipboard.writeText(code);
    isCopied = true;
    setTimeout(() => {
      isCopied = false;
    }, 1500);
  }
</script>

{#if part != null && isLead}
  <Stage demo={part.demo} devices={part.devices} />
  <div class="code-tabs" data-pagefind-ignore>
    {#each order as file (file.kind)}
      <button
        type="button"
        aria-pressed={file.kind === shown}
        onclick={() => {
          page.files[part.stem] = file.kind;
        }}>{file.name}</button
      >
    {/each}
  </div>
{/if}
<div
  class={["code", { "code-part": part != null }]}
  hidden={part != null && part.extension !== shown}
  data-pagefind-ignore={part == null ? undefined : ""}
>
  {#if title != null}
    <div class="code-file">{title}</div>
  {/if}
  <button
    type="button"
    aria-label="{strings.copy} {title ?? ''}"
    data-pagefind-ignore
    class="code-copy"
    onclick={copy}
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {#if isCopied}
        <path d="m5 12.5 4.5 4.5L19 7.5" />
      {:else}
        <rect x="8.5" y="8.5" width="11" height="11" rx="2.5" />
        <path
          d="M15.5 8.5V7A2.5 2.5 0 0 0 13 4.5H7A2.5 2.5 0 0 0 4.5 7v6A2.5 2.5 0 0 0 7 15.5h1.5"
        />
      {/if}
    </svg>
  </button>
  <span role="status" class="sr-only">{isCopied ? strings.copied : ""}</span>
  {@render children()}
</div>
