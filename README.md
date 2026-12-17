<div align="center">

<a href="https://nativium.dev"><img src="static/favicon.svg" width="80" height="80" alt="The Nativium mark"></a>

<h1>nativium.dev</h1>

<p>The website and docs for <a href="https://github.com/firatciftci/nativium">Nativium</a></p>

</div>

The site is a static SvelteKit app. The home page runs Nativium's engine in the browser and shows one app on the web, iOS, and Android. Docs under `/docs` come from the Markdown in the `documentation/docs` folder of the Nativium repository, where you edit them.

## Develop

You need Node.js (the version in `.node-version`) and pnpm (the version in `packageManager` in `package.json`).

```sh
pnpm install
pnpm dev
```

| Command            | What it does                                    |
| ------------------ | ----------------------------------------------- |
| `pnpm dev`         | Starts the dev server                           |
| `pnpm build`       | Builds the static site into `build`             |
| `pnpm preview`     | Serves the built site                           |
| `pnpm check`       | Type checks with `svelte-check`                 |
| `pnpm lint`        | Runs knip and ESLint                            |
| `pnpm format`      | Checks formatting with oxfmt                    |
| `pnpm check:links` | Checks the external links in `build`            |
| `pnpm run deploy`  | Builds the site and deploys it with `cf deploy` |

`pnpm lint:fix` and `pnpm format:fix` apply the fixes.

## Docs

The site builds the docs from [firatciftci/nativium](https://github.com/firatciftci/nativium) at the commit that `REF` in `docs.ts` names. When Vite starts, it makes a shallow, sparse clone of that commit into `.docs-source` and copies the pages into `src/docs`. The first build at a new `REF` needs the network. To publish a docs change, set `REF` to a newer commit, then push it to `main`.

To see a docs change before it lands, set `DOCS_SOURCE` to the path of your Nativium checkout, either in the environment or in `.env`. The site then reads that checkout instead of the clone (`pnpm dev` reloads the page whenever you save a file).

Each folder is a chapter, and its `index.md` gives the title; each other Markdown file is a page with its own `title`. Number prefixes such as `01-` set the order. The slug is the file name without its prefix: `02-interface/02-styling.md` becomes `/docs/styling`. Links between pages use the slug, like `units-and-safe-areas#safe-areas`. A page with no body is a draft and stays off the site.

[mdsvex](https://mdsvex.pngwn.at) compiles each page into a Svelte component and highlights its code. Three things go further than plain Markdown:

- Three code fences in a row whose `src=` names the HTML, CSS, and TypeScript files of an example show that example running in a browser window, next to its screenshots from iOS and Android. The first fence is the file that shows first.
- Alerts such as `> [!NOTE]` become callouts.
- The build fails when a link points to a page or a heading that doesn't exist. `pnpm check:links` checks the links to other sites.

The build also writes `llms.txt` and `llms-full.txt` for AI tools, and Pagefind indexes the built pages for the search.

## The engine demo

The grid on the home page runs Nativium's Rust core as WebAssembly. You need Rust only if you change the core, because the compiled file is committed as `src/lib/home/engine/engine.wasm`. The source is in `engine/`. To rebuild the file, install the target once and run the script:

```sh
rustup target add wasm32-unknown-unknown
pnpm run engine
```

If you want a newer version of the core, change `rev` in `engine/Cargo.toml` first.

## Layout

| Path                 | Contents                                                                              |
| -------------------- | ------------------------------------------------------------------------------------- |
| `docs.ts`            | The Vite plugin that fetches the docs, and the mdsvex plugins for links and alerts    |
| `src/routes`         | The home page, the docs pages, the error page, and the files for AI tools             |
| `src/lib/home`       | The sections of the home page                                                         |
| `src/lib/devices`    | The browser window and the phones                                                     |
| `src/lib/docs`       | The docs page, the examples, and the Swift and Kotlin grammars for highlighting       |
| `src/lib/components` | The header, the contents and search dialog, the theme toggle, and the newsletter form |
| `scripts`            | The external link check                                                               |
| `static`             | The favicons, the link preview image, and `robots.txt`                                |

## Deploy

The site runs on Cloudflare. `cloudflare.config.ts` names its Worker and domain, and the deploy workflows use the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets.

- The Deploy workflow builds the site and runs `cf deploy` on every push to `main`.
- The Preview workflow deploys every pull request from a branch in this repository with `cf previews deploy` and comments the link on the pull request.
- The CI workflow checks formatting, types, and lint, builds the site, and checks the external links. It runs on every pull request to `main` and once a week.

## License

[MIT](LICENSE)
