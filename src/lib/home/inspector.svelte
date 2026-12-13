<script lang="ts">
  import { prefersReducedMotion, Spring } from "svelte/motion";
  import type { Platform } from "./layers.ts";
  import { platforms, screen } from "./layers.ts";
  import { strings } from "./strings.ts";

  const WIDTH = 840;
  const HEIGHT = 800;
  const TALL = 560;
  const GAP = 152;
  const DEPTH = 2800;
  const CENTER = { x: 340, y: 462 };
  const REST = { yaw: 40, pitch: -8 };
  const STEP = 27;

  let platform = $state<Platform>("ios");
  let active = $state<string | null>(null);
  let held = $state<{ x: number; y: number; yaw: number; pitch: number }>();
  const turn = new Spring(REST, { stiffness: 0.12, damping: 0.75 });

  const app = $derived(screen(platform));
  const scale = $derived(TALL / app.height);
  const flags = $derived(
    app.layers.map((layer, index) => ({
      ...layer,
      ...project((-app.width * scale) / 2, -TALL / 2, depth(index)),
      label: 26 + index * STEP,
    })),
  );

  function depth(index: number): number {
    return (index - 2.5) * GAP;
  }

  function project(x: number, y: number, z: number): { x: number; y: number } {
    const yaw = (turn.current.yaw * Math.PI) / 180;
    const pitch = (turn.current.pitch * Math.PI) / 180;
    const near = z * Math.cos(yaw) - x * Math.sin(yaw);
    const across = x * Math.cos(yaw) + z * Math.sin(yaw);
    const down = y * Math.cos(pitch) - near * Math.sin(pitch);
    const toward = y * Math.sin(pitch) + near * Math.cos(pitch);
    const size = DEPTH / (DEPTH - toward);
    return { x: CENTER.x + across * size, y: CENTER.y + down * size };
  }

  function clamp(value: number, low: number, high: number): number {
    return Math.min(Math.max(value, low), high);
  }

  function orbit(event: PointerEvent): void {
    if (held == null) return;
    void turn.set(
      {
        yaw: clamp(held.yaw + (event.clientX - held.x) * 0.16, 26, 58),
        pitch: clamp(held.pitch - (event.clientY - held.y) * 0.12, -20, -4),
      },
      { instant: prefersReducedMotion.current },
    );
  }
</script>

