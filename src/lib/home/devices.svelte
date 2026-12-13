<script lang="ts">
  import Browser from "#lib/devices/browser.svelte";
  import Phone from "#lib/devices/phone.svelte";
  import android from "./app/issues.android.webp";
  import ios from "./app/issues.ios.webp";
  import { strings } from "./strings.ts";

  const { demo }: { demo: string } = $props();

  const PHONES = [
    {
      kind: "iphone",
      name: strings.platform_ios,
      alt: strings.shot_ios,
      src: ios,
    },
    {
      kind: "android",
      name: strings.platform_android,
      alt: strings.shot_android,
      src: android,
    },
  ] as const;
</script>

<div class="devices">
  <figure class="web">
    <div class="window">
      <Browser address="localhost:5173">
        <iframe
          srcdoc={demo}
          title={strings.frame_title}
          loading="lazy"
          class="absolute inset-0 border-0 block-full inline-full"
        ></iframe>
      </Browser>
    </div>
    <figcaption>{strings.platform_web}</figcaption>
  </figure>
  {#each PHONES as phone (phone.kind)}
    <figure class="device">
      <Phone kind={phone.kind}>
        <img
          src={phone.src}
          alt={phone.alt}
          loading="lazy"
          class="object-cover object-top block-full inline-full"
        />
      </Phone>
      <figcaption>{phone.name}</figcaption>
    </figure>
  {/each}
</div>

<style>
  .devices {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 17.5rem 17.5rem;
    gap: 2.5rem;
  }

  .window {
    block-size: calc(17.5rem * 150 / 71.9);
  }

  figcaption {
    margin-block-start: 1rem;
    text-align: center;
    color: var(--color-muted);
    font-size: 0.9375rem;
  }

  @container (width < 64rem) {
    .devices {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 2rem 1.25rem;
      max-inline-size: 40rem;
      margin-inline: auto;
    }

    .web {
      grid-column: 1 / -1;
    }

    .window {
      block-size: 30rem;
    }
  }
</style>
