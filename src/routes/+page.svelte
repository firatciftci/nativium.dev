<script lang="ts">
  import { resolve } from "$app/paths";
  import type { Shot } from "#lib/silk/scene.js";
  import Newsletter from "#lib/components/newsletter.svelte";
  import Day from "#lib/home/day.svelte";
  import { features } from "#lib/home/features.js";
  import Source from "#lib/home/source.svelte";
  import { strings } from "#lib/home/strings.js";
  import Silk from "#lib/silk/silk.svelte";
  import type { PageData } from "./$types";

  const { data }: { data: PageData } = $props();

  const TITLE = "Nativium • The mobile web platform, implemented natively";
  const SITE = "https://nativium.dev";
  const HERO = {
    eye: [-2.05, -1.15, 5],
    target: [-1.85, -0.75, 0],
    spin: -0.55,
    fade: 1,
  } satisfies Shot;
  const WEAVE = {
    eye: [0.1, -0.6, 1],
    target: [0, 0, 0],
    spin: -0.3,
    fade: 0.3,
  } satisfies Shot;
  const REST = { ...WEAVE, eye: [0.1, -0.4, 1.6], fade: 0 } satisfies Shot;
  const CLOSE = {
    eye: [-2, 0.3, 5.4],
    target: [-2, 0.2, 0],
    spin: 0.5,
    fade: 1,
  } satisfies Shot;

  let hero: HTMLElement;
  let weave: HTMLElement;
  let day: HTMLElement;
  let platform: HTMLElement;
  let frameworks: HTMLElement;
  let close: HTMLElement;
</script>

<svelte:head>
  <title>{TITLE}</title>
  <meta name="description" content={strings.meta_description} />
  <link rel="canonical" href="{SITE}/" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Nativium" />
  <meta property="og:url" content="{SITE}/" />
  <meta property="og:title" content={TITLE} />
  <meta property="og:description" content={strings.meta_description} />
  <meta property="og:image" content="{SITE}/og-image.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content={strings.og_alt} />
  <meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<main id="main" class="landing relative isolate -mbs-18">
  <Silk
    marks={() => [
      {
        element: hero,
        wide: HERO,
        tall: { ...HERO, eye: [-0.5, -2.5, 6.8], target: [-0.4, -2.1, 0] },
      },
      { element: weave, wide: WEAVE, tall: WEAVE },
      { element: day, wide: REST, tall: REST },
      { element: platform, wide: REST, tall: REST },
      { element: frameworks, wide: REST, tall: REST },
      {
        element: close,
        wide: CLOSE,
        tall: { ...CLOSE, eye: [-0.5, -2.1, 7], target: [-0.5, -1.9, 0] },
      },
    ]}
  />
  <div
    aria-hidden="true"
    class="pointer-events-none absolute inset-x-0 inset-bs-0 -z-10 bg-linear-to-b from-page to-transparent block-32"
  ></div>

  <section
    bind:this={hero}
    class="mx-auto flex flex-col justify-end px-5 pbe-[max(3rem,7svh)] max-inline-384 min-block-svh md:px-10"
  >
    <h1 class="display text-[clamp(2.75rem,6.6vw,6.75rem)] max-inline-[11.5em]">
      The mobile web platform, implemented natively.
    </h1>
    <a
      href={resolve("/docs")}
      class="mbs-8 grid place-items-center self-start rounded-lg bg-ink px-6 font-semibold text-page no-underline transition-colors duration-150 block-12 hover:bg-white md:mbs-10"
      >{strings.start}</a
    >
  </section>

  <section
    bind:this={weave}
    class="mx-auto grid place-items-center px-5 block-[130svh] max-inline-384 md:px-10"
  >
    <h2
      class="text-center display text-[clamp(2.5rem,6vw,6rem)] max-inline-[13em]"
    >
      {strings.drawn_title}
    </h2>
  </section>

  <div bind:this={day}>
    <Day demo={data.demo} captures={data.captures} />
  </div>

  <section
    aria-labelledby="source"
    class="mx-auto px-5 py-20 max-inline-384 md:px-10 lg:py-32"
  >
    <h2 id="source" class="display text-[clamp(2rem,4vw,3.75rem)]">
      {strings.source_title}
    </h2>
    <div class="mbs-8 lg:mbs-12">
      <Source sources={data.sources} />
    </div>
  </section>

  <section
    bind:this={platform}
    aria-labelledby="platform"
    class="mx-auto px-5 py-20 max-inline-384 md:px-10 lg:py-32"
  >
    <h2 id="platform" class="display text-[clamp(2rem,4vw,3.75rem)]">
      {strings.features_title}
    </h2>
    <ul
      class="mbs-8 flex flex-wrap gap-x-[0.9em] gap-y-[0.15em] text-[clamp(1.375rem,2.9vw,2.75rem)] lg:mbs-12"
    >
      {#each features as [name, slug] (name)}
        <li>
          <a
            href={resolve("/docs/[slug]", { slug })}
            class="display text-muted no-underline transition-colors duration-200 hover:text-ink"
            >{name}</a
          >
        </li>
      {/each}
    </ul>
    <p
      bind:this={frameworks}
      class="mbs-20 border-bs border-line pbs-10 display text-[clamp(2rem,4vw,3.75rem)] lg:mbs-32"
    >
      {strings.frameworks_title}
    </p>
  </section>

  <section
    bind:this={close}
    id="updates"
    aria-labelledby="updates-title"
    class="mx-auto flex flex-col justify-center px-5 py-24 max-inline-384 min-block-svh md:px-10 max-lg:justify-end"
  >
    <div class="max-inline-120">
      <h2
        id="updates-title"
        class="display text-[clamp(2.25rem,4.4vw,4.25rem)]"
      >
        {strings.updates_title}
      </h2>
      <p class="mbs-5 text-lg">{strings.status}</p>
      <Newsletter />
    </div>
  </section>
  <footer
    class="mx-auto flex items-center justify-between gap-x-10 px-5 pbe-[calc(2rem+env(safe-area-inset-bottom))] text-[0.9375rem] max-inline-384 md:px-10"
  >
    <a
      href="https://github.com/firatciftci/nativium"
      class="no-underline hover:text-ink">GitHub</a
    >
    <a
      href="https://www.firatciftci.com"
      class="inline-flex items-center gap-2.5 no-underline hover:text-ink"
      ><span aria-hidden="true" class="bg-current block-6 inline-5.5 shahmaran"
      ></span>{strings.footer_author}</a
    >
  </footer>
</main>
