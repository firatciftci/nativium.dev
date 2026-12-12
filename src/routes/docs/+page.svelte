<script lang="ts">
  import { resolve } from "$app/paths";
  import { sections } from "#docs/pages";
  import { strings } from "#docs/strings";
  import Weave from "#lib/docs/weave.svelte";
</script>

<svelte:head>
  <title>Nativium docs</title>
  <link rel="canonical" href="https://nativium.dev/docs" />
</svelte:head>

<main
  id="main"
  class="mx-auto px-5 pbs-10 pbe-24 max-inline-384 md:px-10 md:pbs-16"
>
  <h1 class="page-title display text-[clamp(3.5rem,9vw,8rem)]">
    {strings.docs_title}
  </h1>
  <p class="mbs-5 text-muted">{strings.status}</p>

  <div class="bolt mbs-14 md:mbs-20">
    {#each sections as section (section.title)}
      <section
        aria-labelledby="chapter-{section.weave}"
        class="grid grid-cols-[minmax(5rem,22%)_minmax(0,1fr)] gap-x-[clamp(1.25rem,4vw,4rem)]"
      >
        <Weave
          index={section.weave}
          size={18}
          class="block-[calc(100%+1px)] inline-full"
        />
        <div
          class="grid gap-x-12 gap-y-5 border-bs border-line pbs-5 pbe-14 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:pbe-20"
        >
          <h2
            id="chapter-{section.weave}"
            class="display text-[clamp(2rem,4vw,3.5rem)]"
          >
            {section.title}
          </h2>
          <ul class="gap-x-10 md:columns-2 lg:pbs-2">
            {#each section.pages as { slug, title } (slug)}
              <li class="break-inside-avoid">
                <a
                  href={resolve("/docs/[slug]", { slug })}
                  class="block py-1.5 text-text no-underline transition-colors hover:text-web"
                  ><span data-title>{title}</span></a
                >
              </li>
            {/each}
          </ul>
        </div>
      </section>
    {/each}
  </div>
</main>

<style>
  .page-title {
    inline-size: fit-content;
    view-transition-name: page-title;
  }

  @media (prefers-reduced-motion: no-preference) {
    .bolt :global(svg) {
      animation: unroll 1.4s var(--ease-settle) both;
    }

    @keyframes unroll {
      from {
        clip-path: inset(0 0 100% 0);
      }
    }
  }
</style>
