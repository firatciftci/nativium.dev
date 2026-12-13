<script lang="ts">
  import { resolve } from "$app/paths";
  import { frameworks, metaframeworks } from "./frameworks.ts";
  import Logo from "./logo.svelte";
  import { logos } from "./logos.ts";
  import { strings } from "./strings.ts";

  const all = [...frameworks, ...metaframeworks].filter(
    ({ id }) => id !== "sveltekit" && id !== "typescript",
  );
</script>

<nav aria-label={strings.frameworks_label}>
  <ul class="grid grid-cols-3 gap-y-7 sm:grid-cols-6 lg:grid-cols-12">
    {#each all as { id, name, logo, slug, hash }, index (id)}
      <li style:--brand={logos[logo].color} style:--turn={index}>
        <a
          href="{resolve('/docs/[slug]', { slug })}{hash}"
          class="grid justify-items-center gap-2.5 text-center text-sm whitespace-nowrap text-muted no-underline transition-colors hover:text-(--brand)"
        >
          <Logo name={logo} class="logo block-7" />
          {name}
        </a>
      </li>
    {/each}
  </ul>
</nav>

<style>
  @media (prefers-reduced-motion: no-preference) {
    li :global(.logo) {
      animation: light 9.6s calc(var(--turn) * 0.8s) infinite;
    }
  }

  @keyframes light {
    0%,
    12%,
    100% {
      color: inherit;
    }

    3% {
      color: var(--brand);
    }
  }
</style>
