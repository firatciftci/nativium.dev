<script lang="ts">
  import type { Snippet } from "svelte";

  const { kind, children }: { kind: "iphone" | "android"; children: Snippet } =
    $props();
</script>

<div class="phone" data-kind={kind}>
  <div class="buttons" aria-hidden="true">
    {#if kind === "iphone"}
      <i class="inset-s-0 inset-bs-[17.5%] block-[3.6%]"></i>
      <i class="inset-s-0 inset-bs-[24.5%] block-[6.6%]"></i>
      <i class="inset-s-0 inset-bs-[32.7%] block-[6.6%]"></i>
      <i class="inset-e-0 inset-bs-[27.5%] block-[10.5%]"></i>
    {:else}
      <i class="inset-e-0 inset-bs-[24%] block-[6.5%]"></i>
      <i class="inset-e-0 inset-bs-[35%] block-[12.5%]"></i>
    {/if}
  </div>
  <div class="band">
    <div class="glass">
      <div class="screen">
        {@render children()}
      </div>
      <span class="lens" aria-hidden="true"></span>
    </div>
  </div>
</div>

<style>
  .phone {
    --radius: 17.6cqi;
    --band: 1.1cqi;
    --bezel: 2.7cqi;

    position: relative;
    container-type: inline-size;
    aspect-ratio: 71.9 / 150;
  }

  .phone[data-kind="android"] {
    --radius: 13cqi;
    --band: 1cqi;
    --bezel: 3cqi;

    aspect-ratio: 72 / 150;
  }

  .band {
    position: absolute;
    inset: 0 0.7cqi;
    border-radius: var(--radius);
    padding: var(--band);
    background: linear-gradient(
      100deg,
      #6d7270 0%,
      #2c302f 2.5%,
      #4b504e 6%,
      #3a3e3d 50%,
      #4b504e 94%,
      #2c302f 97.5%,
      #7c817f 100%
    );
    box-shadow:
      inset 0 0 0.4cqi 0.1cqi rgb(255 255 255 / 0.28),
      0 0 0 0.2cqi #0d0f0f,
      0 12cqi 22cqi -8cqi rgb(0 0 0 / 0.7);
  }

  .phone[data-kind="android"] .band {
    background: linear-gradient(
      100deg,
      #a7adab 0%,
      #4a4f4d 3%,
      #222625 9%,
      #2b302e 50%,
      #222625 91%,
      #4a4f4d 97%,
      #a7adab 100%
    );
  }

  .glass {
    position: relative;
    block-size: 100%;
    border-radius: calc(var(--radius) - var(--band));
    padding: var(--bezel);
    background: #000;
    box-shadow:
      inset 0 0 0 0.25cqi #1c2020,
      inset 0 0 1.2cqi rgb(255 255 255 / 0.08);
  }

  .screen {
    position: relative;
    block-size: 100%;
    overflow: hidden;
    border-radius: calc(var(--radius) - var(--band) - var(--bezel));
    background: #04070f;
    isolation: isolate;
  }

  .lens {
    position: absolute;
    inset-inline-start: 50%;
    inset-block-start: calc(var(--bezel) + 3.1cqi);
    inline-size: 28.6cqi;
    block-size: 8.4cqi;
    translate: -50% 0;
    border-radius: 99cqi;
    background: #000;
  }

  .lens::after {
    content: "";
    position: absolute;
    inset-block: 26%;
    inset-inline-end: 9%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: radial-gradient(
      circle at 40% 35%,
      #2a3550,
      #0a0d16 55%,
      #05060a 70%
    );
  }

  .phone[data-kind="android"] .lens {
    inset-block-start: calc(var(--bezel) + 2.6cqi);
    inline-size: 5.4cqi;
    block-size: 5.4cqi;
  }

  .phone[data-kind="android"] .lens::after {
    inset: 22%;
  }

  .buttons i {
    position: absolute;
    inline-size: 1.6cqi;
    border-radius: 0.6cqi;
    background: linear-gradient(90deg, #555a58, #2a2e2d);
  }
</style>
