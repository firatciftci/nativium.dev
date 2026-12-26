function vite(name: string, from: string, call: string, entry = ""): string {
  return `import ${name} from "${from}";
import { nativium } from "@nativium/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [${call}, nativium(${entry})],
});
`;
}

const TSX = '{ entry: "/src/main.tsx" }';

const PLAIN = `import { nativium } from "@nativium/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [nativium()],
});
`;

export const configs = {
  svelte: vite("{ svelte }", "@sveltejs/vite-plugin-svelte", "svelte()"),
  react: vite("react", "@vitejs/plugin-react", "react()", TSX),
  vue: vite("vue", "@vitejs/plugin-vue", "vue()"),
  angular: vite("angular", "@analogjs/vite-plugin-angular", "angular()"),
  solid: vite("solid", "@solidjs/vite-plugin", "solid()", TSX),
  preact: vite("preact", "@preact/preset-vite", "preact()", TSX),
  lit: PLAIN,
  typescript: PLAIN,
  sveltekit: vite("{ sveltekit }", "@sveltejs/kit/vite", "sveltekit()"),
  next: vite("vinext", "vinext", "vinext()"),
  nuxt: `import { nativium } from "@nativium/vite";

export default defineNuxtConfig({
  vite: {
    plugins: [nativium()],
  },
});
`,
  router: vite("{ reactRouter }", "@react-router/dev/vite", "reactRouter()"),
  tanstack: vite(
    "{ tanstackStart }",
    "@tanstack/react-start/plugin/vite",
    "tanstackStart()",
  ),
  astro: `import { nativium } from "@nativium/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
  vite: {
    plugins: [nativium()],
  },
});
`,
};
