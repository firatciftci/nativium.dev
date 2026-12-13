<script lang="ts">
  import { frameworks, metaframeworks } from "./frameworks.ts";
  import { logos } from "./logos.ts";

  const all = [...frameworks, ...metaframeworks].filter(
    ({ id }) => id !== "sveltekit" && id !== "typescript",
  );
  const lines = all.map(({ id, logo }, index) => {
    const x = ((index + 0.5) / all.length) * 1200;
    const end = 600 + (x - 600) * 0.06;
    return {
      id,
      color: logos[logo].color,
      path: `M${x} 0C${x} 70 ${end} 60 ${end} 140`,
    };
  });
</script>

<svg
  viewBox="0 0 1200 140"
  preserveAspectRatio="none"
  aria-hidden="true"
  class="hidden fill-none block-35 inline-full lg:block"
>
  {#each lines as { id, path } (id)}
    <path d={path} class="stroke-line" vector-effect="non-scaling-stroke" />
  {/each}
  {#each lines as { id, color, path }, index (id)}
    <path
      d={path}
      pathLength="1"
      stroke={color}
      style:--turn={index}
      class="pulse"
      vector-effect="non-scaling-stroke"
    />
  {/each}
</svg>

<style>
  .pulse {
    stroke-width: 1.5;
    stroke-dasharray: 0.22 2;
    stroke-dashoffset: 0.23;
    stroke-linecap: round;
    opacity: 0;
  }

  @media (prefers-reduced-motion: no-preference) {
    .pulse {
      animation: send 9.6s calc(var(--turn) * 0.8s + 0.25s) linear infinite;
    }
  }

  @keyframes send {
    0% {
      stroke-dashoffset: 0.23;
      opacity: 1;
    }

    15% {
      stroke-dashoffset: -1;
      opacity: 1;
    }

    16%,
    100% {
      stroke-dashoffset: -1;
      opacity: 0;
    }
  }
</style>
