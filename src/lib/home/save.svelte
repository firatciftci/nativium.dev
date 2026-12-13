<script lang="ts">
  import { resolve } from "$app/paths";
  import { onMount } from "svelte";
  import { prefersReducedMotion } from "svelte/motion";
  import Phone from "#lib/devices/phone.svelte";
  import { strings } from "./strings.ts";

  const PLATFORMS = [
    { name: "ios", kind: "iphone", label: strings.platform_ios },
    { name: "android", kind: "android", label: strings.platform_android },
  ] as const;
  const RESET = 7.05;
  const EDITS = [
    {
      at: 1.15,
      selector: ":root",
      property: "--copper",
      before: "#f08f5e",
      after: "#6fd3b4",
    },
    {
      at: 2.87,
      selector: ".route b",
      property: "font-size",
      before: "46px",
      after: "60px",
    },
    {
      at: 4.49,
      selector: ".chart",
      property: "height",
      before: "104px",
      after: "150px",
    },
  ];

  const clips = import.meta.glob<string>("./clips/*/save.mp4", {
    query: "?url",
    import: "default",
    eager: true,
  });
  const stills = import.meta.glob<string>("./clips/stills/*-save.webp", {
    query: "?url",
    import: "default",
    eager: true,
  });

  let section = $state<HTMLElement>();
  let isNear = $state(false);
  let isVisible = $state(false);
  let time = $state(5.5);
  const videos = $state<Array<HTMLVideoElement>>([]);

  $effect(() => {
    const [lead, other] = videos;
    if (
      !isVisible ||
      prefersReducedMotion.current ||
      lead == null ||
      other == null
    )
      return;
    for (const video of videos) void video.play().catch(() => undefined);
    let request = requestAnimationFrame(function run() {
      time = lead.currentTime;
      if (Math.abs(other.currentTime - time) > 0.1 && !other.seeking)
        other.currentTime = time;
      request = requestAnimationFrame(run);
    });
    return () => {
      cancelAnimationFrame(request);
      for (const video of videos) video.pause();
    };
  });

  onMount(() => {
    if (section == null) return;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting === true) isNear = true;
      },
      { rootMargin: "60%" },
    );
    const visible = new IntersectionObserver(([entry]) => {
      isVisible = isNear && entry?.isIntersecting === true;
    });
    near.observe(section);
    visible.observe(section);
    return () => {
      near.disconnect();
      visible.disconnect();
    };
  });
</script>

<div
  bind:this={section}
  class="grid grid-cols-[minmax(0,1fr)] items-center gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_auto]"
>
  <div>
    <h2 id="tools" class="text-[clamp(1.75rem,3.4cqi,2.75rem)] display">
      {strings.save_title}
    </h2>
    <p class="mbs-4 text-lg/relaxed text-pretty max-inline-120">
      {strings.save_text}
    </p>
    <div
      class="mbs-8 rounded-lg border border-line bg-wash font-mono text-[0.8125rem]/[1.7] max-inline-120"
    >
      <p class="border-be border-line px-5 py-2.5 text-muted">flights.css</p>
      <pre class="px-5 py-4"><code
          >{#each EDITS as { at, selector, property, before, after }, index (selector)}{const isEdited =
              $derived(time >= at && time < RESET)}{index === 0
              ? ""
              : "\n\n"}<span class="text-web">{selector}</span> {"{"}
  <span
              class={["edit", { on: isEdited }]}
              >{property}: <span class="text-native"
                >{isEdited ? after : before}</span
              >;</span
            >
{"}"}{/each}</code
        ></pre>
    </div>
    <p class="mbs-6">
      <a
        href={resolve("/docs/[slug]", { slug: "devices-and-simulators" })}
        class="font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
        >{strings.save_link}</a
      >
    </p>
  </div>
  <div class="phones">
    {#each PLATFORMS as platform, index (platform.name)}
      <figure>
        <Phone kind={platform.kind}>
          <video
            bind:this={videos[index]}
            src={isNear
              ? clips[`./clips/${platform.name}/save.mp4`]
              : undefined}
            poster={stills[`./clips/stills/${platform.name}-save.webp`]}
            aria-label="{strings.save_title}, {platform.label}"
            muted
            loop
            playsinline
            disablepictureinpicture
            preload="auto"
            class="absolute inset-0 object-cover object-top block-full inline-full"
          ></video>
        </Phone>
        <figcaption class="mbs-4 text-center text-[0.9375rem] text-muted">
          {platform.label}
        </figcaption>
      </figure>
    {/each}
  </div>
</div>

<style>
  .phones {
    --high: min(38rem, 100svh - 12rem, 92cqi);

    display: grid;
    grid-template-columns: repeat(2, calc(var(--high) * 0.4795));
    gap: 1.75rem;
    justify-content: center;
  }

  .edit {
    margin-inline: -0.5ch;
    padding: 0.15em 0.5ch;
    border-radius: 0.25rem;
    transition: background-color 600ms;
  }

  .edit.on {
    background-color: color-mix(in oklab, var(--native) 18%, transparent);
    transition-duration: 0ms;
  }

  @container (width < 64rem) {
    .phones {
      gap: 1rem;
    }
  }
</style>
