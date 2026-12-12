<script lang="ts">
  import type { PageData } from "./$types";

  const { data }: { data: PageData } = $props();
</script>

<svelte:head>
  <title>{data.title} | Nativium docs</title>
  <link rel="canonical" href="https://nativium.dev/docs/{data.slug}" />
</svelte:head>

{#key data.slug}
  <data.component
    slug={data.slug}
    chapter={data.chapter}
    path={data.path}
    previous={data.previous}
    next={data.next}
  />
{/key}
