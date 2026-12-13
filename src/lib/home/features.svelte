<script lang="ts">
  import type { Attachment } from "svelte/attachments";
  import { onMount } from "svelte";
  import { prefersReducedMotion } from "svelte/motion";
  import Phone from "#lib/devices/phone.svelte";
  import Reader from "./reader.svelte";
  import { strings } from "./strings.ts";

  const {
    features,
  }: {
    features: Array<{
      clip: string;
      title: string;
      text: string;
      name: string;
      html: string;
      ios: string;
      android: string;
    }>;
  } = $props();

  const PLATFORMS = [
    { name: "ios", kind: "iphone", label: strings.platform_ios },
    { name: "android", kind: "android", label: strings.platform_android },
  ] as const;

  const clips = import.meta.glob<string>("./clips/*/*.mp4", {
    query: "?url",
    import: "default",
    eager: true,
  });
  const stills = import.meta.glob<string>("./clips/stills/*.webp", {
    query: "?url",
    import: "default",
    eager: true,
  });

  let section = $state<HTMLElement>();
  const passed = $state<Array<boolean>>([]);
  const shown = $derived(Math.max(0, passed.lastIndexOf(true)));
  let isNear = $state(false);
  let isVisible = $state(false);

  const watch =
    (index: number): Attachment<HTMLElement> =>
    (element) => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          passed[index] = entry?.isIntersecting === true;
        },
        { rootMargin: "9999% 0% -36% 0%" },
      );
      observer.observe(element);
      return () => observer.disconnect();
    };

  const play =
    (index: number): Attachment<HTMLVideoElement> =>
    (video) => {
      if (shown !== index || !isVisible || prefersReducedMotion.current) {
        video.pause();
        return;
      }
      video.currentTime = 0;
      void video.play().catch(() => undefined);
    };

  onMount(() => {
    if (section == null) return;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting === true) isNear = true;
      },
      { rootMargin: "60%" },
    );
    const visible = new IntersectionObserver(([entry]) => {
      isVisible = entry?.isIntersecting === true;
    });
    near.observe(section);
    visible.observe(section);
    return () => {
      near.disconnect();
      visible.disconnect();
    };
  });
</script>

<div class="features" bind:this={section}>
  <div class="phones">
    {#each PLATFORMS as platform (platform.name)}
      <figure class="phone">
        <Phone kind={platform.kind}>
          {#each features as feature, index (feature.clip)}
            <div class={["layer", { shown: index === shown }]}>
              {#if feature.clip === "reader"}
                <Reader
                  platform={platform.name}
                  still={stills[`./clips/stills/${platform.name}.webp`] ?? ""}
                  isPlaying={index === shown && isVisible}
                />
              {:else}
                <video
                  {@attach play(index)}
                  src={isNear
                    ? clips[`./clips/${platform.name}/${feature.clip}.mp4`]
                    : undefined}
                  poster={stills[
                    `./clips/stills/${platform.name}-${feature.clip}.webp`
                  ]}
                  aria-label="{feature.title}, {platform.label}"
                  muted
                  loop
                  playsinline
                  disablepictureinpicture
                  preload="auto"
                  class="absolute inset-0 object-cover object-top block-full inline-full"
                ></video>
              {/if}
            </div>
          {/each}
        </Phone>
        <figcaption>
          {platform.label}
          <code class="text-native">{features[shown]?.[platform.name]}</code>
        </figcaption>
      </figure>
    {/each}
  </div>
  <ol class="steps">
    {#each features as feature, index (feature.clip)}
      <li {@attach watch(index)} class={["step", { shown: index === shown }]}>
        <h3 class="text-[clamp(1.5rem,2.5cqi,2.125rem)] display">
          {feature.title}
        </h3>
        <p class="mbs-4 text-lg/relaxed text-pretty max-inline-lg">
          {feature.text}
        </p>
        <div class="code">
          <p class="border-be border-line px-4 py-2.5 text-muted">
            {feature.name}
          </p>
          <!-- eslint-disable-next-line svelte/no-at-html-tags -->
          <div class="overflow-x-auto px-4 py-3.5">{@html feature.html}</div>
        </div>
      </li>
    {/each}
  </ol>
</div>

<style>
  .features {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 0 clamp(3rem, 6cqi, 6rem);
  }

  .phones {
    --high: min(40rem, 100svh - 13rem);

    grid-area: 1 / 2;
    position: sticky;
    inset-block-start: calc((100svh - var(--high)) / 2);
    display: grid;
    grid-template-columns: repeat(2, calc(var(--high) * 0.4795));
    gap: 1.75rem;
    align-self: start;
  }

  .steps {
    grid-area: 1 / 1;
  }

  .layer {
    position: absolute;
    inset: 0;
    opacity: 0;
    transition: opacity 320ms;
  }

  .layer.shown {
    z-index: 1;
    opacity: 1;
  }

  figcaption {
    display: grid;
    justify-items: center;
    margin-block-start: 1rem;
    color: var(--color-muted);
    font-size: 0.9375rem;
  }

  figcaption code {
    font-family: var(--font-mono);
    font-size: 0.8125rem;
  }

  .step {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-content: center;
    min-block-size: 72svh;
    opacity: 0.32;
    transition: opacity 320ms;
  }

  .step.shown,
  .step:focus-within {
    opacity: 1;
  }

  .code {
    margin-block-start: 1.5rem;
    border: 1px solid var(--color-line);
    border-radius: 0.5rem;
    background: var(--color-wash);
    color: var(--color-text);
    font-family: var(--font-mono);
    font-size: 0.8125rem;
    line-height: 1.7;
  }

  @media (scripting: none) {
    .step {
      opacity: 1;
    }

    video::-webkit-media-controls {
      display: none;
    }
  }

  @container (width < 64rem) {
    .features {
      grid-template-columns: minmax(0, 1fr);
      gap: 1rem;
    }

    .phones {
      --high: 40svh;

      grid-area: auto;
      z-index: 2;
      inset-block-start: 0;
      justify-content: center;
      margin-inline: -1.25rem;
      padding-block: 1.25rem 1.5rem;
      background: linear-gradient(
        var(--color-page) calc(100% - 1rem),
        transparent
      );
    }

    .steps {
      grid-area: auto;
    }

    .step {
      align-content: start;
      min-block-size: 46svh;
      padding-block-end: 3rem;
    }

    .step:last-child {
      min-block-size: 0;
    }

    figcaption {
      margin-block-start: 0.5rem;
      white-space: nowrap;
    }

    figcaption code {
      font-size: 0.6875rem;
    }
  }
</style>
