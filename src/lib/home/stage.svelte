<script lang="ts">
  import { onMount } from "svelte";
  import { on } from "svelte/events";
  import { prefersReducedMotion } from "svelte/motion";
  import Browser from "#lib/devices/browser.svelte";
  import Phone from "#lib/devices/phone.svelte";
  import { strings } from "./strings.ts";

  const OPENING = 1.5;
  const FLYING = 4;
  const TOUR = ["nv-351", "nv-204", "nv-88", "nv-62", "nv-140"];
  const PLATFORMS = [
    { name: "ios", kind: "iphone", label: strings.platform_ios },
    { name: "android", kind: "android", label: strings.platform_android },
  ] as const;

  const clips = import.meta.glob<string>("./clips/*/nv-*.mp4", {
    query: "?url",
    import: "default",
    eager: true,
  });
  const stills = import.meta.glob<string>("./clips/stills/*.webp", {
    query: "?url",
    import: "default",
    eager: true,
  });

  let stage = $state<HTMLElement>();
  let frame = $state<HTMLIFrameElement>();
  let source = $state<string>();
  let isRunning = $state(false);
  let isVisible = $state(false);

  const videos = $state<Array<HTMLVideoElement>>([]);
  const covers = $state<Array<HTMLCanvasElement>>([]);
  const wanted = new WeakMap<HTMLVideoElement, number>();
  let flight = "nv-351";
  let phase: "opening" | "flying" = "flying";
  let resumeAt = 0;

  function seek(video: HTMLVideoElement, time: number): void {
    wanted.set(video, time);
    if (!video.seeking) video.currentTime = time;
  }

  function settle(video: HTMLVideoElement): void {
    const time = wanted.get(video);
    if (
      time != null &&
      video.paused &&
      Math.abs(video.currentTime - time) > 0.01
    )
      video.currentTime = time;
  }

  function cover(index: number): void {
    const video = videos[index];
    const canvas = covers[index];
    if (video == null || canvas == null || video.readyState < 2) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    canvas.dataset.on = "";
  }

  function load(number: string): void {
    for (const [index, { name }] of PLATFORMS.entries()) {
      const video = videos[index];
      if (video == null) continue;
      cover(index);
      video.src = clips[`./clips/${name}/${number}.mp4`] ?? "";
    }
    flight = number;
  }

  function range(): HTMLInputElement | null | undefined {
    return frame?.contentDocument?.querySelector(".flight input");
  }

  function open(number: string): void {
    load(number);
    phase = "opening";
    for (const video of videos) {
      wanted.delete(video);
      video.playbackRate = 1;
      void video.play().catch(() => undefined);
    }
  }

  function follow(): void {
    const part = range()?.valueAsNumber ?? 0;
    phase = "flying";
    for (const video of videos) {
      video.pause();
      seek(video, OPENING + part * FLYING);
    }
  }

  function pick(number: string): void {
    const rows =
      frame?.contentDocument?.querySelectorAll<HTMLElement>("[data-number]");
    for (const row of rows ?? [])
      if (row.dataset.number?.toLowerCase().replace(" ", "-") === number)
        row.click();
  }

  function tick(now: number): void {
    const [lead, other] = videos;
    if (lead == null || other == null) return;
    if (phase === "opening") {
      for (const video of videos)
        if (video.currentTime >= OPENING) video.pause();
      if (
        videos.every((video) => video.paused && video.currentTime >= OPENING)
      ) {
        follow();
        resumeAt = now + 700;
      }
      return;
    }
    if (!isRunning || now < resumeAt) return;
    const input = range();
    if (input == null) return;
    if (lead.currentTime >= OPENING + FLYING - 0.04) {
      pick(TOUR[(TOUR.indexOf(flight) + 1) % TOUR.length] ?? "nv-351");
      return;
    }
    for (const video of videos) {
      if (!video.paused || video.seeking) continue;
      wanted.delete(video);
      video.playbackRate = 0.5;
      void video.play().catch(() => undefined);
    }
    if (Math.abs(other.currentTime - lead.currentTime) > 0.12 && !other.seeking)
      other.currentTime = lead.currentTime;
    input.value = String((lead.currentTime - OPENING) / FLYING);
    input.dispatchEvent(new Event("input"));
  }

  function connect(): void {
    const page = frame?.contentDocument;
    if (page == null) return;
    pick(flight);
    on(page, "click", ({ target, isTrusted }) => {
      const row = (target as Element).closest<HTMLElement>("[data-number]");
      const number = row?.dataset.number;
      if (number == null) return;
      if (isTrusted) isRunning = false;
      open(number.toLowerCase().replace(" ", "-"));
    });
    const input = range();
    if (input != null)
      on(input, "input", ({ isTrusted }) => {
        if (!isTrusted) return;
        isRunning = false;
        follow();
      });
    if (!prefersReducedMotion.current) isRunning = true;
    load(flight);
    follow();
  }

  function toggle(): void {
    isRunning = !isRunning;
    if (isRunning) return;
    for (const video of videos) video.pause();
  }

  $effect(() => {
    if (!isVisible) return;
    let request = requestAnimationFrame(function run(now) {
      tick(now);
      request = requestAnimationFrame(run);
    });
    return () => {
      cancelAnimationFrame(request);
      for (const video of videos) video.pause();
    };
  });

  onMount(() => {
    if (stage == null) return;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting !== true) return;
        near.disconnect();
        void import("./flights/flights.html?demo").then((demo) => {
          source = demo.default;
        });
      },
      { rootMargin: "100%" },
    );
    const shown = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting === true;
      },
      { threshold: 0.25 },
    );
    near.observe(stage);
    shown.observe(stage);
    return () => {
      near.disconnect();
      shown.disconnect();
    };
  });
