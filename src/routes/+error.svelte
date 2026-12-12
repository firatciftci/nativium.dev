<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import { strings } from "#docs/strings";
  import Weave from "#lib/docs/weave.svelte";

  const message = $derived(
    page.status === 404 ? strings.not_found : strings.server_error,
  );
</script>

<svelte:head>
  <title>{message}</title>
</svelte:head>

<main
  id="main"
  class="mx-auto grid gap-x-[clamp(2.5rem,6vw,7rem)] px-5 max-inline-384 min-block-[calc(100svh-4.5rem)] md:grid-cols-[22%_minmax(0,1fr)] md:px-10"
>
  <Weave
    index={0}
    size={22}
    class="inline-full md:block-full max-md:block-40"
  />
  <div class="flex flex-col justify-end py-10 md:py-16">
    <p class="text-muted tabular-nums">{page.status}</p>
    <h1
      class="mbs-3 display text-[clamp(2.75rem,7vw,6.5rem)] max-inline-[10em]"
    >
      {message}
    </h1>
    <p class="mbs-8 flex flex-wrap gap-x-8 gap-y-3 text-lg">
      <a
        href={resolve("/")}
        class="text-web underline decoration-1 underline-offset-4"
        >{strings.go_home}</a
      >
      <a
        href={resolve("/docs")}
        class="text-web underline decoration-1 underline-offset-4"
        >{strings.browse_docs}</a
      >
    </p>
  </div>
</main>
