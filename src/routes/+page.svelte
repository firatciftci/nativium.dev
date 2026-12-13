<script lang="ts">
  import { resolve } from "$app/paths";
  import Newsletter from "#lib/components/newsletter.svelte";
  import Compare from "#lib/home/compare.svelte";
  import Engine from "#lib/home/engine.svelte";
  import Features from "#lib/home/features.svelte";
  import Flow from "#lib/home/flow.svelte";
  import Frameworks from "#lib/home/frameworks.svelte";
  import Inspector from "#lib/home/inspector.svelte";
  import Roots from "#lib/home/roots.svelte";
  import Save from "#lib/home/save.svelte";
  import Sources from "#lib/home/sources.svelte";
  import Stack from "#lib/home/stack.svelte";
  import Stage from "#lib/home/stage.svelte";
  import { strings } from "#lib/home/strings.js";
  import Table from "#lib/home/table.svelte";
  import Tools from "#lib/home/tools.svelte";
  import Twist from "#lib/home/twist.svelte";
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

<main id="main" class="landing isolate mx-auto px-5 max-inline-360 md:px-10">
  <section
    class="relative grid items-center gap-x-10 gap-y-12 pbs-10 pbe-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:grid-rows-[minmax(0,1fr)_auto] lg:gap-y-6 lg:pbs-0 lg:pbe-5 lg:min-block-[calc(100svh-4.5rem)]"
  >
    <Twist />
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
    <div class="lg:col-span-2">
      <Roots />
    </div>
  </section>

  <section aria-labelledby="engine" class="pbe-16 lg:pbe-24">
    <Flow />
    <Engine code={data.board} />
    <Stack />
  </section>

  <section aria-labelledby="app" class="py-16 lg:py-0">
    <Stage />
  </section>

  <section
    aria-labelledby="frameworks"
    class="border-bs border-line py-16 lg:py-24"
  >
    <Frameworks apps={data.apps} />
  </section>

  <section aria-labelledby="table" class="border-bs border-line py-16 lg:py-24">
    <h2 id="table" class="text-[clamp(1.75rem,3.4cqi,2.75rem)] display">
      {strings.table_title}
    </h2>
    <p class="mbs-4 text-lg/relaxed">{strings.table_text}</p>
    <div class="mbs-10">
      <Table />
    </div>
  </section>

  <section
    aria-labelledby="features"
    class="border-bs border-line py-16 lg:py-24"
  >
    <h2
      id="features"
      class="text-[clamp(1.75rem,3.4cqi,2.75rem)] display lg:max-inline-160"
    >
      {strings.features_title}
    </h2>
    <Features features={data.features} />
  </section>

  <section
    aria-labelledby="compare"
    class="grid grid-cols-[minmax(0,1fr)] items-center gap-x-10 gap-y-12 border-bs border-line py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:py-24"
  >
    <div>
      <h2 id="compare" class="text-[clamp(1.75rem,3.4cqi,2.75rem)] display">
        {strings.compare_title}
      </h2>
      <p class="mbs-4 text-lg/relaxed text-pretty max-inline-lg">
        {strings.compare_text}
      </p>
      <p class="mbs-6">
        <a
          href={resolve("/docs/[slug]", { slug: "css-properties" })}
          class="font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >{strings.compare_link}</a
        >
      </p>
    </div>
    <Compare />
  </section>

  <section aria-labelledby="tools" class="border-bs border-line py-16 lg:py-24">
    <Save />
    <Tools tools={data.tools} />
  </section>

  <section
    aria-labelledby="native"
    class="grid grid-cols-[minmax(0,1fr)] items-start gap-x-10 gap-y-8 border-bs border-line py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:py-24"
  >
    <div>
      <h2 id="native" class="text-[clamp(1.75rem,3.4cqi,2.75rem)] display">
        {strings.native_title}
      </h2>
      <p class="mbs-4 text-lg/relaxed text-pretty max-inline-120">
        {strings.native_text}
      </p>
    </div>
    <Sources label={strings.native_title} sources={data.modules} />
  </section>

  <section
    id="updates"
    aria-labelledby="updates-title"
    class="grid items-center gap-x-10 gap-y-8 border-bs border-line py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:py-24"
  >
    <h2 id="updates-title" class="text-[clamp(1.75rem,3.4cqi,2.75rem)] display">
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
