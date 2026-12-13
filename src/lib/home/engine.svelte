<script lang="ts">
  import { onMount } from "svelte";
  import { prefersReducedMotion } from "svelte/motion";
  import type { Page } from "./engine/engine.ts";
  import base from "./engine/base.css?raw";
  import board from "./engine/board.css?raw";
  import still from "./engine/still.webp";
  import { flights } from "./flights/routes.ts";
  import { strings } from "./strings.ts";

  const { code }: { code: string } = $props();

  const FRAME = 1000 / 120;
  const SAMPLES = 40;
  const WARM_UP = 60;
  const DETAILS = ["Height", "Speed", "Distance"];

  let canvas = $state<HTMLCanvasElement>();
  let cost = $state<number>();
  let nodes = $state(0);
  let isOff = $state(false);

  let aim: { x: number; y: number } | undefined;

  const time = $derived(cost == null ? "" : cost.toFixed(1));

  function build(count: number): HTMLElement {
    const html = document.implementation.createHTMLDocument().documentElement;
    const rows = Array.from({ length: count }, (_, index) => {
      const flight = flights[(index * 5) % flights.length];
      if (flight == null) return "";
      const isBack = index % 2 === 1;
      const [from, to] = isBack
        ? [flight.to, flight.from]
        : [flight.from, flight.to];
      const part = ((index * 0.618) % 1) * 0.86 + 0.08;
      const values = [
        `${(9.8 + ((index * 7) % 30) / 10).toFixed(1)} km`,
        `${820 + ((index * 37) % 110)} km/h`,
        `${Math.round(flight.minutes * 14.2).toLocaleString("en-US")} km`,
      ];
      return `<li class="flight" style="--part:${part.toFixed(3)}"><i></i><p class="route"><b>${from.code}</b><b>${to.code}</b></p><p class="city">${from.city} to ${to.city}</p><dl>${DETAILS.map((name, at) => `<div><dt>${name}</dt><dd>${values[at]}</dd></div>`).join("")}</dl></li>`;
    });
    html.querySelector("head")?.remove();
    const body = html.querySelector("body");
    if (body != null)
      body.innerHTML = `<ul class="board">${rows.join("")}</ul>`;
    return html;
  }

  function weights(count: number, center: number): Array<number> {
    return Array.from(
      { length: count },
      (_, index) =>
        1 + 5.5 * Math.exp(-((index + 0.5 - center * count) ** 2) / 1.5),
    );
  }

  function tracks(values: Array<number>): string {
    return values.map((value) => `minmax(0, ${value.toFixed(3)}fr)`).join(" ");
  }

  function run(
    page: Page,
    element: HTMLCanvasElement,
    context: CanvasRenderingContext2D,
  ): () => void {
    const columns = element.clientWidth < 520 ? 5 : 10;
    const rows = 12;
    const html = build(columns * rows);
    const list = html.querySelector("ul");
    const items = [...html.querySelectorAll("li")];
    const levels: Array<number> = [];
    const focus = { x: 0.3, y: 0.4 };
    const samples: Array<number> = [];
    let request = 0;
    let isDirty = true;
    let frames = 0;

    page.addSheet(1, base);
    page.addSheet(2, board);
    page.append(html);
    nodes = page.size;

    const resize = new ResizeObserver(() => {
      const scale = Math.min(devicePixelRatio, 2);
      element.width = element.clientWidth * scale;
      element.height = element.clientHeight * scale;
      context.setTransform(scale, 0, 0, scale, 0, 0);
      page.resize(element.clientWidth, element.clientHeight);
      isDirty = true;
    });
    resize.observe(element);

    function step(now: number): void {
      request = requestAnimationFrame(step);
      if (list == null) return;
      const isStill = aim == null && prefersReducedMotion.current;
      const isDone = frames > WARM_UP + SAMPLES;
      if (isStill && !isDirty && isDone) return;
      const isDrawn = !isStill || isDirty || frames === WARM_UP + SAMPLES;
      const shift = isDrawn ? 0 : (frames % 2) * 0.01;
      const target =
        aim ??
        (isStill
          ? focus
          : {
              x: 0.5 + 0.38 * Math.cos(now / 2600),
              y: 0.5 + 0.36 * Math.sin(now / 1900),
            });
      const pull = aim == null ? 0.04 : 0.16;
      focus.x += (target.x - focus.x) * pull;
      focus.y += (target.y - focus.y) * pull;
      isDirty = false;

      const across = weights(columns, focus.x + shift);
      const down = weights(rows, focus.y + shift);
      const start = performance.now();
      page.setAttribute(
        list,
        "style",
        `--columns: ${tracks(across)}; --rows: ${tracks(down)}`,
      );
      for (const [index, item] of items.entries()) {
        const near =
          (((across[index % columns] ?? 1) - 1) *
            ((down[Math.floor(index / columns)] ?? 1) - 1)) /
          30.25;
        const level = Math.round(near * 12);
        if (levels[index] === level) continue;
        levels[index] = level;
        page.setAttribute(
          item,
          "style",
          `${item.getAttribute("style")}; --near: ${Math.min(level / 3, 1).toFixed(2)}; font-size: ${10 + level * 0.8}px`,
        );
      }
      page.update();
      const spent = performance.now() - start;
      frames += 1;
      if (frames > WARM_UP) samples.push(spent);
      if (samples.length === SAMPLES) {
        let total = 0;
        for (const sample of samples) total += sample;
        cost = total / SAMPLES;
        samples.length = 0;
      }
      if (!isDrawn) return;
      context.clearRect(0, 0, element.width, element.height);
      page.draw(context);
    }

    const shown = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(request);
      if (entry?.isIntersecting === true) request = requestAnimationFrame(step);
    });
    shown.observe(element);
    return () => {
      cancelAnimationFrame(request);
      shown.disconnect();
      resize.disconnect();
    };
  }

  function point({
    clientX,
    clientY,
    currentTarget,
  }: PointerEvent & { currentTarget: HTMLElement }): void {
    const bounds = currentTarget.getBoundingClientRect();
    aim = {
      x: (clientX - bounds.left) / bounds.width,
      y: (clientY - bounds.top) / bounds.height,
    };
  }

  function leave(): void {
    aim = undefined;
  }

  onMount(() => {
    const element = canvas;
    const context = element?.getContext("2d");
    if (element == null || context == null) return;
    let stop: (() => void) | undefined;
    let isGone = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting !== true) return;
        near.disconnect();
        void Promise.all([import("./engine/engine.ts"), document.fonts.ready])
          .then(async ([engine]) => engine.Page.open())
          .then((page) => {
            if (!isGone) stop = run(page, element, context);
          })
          .catch(() => {
            isOff = true;
          });
      },
      { rootMargin: "10%" },
    );
    near.observe(element);
    return () => {
      isGone = true;
      near.disconnect();
      stop?.();
    };
  });
