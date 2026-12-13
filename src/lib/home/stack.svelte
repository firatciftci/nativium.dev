<script lang="ts">
  import { resolve } from "$app/paths";
  import type { LogoName } from "./logos.ts";
  import Logo from "./logo.svelte";
  import { strings } from "./strings.ts";

  const PARTS: Array<{
    logos: Array<LogoName>;
    name: string;
    text: string;
    link: string;
    slug: string;
  }> = [
    {
      logos: ["rust"],
      name: "Rust",
      text: strings.stack_rust,
      link: strings.stack_rust_link,
      slug: "css-properties",
    },
    {
      logos: ["hermes"],
      name: "Hermes",
      text: strings.stack_hermes,
      link: strings.stack_hermes_link,
      slug: "web-apis",
    },
    {
      logos: ["apple", "android"],
      name: strings.stack_views_name,
      text: strings.stack_views,
      link: strings.stack_views_link,
      slug: "elements",
    },
    {
      logos: ["vite"],
      name: "Vite",
      text: strings.stack_vite,
      link: strings.stack_vite_link,
      slug: "nativium-vite",
    },
  ];
</script>

<ul
  class="mbs-12 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:mbs-14 xl:grid-cols-4"
>
  {#each PARTS as { logos, name, text, link, slug } (name)}
    <li class="flex flex-col items-start">
      <div class="flex gap-3 text-ink">
        {#each logos as logo (logo)}
          <Logo name={logo} class="block-8" />
        {/each}
      </div>
      <h3 class="mbs-5 text-lg font-semibold text-ink">{name}</h3>
      <p class="mbs-1.5 text-pretty">{text}</p>
      <p class="mbs-auto pbs-3">
        <a
          href={resolve("/docs/[slug]", { slug })}
          class="font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >{link}</a
        >
      </p>
    </li>
  {/each}
</ul>
