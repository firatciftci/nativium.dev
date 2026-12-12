<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import { sections } from "#docs/pages";
  import { strings } from "#docs/strings";
  import Lockup from "#lib/components/lockup.svelte";
  import ThemeToggle from "#lib/components/theme-toggle.svelte";
  import { contents } from "#lib/contents.svelte.js";
  import Weave from "#lib/docs/weave.svelte";

  const isDocs = $derived(page.url.pathname.startsWith("/docs"));
</script>

<header
  class={[
    "z-20 flex items-center justify-between gap-6 px-5 block-18 md:px-10",
    {
      "sticky inset-bs-0 bg-page after:pointer-events-none after:absolute after:inset-x-0 after:inset-bs-full after:bg-linear-to-b after:from-page after:to-transparent after:block-6":
        isDocs,
      relative: !isDocs,
    },
  ]}
>
  <a
    href={resolve("/")}
    aria-label="Nativium"
    class="-ms-1 shrink-0 rounded-md p-1 text-ink"
  >
    <Lockup class="block-8 inline-auto" />
  </a>
  {#if isDocs}
    <nav
      aria-label={strings.docs_title}
      class="flex flex-1 justify-center gap-[clamp(0.75rem,2vw,2rem)] self-stretch text-[0.9375rem] max-lg:hidden"
    >
      {#each sections as section (section.title)}
        {const isCurrent = $derived(
          section.pages.some(({ slug }) => slug === page.params.slug),
        )}
        <a
          href={resolve("/docs/[slug]", { slug: section.pages[0]?.slug ?? "" })}
          aria-current={isCurrent ? "true" : undefined}
          class="relative grid place-items-center font-medium text-muted no-underline transition-colors hover:text-ink aria-current:text-ink"
        >
          {section.title}
          {#if isCurrent}
            <Weave
              index={section.weave}
              size={4}
              class="selvage absolute inset-s-0 inset-be-0 block-2 inline-full"
            />
          {/if}
        </a>
      {/each}
    </nav>
  {/if}
  <nav aria-label="Primary" class="flex items-center gap-1">
    {#if isDocs}
      <button
        type="button"
        aria-label={strings.open_contents}
        class="grid place-items-center rounded-md text-muted transition-colors block-11 inline-11 hover:text-ink"
        onclick={() => {
          contents.isOpen = true;
        }}
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          class="fill-none stroke-current stroke-[1.8] [stroke-linecap:round] block-5.5 inline-5.5"
        >
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4.5 4.5" />
        </svg>
      </button>
      <ThemeToggle />
    {:else}
      <a
        href={resolve("/docs")}
        class="grid place-items-center rounded-md px-3 font-medium text-ink no-underline block-11 hover:text-web"
        >Docs</a
      >
      <a
        href="https://github.com/firatciftci/nativium"
        class="grid place-items-center rounded-md px-3 font-medium text-ink no-underline block-11 hover:text-web"
        >GitHub</a
      >
    {/if}
  </nav>
</header>

<style>
  header :global(.selvage) {
    view-transition-name: selvage;
  }
</style>