</script>

<div
  class="grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-xl border border-line bg-wash lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]"
>
  <div class="flex flex-col gap-y-8 p-6 md:p-10">
    <div>
      <h2 id="engine" class="text-[clamp(1.75rem,3.4cqi,2.75rem)] display">
        {strings.core_title}
      </h2>
      <p class="mbs-4 text-lg/relaxed text-pretty">{strings.core_text}</p>
    </div>
    <!-- eslint-disable svelte/no-at-html-tags -->
    <div class="font-mono text-[0.8125rem]/[1.7]">{@html code}</div>
    <!-- eslint-enable svelte/no-at-html-tags -->
    <p class="text-[0.9375rem]/relaxed text-pretty text-muted noscript:hidden">
      {strings.core_live}
    </p>
    <div
      class={[
        "mbs-auto transition-opacity duration-500",
        { "opacity-0": cost == null && !isOff },
      ]}
    >
      {#if isOff}
        <p class="text-muted">{strings.core_off}</p>
      {:else}
        <p class="flex items-baseline gap-x-3">
          <span
            class="text-[2.75rem]/none font-semibold tracking-tight text-ink tabular-nums min-inline-32"
            >{time}{time === "" ? "" : " ms"}</span
          >
          <span class="text-[0.9375rem]/snug"
            >{strings.core_cost.replace(
              "{count}",
              nodes.toLocaleString("en-US"),
            )}</span
          >
        </p>
        <div class="mbs-5 overflow-hidden rounded-full bg-line block-1.5">
          <div
            class="rounded-full bg-native transition-[inline-size] duration-500 block-full"
            style:inline-size="{Math.min((cost ?? 0) / FRAME, 1) * 100}%"
          ></div>
        </div>
        <p class="mbs-2 text-end text-sm text-muted">{strings.core_frame}</p>
      {/if}
    </div>
  </div>
  <div
    role="img"
    aria-label={strings.core_label}
    class="relative min-block-120 lg:min-block-152 max-lg:order-first"
  >
    <img
      src={still}
      alt=""
      loading="lazy"
      class={[
        "absolute inset-0 object-cover object-center block-full inline-full",
        { invisible: nodes > 0 },
      ]}
    />
    <canvas
      bind:this={canvas}
      onpointermove={point}
      onpointerdown={point}
      onpointerleave={leave}
      onpointercancel={leave}
      class="absolute inset-0 touch-pan-y block-full inline-full"
    ></canvas>
  </div>
</div>
