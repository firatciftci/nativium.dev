import type { Vector } from "./renderer.ts";
import { SilkRenderer } from "./renderer.ts";

export type Shot = { eye: Vector; target: Vector; spin: number; fade: number };

export type Mark = { element: HTMLElement; wide: Shot; tall: Shot };

const INTRO = 3.4;
const LENS = 0.75;
const THICK = 0.0066;

function ease(value: number): number {
  const t = Math.min(Math.max(value, 0), 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function mix(from: number, to: number, part: number): number {
  return from + (to - from) * part;
}

function mixVector(from: Vector, to: Vector, part: number): Vector {
  return [
    mix(from[0], to[0], part),
    mix(from[1], to[1], part),
    mix(from[2], to[2], part),
  ];
}

function approach(
  value: number,
  target: number,
  rate: number,
  passed: number,
): number {
  return target + (value - target) * Math.exp(-rate * passed);
}

export class SilkScene {
  readonly #canvas: HTMLCanvasElement;
  readonly #marks: Array<Mark>;
  readonly #isStill: boolean;
  readonly #renderer: SilkRenderer;
  readonly #abort = new AbortController();
  readonly #resizes: ResizeObserver;

  #frame = 0;
  #last = 0;
  #time = 20;
  #drawn = 0;
  #progress = 0;
  #centers: Array<number> = [];
  #pointer = { x: 0, y: 0, isOver: false };
  #touch: Vector = [0, 0, 0];
  #lean = { x: 0, y: 0 };

  constructor(options: {
    canvas: HTMLCanvasElement;
    marks: Array<Mark>;
    isStill: boolean;
  }) {
    this.#canvas = options.canvas;
    this.#marks = options.marks;
    this.#isStill = options.isStill;
    this.#renderer = new SilkRenderer(
      options.canvas,
      innerWidth < 768 ? 0.8 : 1,
    );
    this.#resizes = new ResizeObserver(() => {
      this.#measure();
    });
    this.#resizes.observe(this.#canvas);
    this.#resizes.observe(document.body);
    this.#measure();
    this.#progress = this.#target();
    if (this.#isStill) return;

    const { signal } = this.#abort;
    addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType === "touch") return;
        this.#pointer = {
          x: (event.clientX / innerWidth) * 2 - 1,
          y: 1 - (event.clientY / innerHeight) * 2,
          isOver: true,
        };
      },
      { signal, passive: true },
    );
    document.documentElement.addEventListener(
      "pointerleave",
      () => {
        this.#pointer.isOver = false;
      },
      { signal },
    );
    for (const name of ["scroll", "visibilitychange"] as const)
      document.addEventListener(
        name,
        () => {
          this.#wake();
        },
        { signal, passive: true },
      );
    this.#wake();
  }

  #measure(): void {
    const ratio = Math.min(devicePixelRatio, 2);
    const width = Math.round(this.#canvas.clientWidth * ratio);
    const height = Math.round(this.#canvas.clientHeight * ratio);
    this.#centers = this.#marks.map(({ element }) => {
      const box = element.getBoundingClientRect();
      return box.top + scrollY + box.height / 2;
    });
    if (this.#canvas.width !== width || this.#canvas.height !== height) {
      this.#canvas.width = width;
      this.#canvas.height = height;
      this.#draw();
    }
    this.#wake();
  }

  #target(): number {
    const center = scrollY + innerHeight / 2;
    for (const [index, next] of this.#centers.entries()) {
      if (center >= next) continue;
      const previous = this.#centers[index - 1];
      return previous == null
        ? 0
        : index - 1 + (center - previous) / (next - previous);
    }
    return this.#centers.length - 1;
  }

  #wake(): void {
    if (this.#isStill || this.#frame !== 0 || document.hidden) return;
    this.#last = performance.now();
    this.#frame = requestAnimationFrame((time) => {
      this.#tick(time);
    });
  }

  #tick(time: number): void {
    const passed = Math.min(Math.max(time - this.#last, 0) / 1000, 0.05);
    this.#frame = 0;
    this.#time += passed;
    this.#drawn = Math.min(this.#drawn + passed / INTRO, 1);
    const target = this.#target();
    this.#progress = approach(this.#progress, target, 8, passed);

    const { x, y, isOver } = this.#pointer;
    this.#lean.x = approach(this.#lean.x, isOver ? x : 0, 2.2, passed);
    this.#lean.y = approach(this.#lean.y, isOver ? y : 0, 2.2, passed);

    const isShown = this.#draw();
    if (isShown || Math.abs(target - this.#progress) > 0.001) this.#wake();
    this.#last = time;
  }

  #draw(): boolean {
    const index = Math.min(
      Math.floor(this.#isStill ? 0 : this.#progress),
      this.#marks.length - 2,
    );
    const aspect = this.#canvas.width / this.#canvas.height;
    const shots = [this.#marks[index], this.#marks[index + 1]].map((mark) =>
      aspect > 1 ? mark?.wide : mark?.tall,
    );
    const [from, to] = shots;
    if (from == null || to == null) return false;
    const along = this.#isStill ? 0 : this.#progress - index;
    const part = ease(along);
    const fade = mix(from.fade, to.fade, part);
    const isShown = fade > 0.004;
    this.#canvas.style.visibility = isShown ? "visible" : "hidden";
    if (!isShown) return false;

    const target = mixVector(from.target, to.target, part);
    const base = mixVector(from.eye, to.eye, part);
    const distance = base[2] - target[2];
    const reach = Math.tan(LENS / 2) * distance;
    const eye: Vector = [
      base[0] + this.#lean.x * distance * 0.07,
      base[1] + this.#lean.y * distance * 0.05,
      base[2],
    ];
    this.#touch = mixVector(
      this.#touch,
      [
        target[0] + this.#pointer.x * reach * aspect,
        target[1] + this.#pointer.y * reach,
        this.#pointer.isOver ? Math.min(distance * 0.11, 0.5) : 0,
      ],
      0.06,
    );
    this.#renderer.draw({
      time: this.#time,
      eye,
      target,
      lens: LENS,
      calm: 1,
      spin: mix(from.spin, to.spin, part),
      thick: THICK,
      fade,
      drawn: this.#isStill ? 1 : 1 - (1 - this.#drawn) ** 2.2,
      touch: this.#touch,
    });
    return true;
  }

  dispose(): void {
    this.#abort.abort();
    this.#resizes.disconnect();
    cancelAnimationFrame(this.#frame);
    this.#renderer.dispose();
  }
}
