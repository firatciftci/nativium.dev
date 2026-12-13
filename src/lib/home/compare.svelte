<script lang="ts">
  import Phone from "#lib/devices/phone.svelte";
  import chrome from "./clips/stills/chrome.webp";
  import ios from "./clips/stills/ios.webp";
  import { strings } from "./strings.ts";

  let at = $state(50);
</script>

<div class="compare" style:--at="{at}%">
  <p class="text-end">{strings.compare_chrome}</p>
  <div class="relative inline-[min(22rem,54cqi)]">
    <Phone kind="iphone">
      <img
        src={ios}
        alt={strings.shot_ios}
        loading="lazy"
        class="absolute inset-0 block-full inline-full"
      />
      <img
        src={chrome}
        alt={strings.shot_chrome}
        loading="lazy"
        class="over absolute inset-0 block-full inline-full"
      />
      <div aria-hidden="true" class="line">
        <svg viewBox="0 0 24 24">
          <path d="m9 6-5 6 5 6M15 6l5 6-5 6" />
        </svg>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        step="any"
        bind:value={at}
        aria-label={strings.compare_label}
        class="absolute inset-0 z-2 m-0 cursor-ew-resize touch-pan-y opacity-0 block-full inline-full"
      />
    </Phone>
  </div>
  <p>{strings.compare_phone}</p>
</div>

<style>
  .compare {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    gap: clamp(0.75rem, 2.4cqi, 1.5rem);
    align-items: center;
    color: var(--color-muted);
    font-size: 0.9375rem;
  }

  .over {
    clip-path: inset(0 calc(100% - var(--at)) 0 0);
  }

  .line {
    position: absolute;
    inset-block: 0;
    inset-inline-start: var(--at);
    z-index: 1;
    inline-size: 2px;
    margin-inline-start: -1px;
    background: #fff;
  }

  .line svg {
    position: absolute;
    inset-block-start: 50%;
    inset-inline-start: 50%;
    inline-size: 2.5rem;
    translate: -50% -50%;
    border-radius: 50%;
    padding: 0.5rem;
    background: #fff;
    fill: none;
    stroke: #0e1a17;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .compare:has(:focus-visible) .line svg {
    outline: 2px solid var(--color-web);
    outline-offset: 3px;
  }
</style>
