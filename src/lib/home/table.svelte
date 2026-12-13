<script lang="ts">
  import { strings } from "./strings.ts";

  const COLUMNS = ["Nativium", "React Native", strings.table_web_view];
  const ROWS = [
    {
      name: strings.table_write,
      cells: [
        strings.table_write_web,
        strings.table_write_rn,
        strings.table_write_web,
      ],
    },
    {
      name: strings.table_draw,
      cells: [
        strings.table_draw_native,
        strings.table_draw_native,
        strings.table_draw_browser,
      ],
    },
    {
      name: strings.table_framework,
      cells: [strings.table_any, "React", strings.table_any],
    },
    {
      name: strings.table_apis,
      cells: [
        strings.table_apis_modules,
        strings.table_apis_rn,
        strings.table_apis_web,
      ],
    },
    {
      name: strings.table_web,
      cells: [
        strings.table_web_same,
        strings.table_web_rn,
        strings.table_web_same,
      ],
    },
  ];
</script>

<div class="grid gap-8 md:hidden">
  {#each ROWS as { name, cells } (name)}
    <div>
      <h3 class="text-[0.9375rem] text-muted">{name}</h3>
      <dl
        class="mbs-3 grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] text-[0.9375rem]/snug"
      >
        {#each cells as cell, index (index)}
          <div
            class={[
              "col-span-2 grid grid-cols-subgrid gap-x-4 px-4 py-3",
              {
                "rounded-lg bg-wash font-medium text-ink": index === 0,
                "border-bs border-line": index > 1,
              },
            ]}
          >
            <dt
              class={{
                "font-semibold": index === 0,
                "text-muted": index !== 0,
              }}
            >
              {COLUMNS[index]}
            </dt>
            <dd>{cell}</dd>
          </div>
        {/each}
      </dl>
    </div>
  {/each}
</div>

<div class="overflow-x-auto max-md:hidden">
  <table
    class="table-fixed border-collapse text-start text-[0.9375rem]/snug inline-full min-inline-160"
  >
    <thead>
      <tr>
        <td class="inline-[16%]"></td>
        {#each COLUMNS as column, index (column)}
          <th
            scope="col"
            class={[
              "px-5 py-4 text-start text-lg font-semibold",
              {
                "text-muted": index !== 0,
                "rounded-t-lg bg-wash text-ink": index === 0,
              },
            ]}>{column}</th
          >
        {/each}
      </tr>
    </thead>
    <tbody>
      {#each ROWS as { name, cells }, row (name)}
        <tr class="border-bs border-line">
          <th
            scope="row"
            class="py-4 pe-5 text-start align-top font-normal text-muted"
            >{name}</th
          >
          {#each cells as cell, index (index)}
            <td
              class={[
                "px-5 py-4 align-top",
                {
                  "bg-wash font-medium text-ink": index === 0,
                  "rounded-b-lg": index === 0 && row === ROWS.length - 1,
                },
              ]}>{cell}</td
            >
          {/each}
        </tr>
      {/each}
    </tbody>
  </table>
</div>
