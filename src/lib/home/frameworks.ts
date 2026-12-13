import type { configs } from "./configs.ts";
import type { LogoName } from "./logos.ts";

type Framework = {
  id: keyof typeof configs;
  name: string;
  logo: LogoName;
  file: string;
  language: "html" | "svelte" | "tsx" | "typescript";
  config: string;
  slug: "other-frameworks" | "svelte" | "sveltekit-on-native";
  hash: string;
};

export const frameworks: Array<Framework> = [
  {
    id: "svelte",
    name: "Svelte",
    logo: "svelte",
    file: "src/Flights.svelte",
    language: "svelte",
    config: "vite.config.ts",
    slug: "svelte",
    hash: "",
  },
  {
    id: "react",
    name: "React",
    logo: "react",
    file: "src/Flights.tsx",
    language: "tsx",
    config: "vite.config.ts",
    slug: "other-frameworks",
    hash: "#react",
  },
  {
    id: "vue",
    name: "Vue",
    logo: "vue",
    file: "src/Flights.vue",
    language: "html",
    config: "vite.config.ts",
    slug: "other-frameworks",
    hash: "#vue",
  },
  {
    id: "angular",
    name: "Angular",
    logo: "angular",
    file: "src/flights.ts",
    language: "typescript",
    config: "vite.config.ts",
    slug: "other-frameworks",
    hash: "#angular",
  },
  {
    id: "solid",
    name: "Solid",
    logo: "solid",
    file: "src/Flights.tsx",
    language: "tsx",
    config: "vite.config.ts",
    slug: "other-frameworks",
    hash: "#solid",
  },
  {
    id: "preact",
    name: "Preact",
    logo: "preact",
    file: "src/Flights.tsx",
    language: "tsx",
    config: "vite.config.ts",
    slug: "other-frameworks",
    hash: "#preact",
  },
  {
    id: "lit",
    name: "Lit",
    logo: "lit",
    file: "src/flight-list.ts",
    language: "typescript",
    config: "vite.config.ts",
    slug: "other-frameworks",
    hash: "#lit",
  },
  {
    id: "typescript",
    name: "Vanilla",
    logo: "typescript",
    file: "src/main.ts",
    language: "typescript",
    config: "vite.config.ts",
    slug: "other-frameworks",
    hash: "#without-a-framework",
  },
];

export const metaframeworks: Array<Framework> = [
  {
    id: "sveltekit",
    name: "SvelteKit",
    logo: "svelte",
    file: "src/routes/+page.svelte",
    language: "svelte",
    config: "vite.config.ts",
    slug: "sveltekit-on-native",
    hash: "",
  },
  {
    id: "next",
    name: "Next.js",
    logo: "next",
    file: "app/page.tsx",
    language: "tsx",
    config: "vite.config.ts",
    slug: "other-frameworks",
    hash: "#metaframeworks",
  },
  {
    id: "nuxt",
    name: "Nuxt",
    logo: "nuxt",
    file: "app/pages/index.vue",
    language: "html",
    config: "nuxt.config.ts",
    slug: "other-frameworks",
    hash: "#metaframeworks",
  },
  {
    id: "router",
    name: "React Router",
    logo: "router",
    file: "app/routes/home.tsx",
    language: "tsx",
    config: "vite.config.ts",
    slug: "other-frameworks",
    hash: "#metaframeworks",
  },
  {
    id: "tanstack",
    name: "TanStack Start",
    logo: "tanstack",
    file: "src/routes/index.tsx",
    language: "tsx",
    config: "vite.config.ts",
    slug: "other-frameworks",
    hash: "#metaframeworks",
  },
  {
    id: "astro",
    name: "Astro",
    logo: "astro",
    file: "src/pages/index.astro",
    language: "html",
    config: "astro.config.ts",
    slug: "other-frameworks",
    hash: "#metaframeworks",
  },
];
