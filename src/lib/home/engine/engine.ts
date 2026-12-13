import url from "./engine.wasm?url";

type Core = {
  memory: WebAssembly.Memory;
  open: () => number;
  reserve: (words: number) => number;
  apply: (
    page: number,
    words: number,
    count: number,
    text: number,
    size: number,
  ) => number;
  resize: (page: number, width: number, height: number) => void;
  update: (page: number) => number;
  read: (page: number) => number;
  boxes: (page: number) => number;
  text: (page: number) => number;
};

const CREATE_ELEMENT = 1;
const CREATE_TEXT = 2;
const INSERT = 5;
const SET_ATTRIBUTE = 8;
const ADD_SHEET = 11;
const LAST = 0xff_ff_ff_ff;
const STRIDE = 16;
const FAMILY = '"Hanken Grotesk Variable", system-ui, sans-serif';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export class Page {
  static async open(): Promise<Page> {
    const ruler = new OffscreenCanvas(1, 1).getContext("2d");
    if (ruler == null) throw new Error("This browser has no 2D canvas");
    const widths = new Map<string, number>();
    let memory: WebAssembly.Memory | undefined;
    const measure = (
      start: number,
      length: number,
      size: number,
      weight: number,
      spacing: number,
    ): number => {
      if (memory == null) return 0;
      const text = decoder.decode(new Uint8Array(memory.buffer, start, length));
      const key = `${weight} ${size} ${text}`;
      let width = widths.get(key);
      if (width == null) {
        ruler.font = `${weight} ${size}px ${FAMILY}`;
        width = ruler.measureText(text).width;
        widths.set(key, width);
      }
      return width + spacing * text.length;
    };
    const { instance } = await WebAssembly.instantiateStreaming(fetch(url), {
      page: { measure },
    });
    const core = instance.exports as Core;
    memory = core.memory;
    return new Page(core);
  }

  readonly #core: Core;
  readonly #page: number;
  readonly #ids = new Map<Node, number>();
  #words: Array<number> = [];
  #strings: Array<string> = [];

  private constructor(core: Core) {
    this.#core = core;
    this.#page = core.open();
  }

  #string(value: string): number {
    this.#strings.push(value);
    return this.#strings.length - 1;
  }

  get size(): number {
    return this.#ids.size;
  }

  resize(width: number, height: number): void {
    this.#core.resize(this.#page, width, height);
  }

  addSheet(id: number, css: string): void {
    this.#words.push(ADD_SHEET, id, this.#string(css));
  }

  append(node: Node, parent = 0): void {
    const id = this.#ids.size + 2;
    this.#ids.set(node, id);
    if (node instanceof Element) {
      this.#words.push(CREATE_ELEMENT, id, this.#string(node.localName));
      for (const { name, value } of node.attributes)
        this.setAttribute(node, name, value);
      for (const child of node.childNodes) this.append(child, id);
    } else {
      this.#words.push(CREATE_TEXT, id, this.#string(node.textContent ?? ""));
    }
    this.#words.push(INSERT, parent, id, LAST);
  }

  setAttribute(node: Node, name: string, value: string): void {
    const id = this.#ids.get(node);
    if (id != null)
      this.#words.push(
        SET_ATTRIBUTE,
        id,
        this.#string(name),
        this.#string(value),
      );
  }

  update(): void {
    const core = this.#core;
    const text = encoder.encode(this.#strings.join("\0"));
    const size = Math.ceil(text.length / 4);
    const words = core.reserve(this.#words.length);
    const strings = core.reserve(size);
    new Uint32Array(core.memory.buffer, words).set(this.#words);
    new Uint8Array(core.memory.buffer, strings).set(text);
    core.apply(this.#page, words, this.#words.length, strings, size);
    this.#words = [];
    this.#strings = [];
    core.update(this.#page);
  }

  draw(context: CanvasRenderingContext2D): void {
    const core = this.#core;
    const length = core.read(this.#page);
    const { buffer } = core.memory;
    const boxes = new Float32Array(buffer, core.boxes(this.#page), length);
    const text = core.text(this.#page);
    context.textBaseline = "alphabetic";
    let clip = "";
    let font = "";
    context.save();
    for (let at = 0; at < length; at += STRIDE) {
      const value = (offset: number): number => boxes[at + offset] ?? 0;
      const x = value(1);
      const y = value(2);
      const left = value(10);
      const top = value(11);
      const right = value(12);
      const bottom = value(13);
      const key = `${left} ${top} ${right} ${bottom}`;
      if (key !== clip) {
        clip = key;
        font = "";
        context.restore();
        context.save();
        context.beginPath();
        context.rect(left, top, right - left, bottom - top);
        context.clip();
      }
      context.fillStyle = `rgb(${value(6) * 255} ${value(7) * 255} ${value(8) * 255} / ${value(9)})`;
      if (value(0) === 0) {
        context.fillRect(x, y, value(3), value(4));
        continue;
      }
      const next = `${value(4)} ${value(3)}px ${FAMILY}`;
      if (next !== font) {
        font = next;
        context.font = next;
        context.letterSpacing = `${value(5)}px`;
      }
      context.fillText(
        decoder.decode(new Uint8Array(buffer, text + value(14), value(15))),
        x,
        y,
      );
    }
    context.restore();
  }
}
