export const VERTEX = `#version 300 es
precision highp float;

in vec2 cell;

uniform mat4 view;
uniform vec3 eye;
uniform float count;
uniform float segments;
uniform float isNative;
uniform float time;
uniform float spin;
uniform float calm;
uniform float thick;
uniform float pixel;
uniform float span;
uniform float drawn;
uniform vec3 touch;

out vec3 world;
out vec3 thread;
out vec3 normal;
out float side;
out float lane;
out vec2 plane;
out float glow;
out float coverage;

const float PI = 3.14159265359;

vec3 hash3(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx) * 2.0 - 1.0;
}

float noise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(
    mix(
      mix(dot(hash3(i), f), dot(hash3(i + vec3(1, 0, 0)), f - vec3(1, 0, 0)), u.x),
      mix(dot(hash3(i + vec3(0, 1, 0)), f - vec3(0, 1, 0)), dot(hash3(i + vec3(1, 1, 0)), f - vec3(1, 1, 0)), u.x),
      u.y
    ),
    mix(
      mix(dot(hash3(i + vec3(0, 0, 1)), f - vec3(0, 0, 1)), dot(hash3(i + vec3(1, 0, 1)), f - vec3(1, 0, 1)), u.x),
      mix(dot(hash3(i + vec3(0, 1, 1)), f - vec3(0, 1, 1)), dot(hash3(i + vec3(1, 1, 1)), f - vec3(1, 1, 1)), u.x),
      u.y
    ),
    u.z
  );
}

vec3 flow(vec3 p) {
  float t = time;
  vec2 q = p.xy;
  float swell = noise(vec3(q * 0.55, t * 0.12));
  float ridge = noise(vec3(q.x * 0.9 + q.y * 0.5, q.y * 0.5 - q.x * 0.28, t * 0.1 + 12.0));
  p.z += calm * (swell * 0.95 + ridge * 0.75);
  p.xy += calm * 0.55 * vec2(noise(vec3(q * 0.4 + 30.0, t * 0.1)), noise(vec3(q * 0.4 + 60.0, t * 0.1)));
  vec2 away = p.xy - touch.xy;
  p.z += touch.z * exp(-dot(away, away) * 1.8);
  return p;
}

vec3 strand(float across, float s, out vec2 flat_) {
  float x = (s - 0.5) * 2.0 * span;
  float far = abs(x);
  float sign_ = isNative > 0.5 ? 1.0 : -1.0;
  float out_ = smoothstep(1.0, span, far);
  float free = smoothstep(1.0, span * 0.8, far);
  free *= free;
  float own = across * 7.0 + isNative * 40.0 + (x < 0.0 ? 0.0 : 90.0);
  float sway = sin(time * 0.21 + isNative * 2.1 + x * 0.4);
  float turn = (x < 0.0 ? 1.0 : -1.0) * out_ * (2.0 + 0.35 * sway) * sign_;
  float bend = (x < 0.0 ? 1.0 : -0.55) * out_ * out_ * 2.3 * sign_;
  float lift = out_ * sin(x * 0.9 + time * 0.17 + isNative * 1.7) * 0.6;
  float wide = mix(1.0, x < 0.0 ? 1.5 : 2.1, smoothstep(1.0, span, far));
  float y = across * wide;
  vec2 stray = vec2(
    noise(vec3(own, x * 0.55, time * 0.1)) + 0.35 * noise(vec3(own * 4.0, x * 0.9, time * 0.12 + 5.0)),
    noise(vec3(own + 20.0, x * 0.5, time * 0.1)) + 0.35 * noise(vec3(own * 4.0 + 20.0, x * 0.9, time * 0.12))
  ) * free * vec2(2.6, 2.2);
  vec3 p = vec3(x, y * cos(turn) + bend + stray.x, y * sin(turn) + lift + stray.y);
  flat_ = vec2(x, y);
  if (isNative > 0.5) {
    p = vec3(p.y, p.x, p.z);
    flat_ = flat_.yx;
  }
  float a = spin;
  p.xy = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.xy;
  return flow(p);
}

float hash(float n) {
  return fract(sin(n * 127.1) * 43758.5453);
}

void main() {
  float index = float(gl_InstanceID);
  float across = (index + 0.5) / count * 2.0 - 1.0;
  float front = clamp(drawn * 1.5 - hash(index * 5.3 + isNative) * 0.5, 0.0, 1.0);
  float s = isNative > 0.5 ? max(cell.x, 1.0 - front) : min(cell.x, front);
  float step_ = 1.0 / segments;
  vec2 spare;
  vec3 point = strand(across, s, plane);
  vec3 along = normalize(strand(across, s + step_, spare) - strand(across, s - step_, spare));
  vec3 beside = strand(across + 0.02, s, spare) - strand(across - 0.02, s, spare);
  normal = normalize(cross(along, beside)) * (isNative > 0.5 ? -1.0 : 1.0);

  vec3 toEye = eye - point;
  float least = pixel * length(toEye) * 0.55;
  float width = thick;
  coverage = min(width / least, 1.0);
  width = max(width, least);
  world = point + normalize(cross(along, toEye)) * cell.y * width;
  thread = along;
  side = cell.y;
  lane = index;
  glow = 0.78 + 0.44 * hash(index * 3.1 + isNative * 17.0);
  gl_Position = view * vec4(world, 1.0);
}
`;

