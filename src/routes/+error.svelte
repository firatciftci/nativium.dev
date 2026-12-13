<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import { strings } from "#docs/strings";

  const message = $derived(
    page.status === 404 ? strings.not_found : strings.server_error,
  );
</script>

<svelte:head>
  <title>{message}</title>
</svelte:head>

<main
  id="main"
  class="mx-auto flex flex-col justify-center px-5 pbe-24 max-inline-384 min-block-[calc(100svh-4.5rem)] md:px-10"
>
  <p class="text-muted tabular-nums">{page.status}</p>
  <h1 class="mbs-3 text-[clamp(2.25rem,4.4cqi,3.5rem)] display">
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
</main>