<div class="inspector">
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="view"
    onpointerdown={(event) => {
      if (event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      held = { x: event.clientX, y: event.clientY, ...turn.target };
    }}
    onpointermove={orbit}
    onpointerup={() => {
      held = undefined;
    }}
    onpointercancel={() => {
      held = undefined;
    }}
  >
    <div
      class="stage"
      style:--width={WIDTH}
      style:--height={HEIGHT}
      style:--depth={DEPTH}
      style:--x={CENTER.x}
      style:--y={CENTER.y}
    >
      <div
        class="app"
        role="img"
        aria-label={strings.inspector_label}
        style:--w={app.width * scale}
        style:--h={TALL}
        style:--s={scale}
        style:--r={app.radius}
        style:--pitch="{turn.current.pitch}deg"
        style:--yaw="{turn.current.yaw}deg"
      >
        {#each app.layers as layer, index (layer.tag)}
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <div
            class={[
              "sheet",
              {
                lit: active === layer.tag,
                dim: active != null && active !== layer.tag,
              },
            ]}
            data-tag={layer.tag}
            style:--z={depth(index)}
            onpointerenter={() => {
              if (held == null) active = layer.tag;
            }}
            onpointerleave={() => {
              if (held == null) active = null;
            }}
          >
            {#if layer.image != null}
              <img src={layer.image} alt="" draggable="false" />
            {/if}
            {#each layer.boxes as [x, y, width, height] (`${x} ${y}`)}
              <i
                style:--bx={x}
                style:--by={y}
                style:--bw={width}
                style:--bh={height}
              ></i>
            {/each}
          </div>
        {/each}
      </div>
      <svg viewBox="0 0 {WIDTH} {HEIGHT}" aria-hidden="true">
        {#each flags as flag (flag.tag)}
          <g class={{ dim: active != null && active !== flag.tag }}>
            <line x1={flag.x} x2={flag.x} y1={flag.label - 10} y2={flag.y} />
            <circle cx={flag.x} cy={flag.y} r="2.5" />
          </g>
        {/each}
      </svg>
    </div>
  </div>
  <ul>
    {#each flags as flag (flag.tag)}
      {const [, , width = 0, height = 0] = $derived(flag.boxes[0] ?? [])}
      <li
        style:--fx={flag.x / WIDTH}
        style:--fy={flag.label / HEIGHT}
        class={{ dim: active != null && active !== flag.tag }}
      >
        <button
          type="button"
          aria-pressed={active === flag.tag}
          onpointerenter={() => {
            active = flag.tag;
          }}
          onpointerleave={() => {
            active = null;
          }}
          onfocus={() => {
            active = flag.tag;
          }}
          onblur={() => {
            active = null;
          }}
        >
          <span class="text-web">&lt;{flag.tag}&gt;</span>
          <span class="text-native">{flag.view}</span>
          <span class="size">{Math.round(width)} × {Math.round(height)}</span>
        </button>
      </li>
    {/each}
  </ul>
  <fieldset>
    <legend class="sr-only">{strings.platform}</legend>
    {#each platforms as { id, name } (id)}
      <label>
        <input type="radio" value={id} bind:group={platform} class="sr-only" />
        {name}
      </label>
    {/each}
  </fieldset>
</div>

<style>
  .inspector {
    position: relative;
    inline-size: min(100%, max(37.5rem, (100svh - 12.25rem) * 1.05));
    margin-inline: auto;
    container-type: inline-size;
    font-family: var(--font-mono);
    font-size: 0.875rem;
  }

  .view {
    --u: calc(100cqi / 840);

    position: relative;
    overflow: clip;
    overflow-clip-margin: 6rem;
    block-size: calc(var(--u) * 800);
    cursor: grab;
    touch-action: pan-y;
    user-select: none;

    &:active {
      cursor: grabbing;
    }
  }

  .stage {
    position: absolute;
    inline-size: calc(var(--u) * var(--width));
    block-size: calc(var(--u) * var(--height));
  }

  .app {
    position: absolute;
    inset-inline-start: calc(var(--u) * (var(--x) - var(--w) / 2));
    inset-block-start: calc(var(--u) * (var(--y) - var(--h) / 2));
    inline-size: calc(var(--u) * var(--w));
    block-size: calc(var(--u) * var(--h));
  }

  .sheet {
    --k: calc(var(--u) * var(--s));

    position: absolute;
    inset: 0;
    overflow: hidden;
    border-radius: calc(var(--k) * var(--r));
    transform: perspective(calc(var(--u) * var(--depth))) rotateX(var(--pitch))
      rotateY(var(--yaw)) translateZ(calc(var(--u) * var(--z)));
    outline: 1px solid rgb(255 255 255 / 0.17);
    outline-offset: -1px;
    background: rgb(255 255 255 / 0.012);
    transition:
      opacity 0.25s,
      outline-color 0.25s;

    &[data-tag="body"] {
      background: #0c1110;
    }

    &[data-tag="header"] i {
      border-block-end: 1px solid rgb(255 255 255 / 0.17);
      background: rgb(30 40 37 / 0.7);
    }

    &.lit {
      outline-color: rgb(255 255 255 / 0.4);
    }

    &.dim {
      opacity: 0.28;
    }
  }

  img {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
  }

  i {
    position: absolute;
    inset-inline-start: calc(var(--k) * var(--bx));
    inset-block-start: calc(var(--k) * var(--by));
    inline-size: calc(var(--k) * var(--bw));
    block-size: calc(var(--k) * var(--bh));
    outline: 1px solid transparent;
    outline-offset: -1px;
    transition: outline-color 0.25s;

    .lit:not([data-tag="body"]) & {
      outline-color: var(--color-native);
    }
  }

  svg {
    position: absolute;
    inset: 0;
    pointer-events: none;

    & g {
      stroke: rgb(255 255 255 / 0.38);
      fill: #fff;
      transition: opacity 0.25s;
    }

    & circle {
      stroke: none;
    }

    & line {
      vector-effect: non-scaling-stroke;
    }

    & .dim {
      opacity: 0.25;
    }
  }

  li {
    transition: opacity 0.25s;
  }

  button {
    display: flex;
    gap: 1.25ch;
    white-space: nowrap;
    line-height: 1.5;
  }

  .size {
    color: var(--color-muted);
    opacity: 0;
    transition: opacity 0.2s;
  }

  [aria-pressed="true"] .size {
    opacity: 1;
  }

  fieldset {
    display: flex;
    gap: 1.25rem;
    font-family: var(--font-sans);
    font-size: 0.9375rem;
  }

  label {
    cursor: pointer;
    padding-block: 0.375rem;
    color: var(--color-muted);
    transition: color 0.2s;

    &:hover,
    &:has(:checked) {
      color: var(--color-ink);
    }

    &:has(:checked) {
      box-shadow: inset 0 -1.5px var(--color-ink);
    }

    &:has(:focus-visible) {
      outline: 2px solid var(--color-web);
      outline-offset: 4px;
      border-radius: 0.25rem;
    }
  }

  @container (width >= 37.5rem) {
    ul {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }

    li {
      position: absolute;
      inset-inline-start: calc(var(--fx) * 100%);
      inset-block-start: calc(var(--fy) * 100%);
      translate: 0.625rem -50%;

      &.dim {
        opacity: 0.4;
      }
    }

    button {
      pointer-events: auto;
    }

    fieldset {
      position: absolute;
      inset-block-end: 2%;
      inset-inline-start: 0.25rem;
    }
  }

  @container (width < 37.5rem) {
    .view {
      --u: calc(100cqi / 690);

      block-size: calc(var(--u) * 640);
    }

    .stage {
      inset-inline-start: calc(var(--u) * -12);
      inset-block-start: calc(var(--u) * -150);
    }

    svg {
      display: none;
    }

    ul {
      margin-block-start: 1.5rem;
      border-block-start: 1px solid var(--color-line);
    }

    li {
      border-block-end: 1px solid var(--color-line);
    }

    button {
      inline-size: 100%;
      padding-block: 0.625rem;
    }

    button span:first-child {
      inline-size: 10ch;
      text-align: start;
    }

    .size {
      margin-inline-start: auto;
      opacity: 1;
    }

    fieldset {
      margin-block-start: 1rem;
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .sheet {
      animation: part 1.5s 0.25s cubic-bezier(0.65, 0, 0.15, 1) backwards;
    }

    svg,
    ul {
      animation: name 0.5s 1.55s backwards;
    }
  }

  @keyframes part {
    from {
      transform: perspective(calc(var(--u) * var(--depth))) rotateX(0deg)
        rotateY(0deg) translateZ(0);
      outline-color: transparent;
    }
  }

  @keyframes name {
    from {
      opacity: 0;
    }
  }
</style>
