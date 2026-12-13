<script lang="ts">
  import type { ClassValue } from "svelte/elements";
  import type { LogoName } from "./logos.ts";
  import { logos } from "./logos.ts";

  const { name, class: classes }: { name: LogoName; class?: ClassValue } =
    $props();

  const logo = $derived(logos[name]);
</script>

<svg
  viewBox="0 0 {logo.box} {logo.box}"
  aria-hidden="true"
  class={["fill-current", classes]}
>
  <path d={logo.path} />
</svg>
