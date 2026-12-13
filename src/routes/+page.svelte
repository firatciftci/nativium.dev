<script lang="ts">
  import { resolve } from "$app/paths";
  import Newsletter from "#lib/components/newsletter.svelte";
  import Devices from "#lib/home/devices.svelte";
  import Frameworks from "#lib/home/frameworks.svelte";
  import Inspector from "#lib/home/inspector.svelte";
  import Source from "#lib/home/source.svelte";
  import { strings } from "#lib/home/strings.js";
  import Support from "#lib/home/support.svelte";
  import type { PageData } from "./$types";

  const { data }: { data: PageData } = $props();

  const TITLE = "Nativium • The mobile web platform, implemented natively";
  const SITE = "https://nativium.dev";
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

<main id="main" class="landing mx-auto px-5 max-inline-360 md:px-10">
  <section
    class="grid items-center gap-x-10 gap-y-12 pbs-10 pbe-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:pbs-0 lg:min-block-[calc(100svh-4.5rem)]"
  >
    <div>
      <h1 class="text-[clamp(2.5rem,4.1cqi,3.75rem)] display">
        The mobile web platform, implemented natively.
      </h1>
      <p class="mbs-6 text-lg/relaxed text-pretty max-inline-136">
        {strings.lead}
      </p>
      <div class="mbs-8 flex gap-3">
        <a
          href={resolve("/docs")}
          class="grid place-items-center rounded-md bg-ink px-5 font-semibold text-page no-underline transition-colors duration-150 block-11 hover:bg-white"
          >{strings.start}</a
        >
        <a
          href="https://github.com/firatciftci/nativium"
          class="grid place-items-center rounded-md border border-line px-5 font-semibold text-ink no-underline transition-colors duration-150 block-11 hover:border-muted"
          >GitHub</a
        >
      </div>
      <p class="mbs-6 text-[0.9375rem] text-muted">{strings.status}</p>
    </div>
    <Inspector />
  </section>

  <section aria-labelledby="app" class="border-bs border-line py-16 lg:py-24">
    <h2 id="app" class="text-[clamp(1.75rem,3cqi,2.5rem)] display">
      {strings.app_title}
    </h2>
    <div class="mbs-10">
      <Devices demo={data.demo} />
    </div>
    <div class="mbs-14">
      <Source label={strings.source_label} sources={data.sources} />
    </div>
  </section>

  <section
    aria-labelledby="support"
    class="border-bs border-line py-16 lg:py-24"
  >
    <h2 id="support" class="text-[clamp(1.75rem,3cqi,2.5rem)] display">
      {strings.support_title}
    </h2>
    <p class="mbs-4 mbe-10 text-lg/relaxed text-pretty max-inline-160">
      {strings.support_text}
    </p>
    <Support kinds={data.support} />
  </section>

  <section
    aria-labelledby="native"
    class="border-bs border-line py-16 lg:py-24"
  >
    <h2 id="native" class="text-[clamp(1.75rem,3cqi,2.5rem)] display">
      {strings.native_title}
    </h2>
    <p class="mbs-4 mbe-10 text-lg/relaxed text-pretty max-inline-160">
      {strings.native_text}
    </p>
    <Source label={strings.native_title} sources={data.modules} />
  </section>

  <section
    aria-labelledby="frameworks"
    class="grid gap-x-10 gap-y-8 border-bs border-line py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:py-24"
  >
    <div>
      <h2 id="frameworks" class="text-[clamp(1.75rem,3cqi,2.5rem)] display">
        {strings.frameworks_title}
      </h2>
      <p class="mbs-4 text-lg/relaxed text-pretty max-inline-120">
        {strings.frameworks_text}
      </p>
    </div>
    <Frameworks configs={data.configs} />
  </section>

  <section
    id="updates"
    aria-labelledby="updates-title"
    class="grid gap-x-10 gap-y-8 border-bs border-line py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:py-24"
  >
    <h2 id="updates-title" class="text-[clamp(1.75rem,3cqi,2.5rem)] display">
      {strings.updates_title}
    </h2>
    <Newsletter />
  </section>
  <footer
    class="flex items-center justify-between gap-x-10 border-bs border-line pbs-8 pbe-[calc(2rem+env(safe-area-inset-bottom))] text-[0.9375rem]"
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
