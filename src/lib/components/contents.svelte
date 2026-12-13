<script lang="ts">
  import { afterNavigate } from "$app/navigation";
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import { pages, sections } from "#docs/pages";
  import { strings } from "#docs/strings";
  import { contents } from "#lib/contents.svelte.js";

  type Excerpt = { title: string; url: string; plain_excerpt: string };

  type Pagefind = {
    debouncedSearch: (
      term: string,
    ) => Promise<{
      results: Array<{
        data: () => Promise<{
          url: string;
          meta: { title?: string };
          sub_results: Array<Excerpt>;
        }>;
      }>;
    } | null>;
  };

  const PAGEFIND = "/pagefind/pagefind.js";

  let dialog = $state<HTMLDialogElement>();
  let term = $state("");
  let selected = $state(0);
  let passages = $state<
    Array<{ slug: string; hash: string; title: string; excerpt: string }>
  >([]);
  let status = $state<"idle" | "searched" | "unavailable">("idle");
  let pagefind: Promise<Pagefind> | undefined;

  const query = $derived(term.trim().toLowerCase());
  const titles = $derived(
    query === ""
      ? []
      : pages
          .filter(({ title }) => title.toLowerCase().includes(query))
          .slice(0, 6)
          .map(({ slug, title, section }) => ({
            slug,
            hash: "",
            title,
            excerpt: section,
          })),
  );
  const results = $derived([
    ...titles,
    ...passages.filter(
      ({ slug, hash }) =>
        hash !== "" || titles.every((title) => title.slug !== slug),
    ),
  ]);

  $effect(() => {
    if (contents.isOpen && dialog?.open === false) dialog.showModal();
  });

  afterNavigate(() => {
    dialog?.close();
  });

  function decode(text: string): string {
    return text
      .replaceAll("&lt;", "<")
      .replaceAll("&gt;", ">")
      .replaceAll("&quot;", '"')
      .replaceAll("&#39;", "'")
      .replaceAll("&amp;", "&");
  }

  async function search(value: string): Promise<void> {
    selected = 0;
    if (value.trim() === "") {
      passages = [];
      status = "idle";
      return;
    }
    try {
      pagefind ??= import(/* @vite-ignore */ PAGEFIND) as Promise<Pagefind>;
      const found = await (await pagefind).debouncedSearch(value);
      if (found == null) return;
      const loaded = await Promise.all(
        found.results.slice(0, 8).map(async (result) => result.data()),
      );
      if (value !== term) return;
      passages = loaded.flatMap(({ url, meta, sub_results: parts }) => {
        const slug = url.replace(/^\/docs\//, "").replace(/(?:\.html|\/)$/, "");
        return parts.slice(0, 2).map((part) => {
          const hash = part.url.split("#")[1] ?? "";
          const name = meta.title ?? "";
          return {
            slug,
            hash,
            title: hash === "" ? name : `${name}: ${decode(part.title)}`,
            excerpt: decode(part.plain_excerpt),
          };
        });
      });
      status = "searched";
    } catch {
      pagefind = undefined;
      status = "unavailable";
    }
  }

  function move(event: KeyboardEvent): void {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step != null && results.length > 0) {
      event.preventDefault();
      selected = (selected + step + results.length) % results.length;
      dialog
        ?.querySelector(`#result-${selected}`)
        ?.scrollIntoView({ block: "nearest" });
    }
    if (event.key === "Enter") {
      event.preventDefault();
      dialog?.querySelector<HTMLElement>(`#result-${selected}`)?.click();
    }
  }
</script>

<svelte:window
  onkeydown={(event: KeyboardEvent) => {
    const isField =
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLTextAreaElement;
    const isCommand = event.key === "k" && (event.metaKey || event.ctrlKey);
    if (!isCommand && (event.key !== "/" || isField)) return;
    event.preventDefault();
    contents.isOpen = true;
  }}
/>

<dialog
  bind:this={dialog}
  onclose={() => {
    contents.isOpen = false;
    term = "";
    void search("");
  }}
  aria-label={strings.contents}
  class="atlas m-0 bg-page text-text block-dvh inline-full max-block-none max-inline-none"
