import type { Flight, Vector } from "./routes.ts";
import { CITIES, LAND } from "./land.ts";
import { flights, position, sun } from "./routes.ts";

const VIEW = `
  uniform mat3 turn;
  uniform vec2 size;
  uniform vec2 center;
  uniform float radius;
  vec4 place(vec2 point) {
    return vec4(point / size * 2.0 - 1.0, 0.0, 1.0) * vec4(1, -1, 1, 1);
  }`;

const DOTS = `
  attribute vec2 spot;
  uniform vec3 light;
  uniform float isCity;
  varying vec4 tint;
  ${VIEW}
  void main() {
    vec2 a = radians(spot / 180.0);
    vec3 normal = vec3(cos(a.y) * sin(a.x), sin(a.y), cos(a.y) * cos(a.x));
    vec3 seen = turn * normal;
    float day = smoothstep(-0.12, 0.25, dot(normal, light));
    float face = smoothstep(0.0, 0.35, seen.z);
    vec3 land = mix(vec3(0.16, 0.27, 0.24), vec3(0.45, 0.78, 0.69), day);
    vec3 city = vec3(0.98, 0.62, 0.4);
    tint = vec4(mix(land, city, isCity), face * mix(1.0, 1.0 - day, isCity));
    gl_Position = place(center + vec2(seen.x, -seen.y) * radius);
    gl_PointSize = radius * mix(0.0105, 0.014, isCity) * (0.55 + 0.45 * seen.z);
    if (seen.z < 0.0) gl_Position = vec4(2, 2, 2, 1);
  }`;

const DOT = `
  precision mediump float;
  varying vec4 tint;
  void main() {
    float edge = 1.0 - smoothstep(0.3, 0.5, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(tint.rgb, 1.0) * tint.a * edge;
  }`;

const BALL = `
  attribute vec2 spot;
  varying vec2 at;
  ${VIEW}
  void main() {
    at = spot * 1.5;
    gl_Position = place(center + vec2(at.x, -at.y) * radius);
  }`;

const SHADE = `
  precision highp float;
  uniform mat3 turn;
  uniform vec3 light;
  varying vec2 at;
  void main() {
    float far = length(at);
    float haze = exp(-max(far - 1.0, 0.0) * 9.0);
    vec3 sun = turn * light;
    if (far > 1.0) {
      float side = 0.25 + 0.75 * smoothstep(-0.5, 0.9, dot(normalize(at), sun.xy));
      gl_FragColor = vec4(vec3(0.16, 0.42, 0.35) * haze * side * 0.42, 0.0);
      return;
    }
    vec3 normal = vec3(at, sqrt(1.0 - far * far));
    float day = smoothstep(-0.2, 0.6, dot(normal, sun));
    float rim = pow(1.0 - normal.z, 3.0);
    vec3 color = mix(vec3(0.02, 0.035, 0.032), vec3(0.045, 0.11, 0.095), day);
    color += vec3(0.2, 0.52, 0.44) * rim * (0.2 + 0.6 * day);
    gl_FragColor = vec4(color, 1.0);
  }`;

const LINES = `
  attribute vec2 spot;
  attribute vec4 color;
  attribute float across;
  varying vec4 tint;
  varying float edge;
  ${VIEW}
  void main() {
    tint = color;
    edge = across;
    gl_Position = place(spot);
  }`;

const LINE = `
  precision mediump float;
  varying vec4 tint;
  varying float edge;
  void main() {
    gl_FragColor = vec4(tint.rgb, 1.0) * tint.a * (1.0 - smoothstep(0.55, 1.0, abs(edge)));
  }`;

function decode(data: string): Int16Array {
  const bytes = Uint8Array.from(atob(data), (letter) => letter.codePointAt(0)!);
  return new Int16Array(bytes.buffer, bytes.byteOffset, bytes.length / 2);
}

