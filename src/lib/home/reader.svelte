<script lang="ts">
  import { prefersReducedMotion } from "svelte/motion";
  import readings from "./clips/reader.json";

  const {
    platform,
    still,
    isPlaying,
  }: { platform: "ios" | "android"; still: string; isPlaying: boolean } =
    $props();

  const stops = $derived(readings[platform]);
  let at = $state(0);
  const stop = $derived(stops[at]);

  $effect(() => {
    if (!isPlaying || prefersReducedMotion.current) return;
    at = 0;
    const timer = setInterval(() => {
      at = (at + 1) % stops.length;
    }, 1100);
    return () => clearInterval(timer);
  });
</script>

<img
  src={still}
  alt=""
  loading="lazy"
  class="absolute inset-0 object-cover object-top block-full inline-full"
/>
{#if stop != null}
  <div
    aria-hidden="true"
    class="ring"
    style:inset-inline-start="{stop.box[0]}%"
    style:inset-block-start="{stop.box[1]}%"
    style:inline-size="{stop.box[2]}%"
    style:block-size="{stop.box[3]}%"
  ></div>
  <p class="speech">{stop.speech}</p>
{/if}

<style>
  .ring {
    position: absolute;
    border: 0.7cqi solid #fff;
    border-radius: 1.6cqi;
    box-shadow:
      0 0 0 0.5cqi #000,
      inset 0 0 0 0.5cqi #000;
    transition:
      inset 220ms cubic-bezier(0.22, 1, 0.36, 1),
      inline-size 220ms cubic-bezier(0.22, 1, 0.36, 1),
      block-size 220ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .speech {
    position: absolute;
    inset-inline: 0;
    inset-block-end: 0;
    padding: 3.5cqi 5cqi 7cqi;
    background: rgb(0 0 0 / 0.88);
    color: #fff;
    font-size: 4.6cqi;
    line-height: 1.3;
    text-align: center;
  }
</style>
