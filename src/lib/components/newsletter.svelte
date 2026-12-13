<script lang="ts">
  import { strings } from "#lib/home/strings.js";

  const ENDPOINT =
    "https://buttondown.com/api/emails/embed-subscribe/firatciftci";

  const id = $props.id();
  let phase = $state<"idle" | "sending" | "done" | "failed">("idle");
</script>

<form
  action={ENDPOINT}
  method="post"
  target="_blank"
  class="max-inline-120"
  onsubmit={async (event) => {
    event.preventDefault();
    if (phase === "sending") return;
    phase = "sending";
    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        body: new FormData(event.currentTarget),
      });
      phase = response.ok ? "done" : "failed";
    } catch {
      phase = "failed";
    }
  }}
>
  <input type="hidden" name="embed" value="1" />
  <input type="hidden" name="tag" value="sveltenative" />
  {#if phase !== "done"}
    <div class="flex gap-3 max-sm:flex-col">
      <input
        id="{id}-email"
        type="email"
        name="email"
        required
        autocomplete="email"
        spellcheck="false"
        placeholder="you@example.com"
        aria-label={strings.email_label}
        aria-describedby="{id}-status"
        class="flex-1 appearance-none rounded-md border border-line bg-page px-4 text-ink transition-colors block-12 min-inline-0 placeholder:text-muted hover:border-muted max-sm:flex-none"
      />
      <button
        type="submit"
        disabled={phase === "sending"}
        aria-busy={phase === "sending"}
        class="rounded-md bg-ink px-5 font-semibold text-page transition-opacity duration-150 block-12 hover:opacity-85 disabled:opacity-60"
        >{phase === "sending" ? strings.signing_up : strings.sign_up}</button
      >
    </div>
  {/if}
  <p
    id="{id}-status"
    role="status"
    class={[
      "mbs-3 min-block-6",
      { "text-lg font-medium text-ink": phase === "done" },
    ]}
  >
    {#if phase === "done"}
      {strings.signed_up}
    {:else if phase === "failed"}
      {strings.sign_up_failed}
    {/if}
  </p>
</form>
