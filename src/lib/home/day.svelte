<script lang="ts">
  import { onMount } from "svelte";
  import { on } from "svelte/events";
  import { prefersReducedMotion } from "svelte/motion";
  import Browser from "#lib/devices/browser.svelte";
  import Phone from "#lib/devices/phone.svelte";
  import { strings } from "./strings.ts";

  type Capture = { video: string; poster: string };

  const {
    demo,
    captures,
  }: { demo: string; captures: { ios: Capture; android: Capture } } = $props();

  const FIRST = 5;
  const LAST = 23;
  const FRAMES = (LAST - FIRST) * 4;
  const RATE = 10;
  const NARROWEST = 560;

  let track: HTMLElement;
  let frame = $state<HTMLIFrameElement>();
  let width = $state(0);
  let height = $state(0);
  let hour = $state(6.5);
  const videos = $state<Array<HTMLVideoElement>>([]);
  const scale = $derived(Math.min(width / NARROWEST, 1) || 1);

  function seek(video: HTMLVideoElement): void {
    const index = Math.min(Math.max(Math.round((hour - FIRST) * 4), 0), FRAMES);
    const time = (index + 0.5) / RATE;
    if (video.seeking || video.readyState < 1) return;
    if (Math.abs(video.currentTime - time) > 0.01) video.currentTime = time;
  }

  function follow(): void {
    const body = frame?.contentDocument?.body;
    const shown = Number.parseFloat(
      body == null ? "" : getComputedStyle(body).getPropertyValue("--hour"),
    );
    if (!Number.isNaN(shown)) hour = shown;
    for (const video of videos) seek(video);
  }

  function set(next: number): void {
    const page = frame?.contentDocument;
    const slider = page?.querySelector("input");
    if (page == null || slider == null || slider.valueAsNumber === next) return;
    page.body.style.transition = "none";
    slider.valueAsNumber = next;
    slider.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function drag(event: PointerEvent & { currentTarget: HTMLElement }): void {
    if (event.type === "pointerdown")
      event.currentTarget.setPointerCapture(event.pointerId);
    else if (event.buttons === 0) return;
    const box = event.currentTarget.getBoundingClientRect();
    const part = ((event.clientX - box.left) / box.width - 0.08) / 0.84;
    const next = FIRST + Math.min(Math.max(part, 0), 1) * (LAST - FIRST);
    set(Math.round(next * 4) / 4);
  }

  onMount(() => {
    let request = 0;
    let scrolled = -1;
    let smooth = -1;
    function step(): void {
      const box = track.getBoundingClientRect();
      const part = Math.min(
        Math.max(-box.top / (box.height - innerHeight), 0),
        1,
      );
      if (scrolled < 0) smooth = part;
      if (part !== scrolled || Math.abs(part - smooth) > 0.002) {
        smooth += (part - smooth) * 0.16;
        if (!prefersReducedMotion.current)
          set(6.5 + Math.round(smooth * 62) / 4);
      }
      scrolled = part;
      follow();
      request = requestAnimationFrame(step);
    }
    const visits = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(request);
        if (entry?.isIntersecting === true) step();
      },
      { rootMargin: "50%" },
    );
    visits.observe(track);
    return () => {
      visits.disconnect();
      cancelAnimationFrame(request);
    };
  });
</script>

<section
  bind:this={track}
  aria-labelledby="demo"
  class="relative motion-safe:block-[300svh]"
>
  <div
    style:--hour={hour}
    class="stage sticky inset-bs-0 flex flex-col overflow-clip block-svh min-block-160"
  >
    <div
      class="mx-auto flex flex-1 flex-col px-5 py-6 inline-full max-inline-384 min-block-0 md:px-10 md:py-12"
    >
      <h2 id="demo" class="text-center display text-[clamp(2rem,4vw,3.75rem)]">
        {strings.demo_title}
      </h2>
      <div class="@container-size mbs-6 flex-1 min-block-0 md:mbs-10">
        <div class="devices">
          <figure>
            <div class="window">
              <Browser address="daylight.example">
                <div
                  bind:clientWidth={width}
                  bind:clientHeight={height}
                  class="absolute inset-0 overflow-hidden"
                >
                  <iframe
                    bind:this={frame}
                    srcdoc={demo}
                    title={strings.frame_title}
                    onload={() => {
                      const page = frame?.contentDocument;
                      if (page == null) return;
                      on(
                        page,
                        "pointerdown",
                        () => {
                          page.body.style.removeProperty("transition");
                        },
                        { capture: true },
                      );
                    }}
                    class="origin-top-left border-0"
                    style:width="{width / scale}px"
                    style:height="{height / scale}px"
                    style:transform="scale({scale})"
                  ></iframe>
                </div>
              </Browser>
            </div>
            <figcaption>{strings.platform_web}</figcaption>
          </figure>
          {#each [{ kind: "iphone", name: strings.platform_ios, label: strings.shot_ios, ...captures.ios }, { kind: "android", name: strings.platform_android, label: strings.shot_android, ...captures.android }] as const as shot, index (shot.kind)}
            <figure>
              <div class="shell">
                <Phone kind={shot.kind}>
                  <video
                    bind:this={videos[index]}
                    src={shot.video}
                    poster={shot.poster}
                    aria-label={shot.label}
                    muted
                    playsinline
                    disablepictureinpicture
                    preload="auto"
                    onpointerdown={drag}
                    onpointermove={drag}
                    class="cursor-ew-resize touch-pan-y object-cover block-full inline-full"
                  ></video>
                </Phone>
              </div>
              <figcaption>{shot.name}</figcaption>
            </figure>
          {/each}
        </div>
      </div>
    </div>
  </div>
</section>

<style>
  .stage {
    --east: calc((var(--hour) - 12) / 6);
    --height: calc(1 - var(--east) * var(--east));
  }

  .stage::before,
  .stage::after {
    content: "";
    position: absolute;
    inset: 14% -10% 0;
    z-index: -1;
  }

  .stage::before {
    background: radial-gradient(50% 50% at 50% 50%, #2f6ea3, transparent);
    opacity: calc((var(--height) * 1.8 + 0.2) * 0.38);
  }

  .stage::after {
    background: radial-gradient(50% 50% at 50% 50%, #b5553f, transparent);
    opacity: calc(
      (1.15 - 2.2 * max(var(--height), -1.2 * var(--height))) * 0.42
    );
  }

  .devices {
    --tall: calc(100cqh - 2.5rem);
    --gap: clamp(1.5rem, 3cqw, 3.5rem);

    display: flex;
    gap: var(--gap);
    justify-content: center;
  }

  figure:first-child {
    flex: 1;
    max-inline-size: calc(var(--tall) * 1.5);
  }

  .window {
    block-size: var(--tall);
  }

  .shell {
    inline-size: calc(var(--tall) * 0.4795);
  }

  @container (width < 62rem) {
    .devices {
      --tall: min(52cqh, 76cqw);

      flex-wrap: wrap;
      justify-content: space-around;
      row-gap: 1rem;
    }

    figure:first-child {
      flex: 0 0 100%;
      max-inline-size: none;
    }

    .window {
      block-size: calc(100cqh - var(--tall) - 6rem);
    }
  }

  figcaption {
    margin-block-start: 0.875rem;
    text-align: center;
    color: var(--color-muted);
    font-size: 0.9375rem;
  }
</style>