</script>

<div class="track">
  <div class="pin">
    <h2
      id="app"
      class="text-center text-[clamp(1.75rem,3.4cqi,2.75rem)] display"
    >
      {strings.app_title}
    </h2>
    <div class="stage" bind:this={stage}>
      <div class="web">
        <Browser address="localhost:5173">
          <img
            src={stills["./clips/stills/web.webp"]}
            alt={strings.shot_web}
            loading="lazy"
            class="absolute inset-0 object-cover object-top block-full inline-full"
          />
          {#if source != null}
            <iframe
              bind:this={frame}
              srcdoc={source}
              title={strings.frame_title}
              onload={connect}
              class="app"
            ></iframe>
          {/if}
        </Browser>
      </div>
      {#each PLATFORMS as platform, index (platform.name)}
        <div class="device" data-platform={platform.name}>
          <Phone kind={platform.kind}>
            <video
              bind:this={videos[index]}
              poster={stills[`./clips/stills/${platform.name}.webp`]}
              aria-label={platform.label}
              muted
              playsinline
              disablepictureinpicture
              preload="auto"
              onseeked={({ currentTarget }) => {
                settle(currentTarget);
                delete covers[index]?.dataset.on;
              }}
              onplaying={() => delete covers[index]?.dataset.on}
              class="absolute inset-0 object-cover object-top block-full inline-full"
            ></video>
            <canvas bind:this={covers[index]} aria-hidden="true" class="cover"
            ></canvas>
          </Phone>
        </div>
      {/each}
      <p class="name web-name">{strings.platform_web}</p>
      {#each PLATFORMS as platform (platform.name)}
        <p class="name">{platform.label}</p>
      {/each}
    </div>
    <button type="button" onclick={toggle} class="toggle">
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        class="fill-current block-3.5"
      >
        {#if isRunning}
          <path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" />
        {:else}
          <path d="M4 1.5 14 8 4 14.5z" />
        {/if}
      </svg>
      {isRunning ? strings.pause : strings.play}
    </button>
  </div>
</div>

<style>
  @property --high {
    syntax: "<length>";
    inherits: true;
    initial-value: 0px;
  }

  @property --phone {
    syntax: "<length>";
    inherits: true;
    initial-value: 0px;
  }

  @property --wide {
    syntax: "<length>";
    inherits: true;
    initial-value: 0px;
  }

  @property --full {
    syntax: "<length>";
    inherits: true;
    initial-value: 0px;
  }

  .pin {
    container-type: inline-size;
    display: grid;
    justify-items: center;
    gap: 2.5rem;
  }

  .stage {
    --gap: 1.75rem;
    --high: min(100svh - 15rem, (100cqi - 2 * var(--gap)) / 2.45);
    --phone: calc(var(--high) * 0.4795);
    --wide: min(var(--high) * 1.56, 100cqi - 2 * (var(--phone) + var(--gap)));
    --full: 100cqi;
    --scale: tan(atan2(var(--wide), 1280px));
    --grow: min(
      tan(atan2(100svh - 12rem, var(--high))),
      tan(atan2(var(--full), var(--wide)))
    );

    display: grid;
    grid-template-columns: var(--wide) var(--phone) var(--phone);
    grid-template-rows: var(--high) auto;
    gap: 1.25rem var(--gap);
    justify-content: center;
  }

  .web,
  .device {
    block-size: var(--high);
  }

  .web {
    z-index: 1;
  }

  .app {
    position: absolute;
    inset-block-start: 0;
    inset-inline-start: 0;
    inline-size: 1280px;
    block-size: calc((var(--high) - 3rem) / var(--scale) + 1px);
    border: 0;
    transform: scale(var(--scale));
    transform-origin: 0 0;
  }

  .cover {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
    object-position: top;
    opacity: 0;
    transition: opacity 260ms;
  }

  .cover:global([data-on]) {
    opacity: 1;
    transition: none;
  }

  .name {
    text-align: center;
    color: var(--color-muted);
    font-size: 0.9375rem;
  }

  .toggle {
    display: inline-flex;
    gap: 0.625rem;
    align-items: center;
    block-size: 2.5rem;
    padding-inline: 1rem;
    border: 1px solid var(--color-line);
    border-radius: 0.375rem;
    color: var(--color-ink);
    font-size: 0.9375rem;
    transition: border-color 150ms;
  }

  .toggle:hover {
    border-color: var(--color-muted);
  }

  @media (scripting: none) {
    .toggle {
      display: none;
    }

    video::-webkit-media-controls {
      display: none;
    }
  }

  @container (width < 56rem) {
    .stage {
      --gap: 1rem;
      --phone: calc((min(100cqi, 34rem) - var(--gap)) / 2);
      --wide: min(100cqi, 34rem);
      --high: calc(var(--wide) / 1.45);

      grid-template-columns: var(--phone) var(--phone);
      grid-template-rows: auto auto auto auto;
      gap: 0.875rem var(--gap);
    }

    .web,
    .web-name {
      grid-column: 1 / -1;
    }

    .web {
      pointer-events: none;
    }

    .web-name {
      grid-row: 2;
      margin-block-end: 1rem;
    }

    .device {
      block-size: auto;
    }

    .app {
      block-size: calc((var(--high) - 2.75rem) / var(--scale) + 1px);
    }
  }

  @supports (animation-timeline: view()) {
    @media (prefers-reduced-motion: no-preference) and (min-width: 64rem) and (min-height: 40rem) {
      .track {
        block-size: 210svh;
        view-timeline: --stage block;
      }

      .pin {
        position: sticky;
        inset-block-start: 0;
        block-size: 100svh;
        align-content: center;
        gap: 1.75rem;
      }

      .web {
        transform-origin: 50% 0;
        animation: recede linear both;
      }

      .device {
        animation: arrive linear both;
      }

      .device[data-platform="android"] {
        --from: 130svh;
      }

      .name,
      .toggle {
        animation: show linear both;
      }

      .web,
      .device,
      .name,
      .toggle {
        animation-timeline: --stage;
        animation-range: contain 8% contain 62%;
        animation-timing-function: cubic-bezier(0.45, 0, 0.15, 1);
      }
    }
  }

  @keyframes recede {
    from {
      transform: translateX(calc(var(--phone) + var(--gap))) scale(var(--grow));
    }
  }

  @keyframes arrive {
    from {
      transform: translateY(var(--from, 100svh));
    }
  }

  @keyframes show {
    from,
    70% {
      opacity: 0;
    }
  }
</style>
