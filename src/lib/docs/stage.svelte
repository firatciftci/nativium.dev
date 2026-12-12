<script lang="ts">
  import Browser from "#lib/devices/browser.svelte";
  import Phone from "#lib/devices/phone.svelte";
  import { strings } from "./strings.ts";

  const {
    demo,
    devices,
  }: {
    demo: string;
    devices: Array<{ name: string; kind: "iphone" | "android"; url: string }>;
  } = $props();
</script>

<div
  role="region"
  aria-label={strings.example_label}
  data-pagefind-ignore
  class="stage"
>
  <figure class="site">
    <div class="window">
      <Browser address="localhost:5173">
        <iframe srcdoc={demo} title={strings.example_label} loading="lazy"
        ></iframe>
      </Browser>
    </div>
    <figcaption>{strings.web}</figcaption>
  </figure>
  {#each devices as device (device.name)}
    <figure class="device">
      <Phone kind={device.kind}>
        <img
          src={device.url}
          alt={strings.example_shot.replace("{platform}", device.name)}
          loading="lazy"
        />
      </Phone>
      <figcaption>{device.name}</figcaption>
    </figure>
  {/each}
</div>
