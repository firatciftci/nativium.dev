<script lang="ts">
  import type { Attachment } from "svelte/attachments";
  import { on } from "svelte/events";

  const VERTEX = `
    attribute vec2 spot;
    void main() { gl_Position = vec4(spot, 0.0, 1.0); }`;

  const FRAGMENT = `
    precision highp float;
    uniform vec2 size;
    uniform float time;
    const float TURN = 6.2831853;

    vec3 sheen(vec3 dark, vec3 base, vec3 light, float wave) {
      return wave < 0.0 ? mix(base, dark, -wave) : mix(base, light, wave * wave);
    }

    void main() {
      vec2 at = gl_FragCoord.xy / size;
      float wide = size.x / size.y;
      vec2 point = (at - vec2(0.6, -0.54)) * vec2(wide, 1.0) / max(wide, 0.9) * 0.95;
      vec2 far = pow(abs(point), vec2(3.2));
      float radius = pow(far.x + far.y, 1.0 / 3.2);
      float angle = atan(point.y, point.x);
      float across = (radius - 0.36) / 0.92;
      float phase = angle + 0.94 - 0.22 * sin(time * 0.16);
      float turned = fract(phase / TURN) * 2.0;
      float isFlipped = step(1.0, turned);
      float crease = 0.5 + 0.5 * cos(fract(turned) * TURN * 0.5);
      float side = across - crease;
      float soft = 0.0035;

      vec3 green = sheen(vec3(0.06, 0.22, 0.18), vec3(0.12, 0.45, 0.37), vec3(0.36, 0.76, 0.67), sin(angle * 2.0 + across * 1.3 + 0.6 + time * 0.07));
      vec3 copper = sheen(vec3(0.42, 0.16, 0.06), vec3(0.84, 0.44, 0.26), vec3(1.0, 0.75, 0.6), sin(angle * 2.0 - across * 1.1 + 2.4 + time * 0.07));
      vec3 outer = mix(green, copper, isFlipped);
      vec3 inner = mix(copper, green, isFlipped);
      float lift = sin(fract(turned) * TURN * 0.5);
      outer *= 1.0 - 0.7 * lift * exp(-max(side, 0.0) * 7.0);
      inner *= 1.0 + 0.35 * lift * exp(min(side, 0.0) * 5.0);
      vec3 color = mix(inner, outer, smoothstep(-soft, soft, side));

      float band = smoothstep(-soft, soft, across) * (1.0 - smoothstep(0.35, 1.15, across));
      float fade = smoothstep(0.0, 0.3, at.y) * smoothstep(0.0, 0.1, 1.0 - at.y);
      color *= band * fade * 0.17;
      float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
      gl_FragColor = vec4(color + (grain - 0.5) / 255.0, 0.0);
    }`;

  const draw: Attachment<HTMLCanvasElement> = (canvas) => {
    const gl = canvas.getContext("webgl", { antialias: false });
    if (gl == null) return;
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type);
      if (shader == null) return;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const spot = gl.getAttribLocation(program, "spot");
    gl.enableVertexAttribArray(spot);
    gl.vertexAttribPointer(spot, 2, gl.FLOAT, false, 0, 0);
    const size = gl.getUniformLocation(program, "size");
    const time = gl.getUniformLocation(program, "time");

    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let isVisible = false;
    let request = 0;
    let before = 0;

    function paint(now: number): void {
      gl?.uniform2f(size, canvas.width, canvas.height);
      gl?.uniform1f(time, now / 1000);
      gl?.viewport(0, 0, canvas.width, canvas.height);
      gl?.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function frame(now: number): void {
      if (now - before > 30) {
        before = now;
        paint(now);
      }
      request = requestAnimationFrame(frame);
    }

    function update(): void {
      cancelAnimationFrame(request);
      if (calm.matches) paint(0);
      else if (isVisible) request = requestAnimationFrame(frame);
    }

    const resize = new ResizeObserver(() => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      paint(calm.matches ? 0 : performance.now());
    });
    const watch = new IntersectionObserver(([entry]) => {
      isVisible = entry?.isIntersecting === true;
      update();
    });
    resize.observe(canvas);
    watch.observe(canvas);
    const leave = on(calm, "change", update);

    return () => {
      cancelAnimationFrame(request);
      resize.disconnect();
      watch.disconnect();
      leave();
    };
  };
</script>

<canvas
  {@attach draw}
  aria-hidden="true"
  class="pointer-events-none absolute inset-s-[calc(50%-50vw)] -inset-bs-18 -z-10 block-[calc(100%+4.5rem)] inline-screen"
></canvas>
