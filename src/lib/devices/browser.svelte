<script lang="ts">
  import type { Snippet } from "svelte";

  const { address, children }: { address: string; children: Snippet } =
    $props();
</script>

<div class="@container block-full">
  <div
    class="flex flex-col overflow-hidden rounded-xl bg-[#1b1f1e] shadow-[0_0_0_1px_#000,inset_0_0_0_1px_rgb(255_255_255/0.13),0_40px_80px_-30px_rgb(0_0_0/0.8)] block-full"
  >
    <div
      aria-hidden="true"
      class="grid shrink-0 grid-cols-[1fr_minmax(0,22rem)_1fr] items-center gap-4 px-4 block-12 @max-md:grid-cols-1 @max-md:px-3 @max-md:block-11"
    >
      <div class="flex items-center gap-2 @max-md:hidden">
        <i class="rounded-full bg-[#ff5f57] block-3 inline-3"></i>
        <i class="rounded-full bg-[#febc2e] block-3 inline-3"></i>
        <i class="rounded-full bg-[#28c840] block-3 inline-3"></i>
        <svg
          viewBox="0 0 48 16"
          class="ms-4 fill-none stroke-[#8f9794] stroke-[1.6] [stroke-linecap:round] [stroke-linejoin:round] block-4"
        >
          <path d="M9 3 4 8l5 5" />
          <path d="m37 3 5 5-5 5" class="opacity-40" />
        </svg>
      </div>
      <div
        class="flex items-center justify-center gap-1.5 rounded-lg bg-[#0d100f] text-[0.8125rem] text-[#c9d0cd] block-7.5"
      >
        <svg viewBox="0 0 12 14" class="fill-[#8f9794] block-2.75">
          <path
            d="M3 6V4a3 3 0 0 1 6 0v2h.5A1.5 1.5 0 0 1 11 7.5v4A1.5 1.5 0 0 1 9.5 13h-7A1.5 1.5 0 0 1 1 11.5v-4A1.5 1.5 0 0 1 2.5 6Zm1.3 0h3.4V4a1.7 1.7 0 0 0-3.4 0Z"
          />
        </svg>
        {address}
      </div>
      <svg
        viewBox="0 0 48 16"
        class="justify-self-end fill-none stroke-[#8f9794] stroke-[1.5] [stroke-linecap:round] [stroke-linejoin:round] block-4 @max-md:hidden"
      >
        <path d="M8 10V2M5 4.5 8 1.5l3 3M5 7H3v7h10V7h-2" />
        <path d="M40 3v10M35 8h10" />
      </svg>
    </div>
    <div class="relative flex-1 bg-[#04070f] min-block-0">
      {@render children()}
    </div>
  </div>
</div>