>
  <div
    class="mx-auto flex flex-col px-5 max-inline-384 min-block-full md:px-10"
  >
    <div
      class="sticky inset-bs-0 z-10 flex items-center gap-4 bg-page pbs-[max(1rem,env(safe-area-inset-top))] pbe-4 md:pbs-8"
    >
      <!-- svelte-ignore a11y_autofocus -->
      <input
        type="search"
        role="combobox"
        autofocus
        autocomplete="off"
        spellcheck="false"
        bind:value={term}
        oninput={async () => search(term)}
        onkeydown={move}
        placeholder={strings.search_placeholder}
        aria-label={strings.search_placeholder}
        aria-controls="results"
        aria-expanded={results.length > 0}
        aria-activedescendant={results.length > 0
          ? `result-${selected}`
          : undefined}
        class="flex-1 bg-transparent text-[clamp(1.5rem,3cqi,2.25rem)] display leading-tight outline-none min-inline-0 placeholder:text-muted/55 [&::-webkit-search-cancel-button]:appearance-none"
      />
      <button
        type="button"
        aria-label={strings.close}
        class="-me-2 grid shrink-0 place-items-center rounded-full text-muted transition-colors block-12 inline-12 hover:bg-wash hover:text-ink"
        onclick={() => dialog?.close()}
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          class="fill-none stroke-current stroke-[1.6] [stroke-linecap:round] block-7 inline-7"
        >
          <path d="M5 5l14 14M19 5 5 19" />
        </svg>
      </button>
    </div>

    {#if query === ""}
      <nav
        aria-label={strings.contents}
        class="grid grid-cols-[repeat(auto-fill,minmax(12.5rem,1fr))] gap-x-8 gap-y-12 pbs-6 pbe-16 md:pbs-10"
      >
        {#each sections as section (section.title)}
          <section>
            <h2 class="text-lg font-semibold text-ink">{section.title}</h2>
            <ul class="mbs-3">
              {#each section.pages as { slug, title } (slug)}
                <li>
                  <a
                    href={resolve("/docs/[slug]", { slug })}
                    aria-current={page.params.slug === slug
                      ? "page"
                      : undefined}
                    class="-mx-2 block rounded-md px-2 py-1 text-text no-underline transition-colors hover:text-web aria-[current=page]:text-web"
                    ><span data-title>{title}</span></a
                  >
                </li>
              {/each}
            </ul>
          </section>
        {/each}
      </nav>
    {:else}
      <div id="results" role="listbox" class="pbe-16 max-inline-4xl">
        {#each results as result, index (`${result.slug}#${result.hash}${index}`)}
          <a
            id="result-{index}"
            role="option"
            tabindex="-1"
            aria-selected={index === selected}
            href={result.hash === ""
              ? resolve("/docs/[slug]", { slug: result.slug })
              : resolve(`/docs/[slug]#${result.hash}`, { slug: result.slug })}
            onpointermove={() => {
              selected = index;
            }}
            class="-mx-4 block rounded-md px-4 py-3 no-underline aria-selected:bg-wash"
          >
            <span data-title class="block font-medium text-ink"
              >{result.title}</span
            >
            <span class="line-clamp-2 block text-[0.9375rem] text-muted"
              >{result.excerpt}</span
            >
          </a>
        {/each}
        {#if status === "unavailable"}
          <p class="py-3 text-muted">{strings.search_unavailable}</p>
        {:else if status === "searched" && results.length === 0}
          <p class="py-3 text-muted">
            {strings.search_empty.replace("{term}", term)}
          </p>
        {/if}
      </div>
    {/if}
  </div>
</dialog>

<style>
  .atlas {
    opacity: 0;
    translate: 0 -0.75rem;
    transition:
      opacity 0.22s,
      translate 0.36s var(--ease-settle),
      overlay 0.22s allow-discrete,
      display 0.22s allow-discrete;
  }

  .atlas[open] {
    opacity: 1;
    translate: 0 0;
  }

  @starting-style {
    .atlas[open] {
      opacity: 0;
      translate: 0 -0.75rem;
    }
  }

  .atlas::backdrop {
    background: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .atlas {
      transition: none;
    }
  }
</style>
