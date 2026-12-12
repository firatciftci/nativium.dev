<script lang="ts">
  import { onMount } from "svelte";
  import { prefersReducedMotion } from "svelte/motion";
  import type { Mark, SilkScene } from "./scene.ts";

  const { marks }: { marks: () => Array<Mark> } = $props();

  let canvas: HTMLCanvasElement;
  let phase = $state<"waiting" | "drawn" | "failed">("waiting");

  onMount(() => {
    let isGone = false;
    let scene: SilkScene | undefined;
    async function start(): Promise<void> {
      const module = await import("./scene.ts");
      if (isGone) return;
      scene = new module.SilkScene({
        canvas,
        marks: marks(),
        isStill: prefersReducedMotion.current,
      });
      phase = "drawn";
    }
    start().catch(() => {
      phase = "failed";
    });
    return () => {
      isGone = true;
      scene?.dispose();
    };
  });
</script>

<canvas
  bind:this={canvas}
  aria-hidden="true"
  class={[
    "pointer-events-none inset-0 -z-10 block-lvh inline-full",
    {
      fixed: !prefersReducedMotion.current,
      absolute: prefersReducedMotion.current,
      hidden: phase === "failed",
    },
  ]}
></canvas>
<noscript>
  <img
    src="/threads.webp"
    alt=""
    class="absolute inset-0 -z-10 mask-b-from-70% object-cover block-svh inline-full"
  />
</noscript>
{#if phase === "failed"}
  <img
    src="/threads.webp"
    alt=""
    class="absolute inset-0 -z-10 mask-b-from-70% object-cover block-svh inline-full"
  />
{/if}
