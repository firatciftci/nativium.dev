<script lang="ts">
  import type { Snippet } from "svelte";
  import Contents from "#lib/components/contents.svelte";

  const { children }: { children: Snippet } = $props();
</script>

{@render children()}

<Contents />
