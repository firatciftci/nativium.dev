<script lang="ts">
  import "/src/app.css";
  import type { Snippet } from "svelte";
  import { onNavigate } from "$app/navigation";
  import SiteHeader from "#lib/components/site-header.svelte";

  const { children }: { children: Snippet } = $props();

  onNavigate(async (navigation) => {
    const { from, to } = navigation;
    if (
      !("ViewTransitionTypeSet" in globalThis) ||
      from?.url.pathname === to?.url.pathname
    )
      return;
    const clicked =
      navigation.type === "link" && navigation.event.target instanceof Element
        ? navigation.event.target
            .closest("a")
            ?.querySelector<HTMLElement>("[data-title]")
        : null;
    const title = document.querySelector<HTMLElement>(".page-title");
    if (clicked != null) {
      if (title != null) title.style.viewTransitionName = "none";
      clicked.style.viewTransitionName = "page-title";
    }
    return new Promise((done) => {
      const transition = document.startViewTransition({
        types:
          from?.route.id === "/"
            ? ["open"]
            : to?.route.id === "/"
              ? ["close"]
              : [],
        update: async () => {
          if (clicked != null) clicked.style.viewTransitionName = "";
          done();
          await navigation.complete;
        },
      });
      transition.ready.catch(() => {});
    });
  });
</script>

<a
  href="#main"
  class="fixed inset-s-2 inset-bs-2 z-50 translate-y-[-200%] rounded-md bg-ink px-3.5 py-2 font-medium text-page no-underline focus-visible:translate-y-0"
  >Skip to main content</a
>

<SiteHeader />

{@render children()}