export const FRAGMENT = `#version 300 es
precision highp float;

in vec3 world;
in vec3 thread;
in vec3 normal;
in float side;
in float lane;
in vec2 plane;
in float glow;
in float coverage;

uniform vec3 eye;
uniform vec3 tint;
uniform vec3 tip;
uniform float isNative;
uniform float count;
uniform float other;
uniform float thick;
uniform float fade;

out vec4 color;

const float PI = 3.14159265359;

vec3 toLinear(vec3 c) {
  return pow(c, vec3(2.2));
}

float gloss(vec3 t, vec3 toEye, vec3 toLight, float tight) {
  vec3 halfway = normalize(toEye + toLight);
  float along = dot(t, halfway);
  return pow(max(1.0 - along * along, 0.0), tight);
}

void main() {
  float crossing = (isNative > 0.5 ? plane.y : plane.x);
  float woven = step(abs(crossing), 1.0);
  float at = (crossing * 0.5 + 0.5) * other - 0.5;
  float near = floor(at + 0.5);
  float parity = mod(lane + near + isNative, 2.0);
  float away = abs(at - near) * 2.0 / other;
  float shade = 1.0;
  if (woven > 0.5) {
    if (parity > 0.5 && away < thick) discard;
    float arch = cos((at - near) * PI);
    shade = parity > 0.5 ? 0.45 + 0.55 * smoothstep(thick, 1.0 / other, away) : 0.75 + 0.35 * arch;
  }

  vec3 toEye = normalize(eye - world);
  vec3 t = normalize(thread);
  vec3 n = normalize(normal);
  if (dot(n, toEye) < 0.0) n = -n;
  vec3 key = normalize(vec3(-0.35, 0.8, 0.5));
  vec3 back = normalize(vec3(0.9, 0.1, 0.1));
  float faces = smoothstep(-0.35, 0.9, dot(n, key));
  float round_ = sqrt(max(1.0 - side * side * 0.9, 0.0));

  vec3 base = toLinear(tint);
  vec3 light = base * (0.035 + 0.34 * gloss(t, toEye, key, 7.0) * faces);
  light += mix(base, toLinear(tip), 0.7) * gloss(t, toEye, key, 70.0) * faces * 1.6;
  light += base * gloss(t, toEye, back, 24.0) * 0.45;
  light *= glow * round_ * shade * coverage * fade;
  light = light / (1.0 + max(max(light.r, light.g), light.b) * 0.2);
  color = vec4(pow(max(light, 0.0), vec3(1.0 / 2.2)), 1.0);
}
`;