export function createGlobe(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { antialias: true })!;
  const land = decode(LAND);
  const cities = decode(CITIES);

  function program(vertex: string, fragment: string): WebGLProgram {
    const result = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(result, shader);
    }
    gl.bindAttribLocation(result, 0, "spot");
    gl.linkProgram(result);
    return result;
  }

  function buffer(data: AllowSharedBufferSource): WebGLBuffer {
    const result = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, result);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return result;
  }

  const dots = program(DOTS, DOT);
  const ball = program(BALL, SHADE);
  const lines = program(LINES, LINE);
  const spots = buffer(new Int16Array([...land, ...cities]));
  const square = buffer(new Int16Array([-1, -1, 1, -1, -1, 1, 1, 1]));
  const strokes = gl.createBuffer();

  const camera = { north: 18, east: 20, zoom: 1, x: 0, y: 0 };
  const pace = { north: 0, east: 0, zoom: 0, x: 0, y: 0 };
  const pull = { north: 0, east: 0 };
  const box = { width: 0, height: 0, ratio: 1 };
  let shown: Flight | null = null;
  let chosen = flights[0]!;
  let part = chosen.now;
  let reveal = 1;
  let before = performance.now();
  let isSettled = false;
  let request = 0;

  function aim() {
    const isWide = box.width >= 900;
    const left = isWide ? 340 : 0;
    const right = isWide ? 380 : 0;
    const room = box.width - left - right;
    const target = {
      x: left + room / 2,
      y: box.height * (isWide ? 0.5 : 0.25),
      zoom: isWide
        ? Math.min(room, box.height) * 0.43
        : Math.min(box.width * 0.43, box.height * 0.21),
      north: 16,
      east: camera.east + 12,
    };
    if (shown != null) {
      const ahead = position(shown, 0.25 + part * 0.5);
      target.north = Math.asin(ahead[1]) * (180 / Math.PI) * 0.85;
      target.east = Math.atan2(ahead[0], ahead[2]) * (180 / Math.PI);
      target.zoom *= isWide ? 1.16 : 1.3;
    }
    target.east += Math.round((camera.east - target.east) / 360) * 360;
    return target;
  }

  function step(seconds: number): void {
    const target = aim();
    target.north += pull.north;
    target.east += pull.east;
    const stiffness = shown == null ? 14 : 22;
    for (const key of ["north", "east", "zoom", "x", "y"] as const) {
      if (!isSettled) {
        if (key !== "east") camera[key] = target[key];
        continue;
      }
      const drag = 2 * Math.sqrt(stiffness);
      const push = (target[key] - camera[key]) * stiffness - pace[key] * drag;
      pace[key] += push * seconds;
      camera[key] += pace[key] * seconds;
    }
    isSettled = box.width > 0;
    reveal = Math.min(reveal + seconds * 0.9, 1);
  }

  function rotation(): Array<number> {
    const north = (camera.north * Math.PI) / 180;
    const east = (camera.east * Math.PI) / 180;
    const [sn, cn] = [Math.sin(north), Math.cos(north)];
    const [se, ce] = [Math.sin(east), Math.cos(east)];
    return [ce, -sn * se, cn * se, 0, cn, sn, -se, -sn * ce, cn * ce];
  }

  function project(turn: Array<number>, [x, y, z]: Vector, height: number) {
    const across = turn[0]! * x + turn[3]! * y + turn[6]! * z;
    const up = turn[1]! * x + turn[4]! * y + turn[7]! * z;
    const near = turn[2]! * x + turn[5]! * y + turn[8]! * z;
    const isHidden = near < 0 && Math.hypot(across, up) * height < 1;
    return {
      x: (camera.x + across * height * camera.zoom) * box.ratio,
      y: (camera.y - up * height * camera.zoom) * box.ratio,
      alpha: isHidden ? 0 : Math.min(Math.max(near * 4 + 1, 0), 1),
    };
  }

  function route(
    flight: Flight,
    turn: Array<number>,
    data: Array<number>,
    isChosen: boolean,
  ): void {
    const here = isChosen ? part : flight.now;
    const count = 72;
    const end = isChosen ? reveal : 1;
    const points = Array.from({ length: count + 1 }, (_, index) => {
      const along = (index / count) * end;
      const height = 1.004 + Math.sin(along * Math.PI) * 0.07;
      return { along, ...project(turn, position(flight, along), height) };
    });
    const width = (isChosen ? 1.6 : 1.1) * box.ratio;
    for (const [index, point] of points.entries()) {
      const next = points[index + 1];
      if (next == null) break;
      const length = Math.hypot(next.x - point.x, next.y - point.y) || 1;
      const nx = (-(next.y - point.y) / length) * width;
      const ny = ((next.x - point.x) / length) * width;
      const isFlown = point.along < here;
      const color = isChosen
        ? isFlown
          ? [0.96, 0.56, 0.36, 1]
          : [0.95, 0.96, 0.94, 0.42]
        : [0.62, 0.82, 0.76, isFlown ? 0.5 : 0.2];
      const corner = (
        { x, y, alpha }: typeof point,
        side: number,
      ): Array<number> => [
        x + nx * side,
        y + ny * side,
        color[0]!,
        color[1]!,
        color[2]!,
        color[3]! * alpha,
        side,
      ];
      data.push(
        ...corner(point, -1),
        ...corner(point, 1),
        ...corner(next, -1),
        ...corner(next, -1),
        ...corner(point, 1),
        ...corner(next, 1),
      );
    }
    const at = Math.min(here, end);
    const height = 1.004 + Math.sin(at * Math.PI) * 0.07;
    const nose = project(turn, position(flight, at), height);
    const tail = project(
      turn,
      position(flight, Math.max(at - 0.01, 0)),
      height,
    );
    const length = Math.hypot(nose.x - tail.x, nose.y - tail.y) || 1;
    const dx = (nose.x - tail.x) / length;
    const dy = (nose.y - tail.y) / length;
    const scale = (isChosen ? 8 : 4.5) * box.ratio;
    const point = (ahead: number, side: number): Array<number> => [
      nose.x + (dx * ahead - dy * side) * scale,
      nose.y + (dy * ahead + dx * side) * scale,
      0.98,
      0.97,
      0.95,
      nose.alpha * (isChosen ? 1 : 0.75),
      0,
    ];
    data.push(
      ...point(1, 0),
      ...point(-0.8, -0.72),
      ...point(-0.42, 0),
      ...point(1, 0),
      ...point(-0.42, 0),
      ...point(-0.8, 0.72),
    );
  }

  function use(target: WebGLProgram, turn: Array<number>, light: Vector): void {
    const at = (name: string) => gl.getUniformLocation(target, name);
    gl.useProgram(target);
    gl.uniformMatrix3fv(at("turn"), false, turn);
    gl.uniform3fv(at("light"), light);
    gl.uniform2f(at("size"), canvas.width, canvas.height);
    gl.uniform2f(at("center"), camera.x * box.ratio, camera.y * box.ratio);
    gl.uniform1f(at("radius"), camera.zoom * box.ratio);
  }

  function draw(): void {
    const turn = rotation();
    const { departs, minutes } = chosen;
    const light = sun(departs + part * minutes * 60_000);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enableVertexAttribArray(0);

    use(ball, turn, light);
    gl.bindBuffer(gl.ARRAY_BUFFER, square);
    gl.vertexAttribPointer(0, 2, gl.SHORT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    use(dots, turn, light);
    const isCity = gl.getUniformLocation(dots, "isCity");
    gl.bindBuffer(gl.ARRAY_BUFFER, spots);
    gl.vertexAttribPointer(0, 2, gl.SHORT, false, 0, 0);
    gl.uniform1f(isCity, 0);
    gl.drawArrays(gl.POINTS, 0, land.length / 2);
    gl.uniform1f(isCity, 1);
    gl.drawArrays(gl.POINTS, land.length / 2, cities.length / 2);

    const data: Array<number> = [];
    for (const flight of flights)
      if (flight !== chosen || shown == null) route(flight, turn, data, false);
    if (shown != null) route(shown, turn, data, true);
    use(lines, turn, light);
    gl.bindBuffer(gl.ARRAY_BUFFER, strokes);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW);
    const color = gl.getAttribLocation(lines, "color");
    const across = gl.getAttribLocation(lines, "across");
    gl.enableVertexAttribArray(color);
    gl.enableVertexAttribArray(across);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 28, 0);
    gl.vertexAttribPointer(color, 4, gl.FLOAT, false, 28, 8);
    gl.vertexAttribPointer(across, 1, gl.FLOAT, false, 28, 24);
    gl.drawArrays(gl.TRIANGLES, 0, data.length / 7);
    gl.disableVertexAttribArray(color);
    gl.disableVertexAttribArray(across);
  }

  function frame(now: number): void {
    step(Math.min((now - before) / 1000, 0.05));
    before = now;
    if (box.width > 0) draw();
    request = requestAnimationFrame(frame);
  }

  new ResizeObserver(() => {
    box.width = canvas.clientWidth;
    box.height = canvas.clientHeight;
    box.ratio = Math.min(devicePixelRatio, 3);
    canvas.width = Math.round(box.width * box.ratio);
    canvas.height = Math.round(box.height * box.ratio);
    isSettled = false;
  }).observe(canvas);

  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(request);
    before = performance.now();
    if (entry?.isIntersecting === true) request = requestAnimationFrame(frame);
  }).observe(canvas);

  let held: PointerEvent | null = null;
  canvas.addEventListener("pointerdown", (event) => {
    canvas.setPointerCapture(event.pointerId);
    held = event;
  });
  canvas.addEventListener("pointermove", (event) => {
    if (held == null) return;
    const degrees = 60 / camera.zoom;
    const east = (event.clientX - held.clientX) * degrees;
    if (shown == null) camera.east -= east;
    else pull.east -= east;
    pull.north += (event.clientY - held.clientY) * degrees;
    held = event;
  });
  for (const type of ["pointerup", "pointercancel"])
    canvas.addEventListener(type, () => {
      held = null;
      pull.north = 0;
      pull.east = 0;
    });

  return {
    show(flight: Flight): void {
      if (flight !== shown) reveal = 0;
      shown = flight;
      chosen = flight;
    },
    rest(): void {
      shown = null;
    },
    move(next: number): void {
      part = next;
    },
  };
}
