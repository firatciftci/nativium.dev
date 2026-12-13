<script lang="ts">
  import { resolve } from "$app/paths";
  import { sections } from "#docs/pages";
  import { strings } from "#docs/strings";
</script>

<svelte:head>
  <title>Nativium docs</title>
  <link rel="canonical" href="https://nativium.dev/docs" />
</svelte:head>

<main id="main" class="mx-auto px-5 pbs-10 pbe-24 max-inline-384 md:px-10">
  <h1 class="page-title text-[clamp(2.25rem,4.4cqi,3.5rem)] display">
    {strings.docs_title}
  </h1>
  <p class="mbs-4 text-muted">{strings.status}</p>
  <div class="mbs-12">
    {#each sections as section, index (section.title)}
      <section
        aria-labelledby="section-{index}"
        class="grid gap-x-12 gap-y-3 border-bs border-line py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]"
      >
        <h2 id="section-{index}" class="text-xl font-semibold text-ink">
          {section.title}
        </h2>
        <ul class="gap-x-12 sm:columns-2 lg:columns-3">
          {#each section.pages as { slug, title } (slug)}
            <li class="break-inside-avoid">
              <a
                href={resolve("/docs/[slug]", { slug })}
                class="block py-1 text-text no-underline transition-colors hover:text-web"
                ><span data-title>{title}</span></a
              >
            </li>
          {/each}
        </ul>
      </section>
    {/each}
  </div>
</main>

<style>
  .page-title {
    inline-size: fit-content;
    view-transition-name: page-title;
  }
</style>
