import { FRAGMENT, VERTEX } from "./shaders.ts";

export type Vector = [number, number, number];

export type View = {
  time: number;
  eye: Vector;
  target: Vector;
  lens: number;
  calm: number;
  spin: number;
  thick: number;
  fade: number;
  drawn: number;
  touch: Vector;
};

type Program = {
  program: WebGLProgram;
  at: (name: string) => WebGLUniformLocation | null;
};

const SPAN = 6;
const SEGMENTS = 240;
const SETS: Array<{ tint: Vector; tip: Vector }> = [
  { tint: [0.12, 0.6, 0.48], tip: [0.78, 1, 0.92] },
  { tint: [0.88, 0.38, 0.16], tip: [1, 0.86, 0.72] },
];

function normalize(v: Vector): Vector {
  const length = Math.hypot(...v);
  return [v[0] / length, v[1] / length, v[2] / length];
}

function cross(a: Vector, b: Vector): Vector {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function dot(a: Vector, b: Vector): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function viewMatrix(view: View, aspect: number): Array<number> {
  const { eye, target } = view;
  const f = normalize([
    target[0] - eye[0],
    target[1] - eye[1],
    target[2] - eye[2],
  ]);
  const r = normalize(cross(f, [0, 1, 0]));
  const u = cross(r, f);
  const k = 1 / Math.tan(view.lens / 2);
  const near = 0.02;
  const far = 20;
  const c = (far + near) / (near - far);
  const d = (2 * far * near) / (near - far);
  const [rx, ux, fx] = [-dot(r, eye), -dot(u, eye), -dot(f, eye)];
  return [
    [(r[0] * k) / aspect, u[0] * k, -f[0] * c, f[0]],
    [(r[1] * k) / aspect, u[1] * k, -f[1] * c, f[1]],
    [(r[2] * k) / aspect, u[2] * k, -f[2] * c, f[2]],
    [(rx * k) / aspect, ux * k, -fx * c + d, fx],
  ].flat();
}

export class SilkRenderer {
  readonly #gl: WebGL2RenderingContext;
  readonly #threads: Program;
  readonly #count: number;

  constructor(canvas: HTMLCanvasElement, detail: number) {
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: true,
      powerPreference: "high-performance",
    });
    if (gl == null) throw new Error("WebGL 2 is not available");
    this.#gl = gl;
    this.#threads = this.#link(VERTEX, FRAGMENT);
    this.#count = Math.round(120 * detail);

    const strip: Array<number> = [];
    for (let index = 0; index <= SEGMENTS; index += 1) {
      const s = index / SEGMENTS;
      strip.push(s, -1, s, 1);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(strip), gl.STATIC_DRAW);
    const cell = gl.getAttribLocation(this.#threads.program, "cell");
    gl.enableVertexAttribArray(cell);
    gl.vertexAttribPointer(cell, 2, gl.FLOAT, false, 0, 0);
  }

  #link(vertex: string, fragment: string): Program {
    const gl = this.#gl;
    const program = gl.createProgram();
    for (const [kind, code] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(kind);
      if (shader == null) throw new Error("The shader could not be created");
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      if (gl.getShaderParameter(shader, gl.COMPILE_STATUS) === false)
        throw new Error(gl.getShaderInfoLog(shader) ?? "The shader is invalid");
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (gl.getProgramParameter(program, gl.LINK_STATUS) === false)
      throw new Error(
        gl.getProgramInfoLog(program) ?? "The program is invalid",
      );
    const places = new Map<string, WebGLUniformLocation | null>();
    return {
      program,
      at: (name) => {
        const known = places.get(name);
        if (known !== undefined) return known;
        const place = gl.getUniformLocation(program, name);
        places.set(name, place);
        return place;
      },
    };
  }

  draw(view: View): void {
    const gl = this.#gl;
    const { drawingBufferWidth: width, drawingBufferHeight: height } = gl;

    gl.viewport(0, 0, width, height);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0.0275, 0.0392, 0.0353, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const { program, at } = this.#threads;
    gl.useProgram(program);
    gl.uniformMatrix4fv(at("view"), false, viewMatrix(view, width / height));
    gl.uniform3f(at("eye"), ...view.eye);
    gl.uniform1f(at("count"), this.#count);
    gl.uniform1f(at("other"), this.#count);
    gl.uniform1f(at("span"), SPAN);
    gl.uniform1f(at("calm"), view.calm);
    gl.uniform1f(at("spin"), view.spin);
    gl.uniform1f(at("time"), view.time);
    gl.uniform1f(at("thick"), view.thick);
    gl.uniform1f(at("drawn"), view.drawn);
    gl.uniform3f(at("touch"), ...view.touch);
    gl.uniform1f(at("fade"), view.fade);
    gl.uniform1f(at("segments"), SEGMENTS);
    gl.uniform1f(at("pixel"), (2 * Math.tan(view.lens / 2)) / height);
    for (const [index, { tint, tip }] of SETS.entries()) {
      gl.uniform1f(at("isNative"), index);
      gl.uniform3f(at("tint"), ...tint);
      gl.uniform3f(at("tip"), ...tip);
      gl.drawArraysInstanced(
        gl.TRIANGLE_STRIP,
        0,
        (SEGMENTS + 1) * 2,
        this.#count,
      );
    }
  }

  dispose(): void {
    this.#gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
