import "./flights.css";
import type { Flight } from "./routes.ts";
import { createGlobe } from "./globe.ts";
import {
  altitude,
  clock,
  daylight,
  flights,
  kilometers,
  speed,
} from "./routes.ts";

const root = document.documentElement;
const find = <Type extends Element>(selector: string): Type =>
  document.querySelector<Type>(selector)!;

const list = find<HTMLUListElement>(".list ul");
const search = find<HTMLInputElement>(".list input");
const order = find<HTMLSelectElement>(".list select");
const flight = find<HTMLElement>(".flight");
const range = find<HTMLInputElement>(".flight input");
const globe = createGlobe(find("canvas"));

const shown = { flight: flights[0]! };

function text(selector: string, value: string): void {
  find(selector).textContent = value;
}

function scrub(part: number): void {
  const { departs, minutes, from, to } = shown.flight;
  const left = Math.round(minutes * (1 - part));
  const time = departs + part * minutes * 60_000;
  flight.style.setProperty("--part", String(part));
  globe.move(part);
  text(
    ".altitude",
    `${Math.round(altitude(shown.flight, part)).toLocaleString("en")} m`,
  );
  text(".speed", `${Math.round(speed(shown.flight, part))} km/h`);
  text(".time", clock(time, part < 0.5 ? from : to));
  text(
    ".left",
    left === 0
      ? `Landed in ${to.city}`
      : `${Math.floor(left / 60)} h ${left % 60} min to ${to.city}`,
  );
  for (const [index, step] of [...flight.querySelectorAll("li")].entries())
    step.classList.toggle(
      "done",
      part >= (shown.flight.steps[index]?.part ?? 1),
    );
}

function show(next: Flight): void {
  shown.flight = next;
  const { from, to, departs, minutes } = next;
  text(".number", next.number);
  text(".from b", from.code);
  text(".from span", from.city);
  text(".from time", clock(departs, from));
  text(".to b", to.code);
  text(".to span", to.city);
  text(".to time", clock(departs + minutes * 60_000, to));
  text(".aircraft", next.aircraft);
  text(".distance", `${Math.round(kilometers(next)).toLocaleString("en")} km`);
  text(".seat", next.seat);

  const points = Array.from({ length: 81 }, (_, index) => {
    const part = index / 80;
    return `${part * 320} ${90 - altitude(next, part) / 150}`;
  });
  const line = `M${points.join("L")}`;
  for (const path of flight.querySelectorAll(".area"))
    path.setAttribute("d", `${line}L320 96L0 96Z`);
  for (const path of flight.querySelectorAll(".line"))
    path.setAttribute("d", line);
  flight.style.setProperty("--daylight", daylight(next));

  find(".flight ol").innerHTML = next.steps
    .map(
      ({ name, part }) =>
        `<li><span>${name}</span><time>${clock(
          departs + part * minutes * 60_000,
          part < 0.5 ? from : to,
        )}</time></li>`,
    )
    .join("");

  for (const card of list.querySelectorAll("button"))
    card.ariaPressed = String(card.dataset.number === next.number);
  range.value = String(next.now);
  globe.show(next);
  scrub(next.now);
}

function render(): void {
  const term = search.value.toLowerCase();
  const found = flights
    .filter(({ number, from, to }) =>
      `${number} ${from.city} ${from.code} ${to.city} ${to.code}`
        .toLowerCase()
        .includes(term),
    )
    .toSorted((a, b) =>
      order.value === "landing"
        ? a.minutes * (1 - a.now) - b.minutes * (1 - b.now)
        : a.departs - b.departs,
    );
  list.innerHTML = found
    .map(
      ({ number, from, to, now, departs, minutes }) => `
        <li>
          <button data-number="${number}" aria-pressed="${number === shown.flight.number}" style="--part: ${now}">
            <span class="codes"><b>${from.code}</b><i></i><b>${to.code}</b></span>
            <span class="detail"><span>${from.city} to ${to.city}</span><time>${clock(departs + minutes * 60_000, to)}</time></span>
          </button>
        </li>`,
    )
    .join("");
}

const GLIDE = { duration: 520, easing: "cubic-bezier(0.25, 0.9, 0.25, 1)" };

function glide(codes: Iterable<Element>, boxes: Array<DOMRect>): void {
  for (const [index, code] of [...codes].entries()) {
    const from = boxes[index]!;
    const to = code.getBoundingClientRect();
    const move = `translate(${from.x - to.x}px, ${from.y - to.y}px)`;
    const size = `scale(${from.height / to.height})`;
    code.animate({ transform: [`${move} ${size}`, "none"] }, GLIDE);
  }
}

function rise(parts: Iterable<Element>): void {
  for (const [index, part] of [...parts].entries())
    part.animate(
      { opacity: [0, 1], transform: ["translateY(20px)", "none"] },
      {
        duration: 420,
        delay: index * 35,
        easing: "cubic-bezier(0.25, 0.9, 0.25, 1)",
        fill: "backwards",
      },
    );
}

function turn(view: "flight" | "list", next: Flight): void {
  const isPhone = innerWidth < 900;
  const row = [...list.querySelectorAll("button")].find(
    ({ dataset }) => dataset.number === next.number,
  )!;
  const small = row.querySelectorAll(":scope b");
  const large = flight.querySelectorAll(":scope .route b");
  const boxes = [...(view === "flight" ? small : large)].map((code) =>
    code.getBoundingClientRect(),
  );
  if (view === "flight") show(next);
  else globe.rest();
  root.dataset.view = view;
  if (isPhone) scrollTo(0, 0);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (view === "flight")
    rise(
      flight.querySelectorAll(
        ":scope :is(.route :not(b, p), .profile, li, .facts)",
      ),
    );
  if (isPhone) glide(view === "flight" ? large : small, boxes);
}

list.addEventListener("click", ({ target }) => {
  const card = (target as Element).closest("button");
  const next = flights.find(({ number }) => number === card?.dataset.number);
  if (next != null) turn("flight", next);
});

find(".back").addEventListener("click", () => turn("list", shown.flight));
search.addEventListener("input", render);
order.addEventListener("change", render);
range.addEventListener("input", () => scrub(range.valueAsNumber));

render();
show(shown.flight);
globe.rest();
