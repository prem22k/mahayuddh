import { paintsOf, type Look } from "@/components/cover/scene";

/**
 * One cloth book as a real thing: two boards, a rounded spine and a block of
 * paper, turned in true perspective under one fixed light. Its cloth is the
 * photo of the real cover, so standing still and seen from the front it is the
 * same picture StampedCover draws.
 */

/** The cover's own size in the photo. Everything about a book is measured in these units. */
export const COVER = { width: 876, height: 1266 } as const;
/** How thick the visitor's book is. */
export const THICK = 226;
/** From the back of the spine to the groove the front board swings on. */
export const HINGE = 47;
const BOARD = 13;
/** How far the boards stand out past the paper. */
const SQUARE = 11;
const SHOULDER = 12;

export interface Pose {
  /** Where the middle of the book is, in CSS pixels of the canvas. */
  x: number;
  y: number;
  /** How far it stands out toward the reader, in CSS pixels. */
  z: number;
  /** CSS pixels for one unit of the book. */
  scale: number;
  /** Degrees. 90 shows the spine, 0 the front, 180 the back. */
  turn: number;
  /** Degrees the top comes toward the reader. */
  tip: number;
  /** Degrees it leans, clockwise. */
  roll: number;
  /** Degrees the front board is open, 0 to 180. */
  open: number;
  /** 1 while its neighbours stand close on both sides and keep the light off its edges. */
  tight: number;
  /** Slides the light along the foil. */
  glint: number;
  /** The soft shadow behind it: how far it is off what it lies on, in CSS pixels, and how dark. */
  lift: number;
  shade: number;
}

const STRIDE = 10;
const PART = { front: 0, back: 1, spine: 2, edge: 3, paper: 4, end: 5, page: 6 } as const;

/** Every corner of the book: place, which way it faces, where on the photo, which part, and whether it swings with the front board. */
function build(thick: number): Float32Array {
  const out: number[] = [];
  type V = [x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number];
  const tri = (part: number, swings: number, ...vs: V[]) => vs.forEach((v) => out.push(...v, part, swings));
  const quad = (part: number, swings: number, a: V, b: V, c: V, d: V) => tri(part, swings, a, b, c, a, c, d);
  const { width: W, height: H } = COVER;

  /** A flat sheet with round corners on the open side, as a ring of points. */
  const ring = (x0: number, y0: number, x1: number, y1: number, r: number, left: number) => {
    const pts: [number, number, number, number][] = [];
    const arc = (cx: number, cy: number, rad: number, from: number) => {
      const steps = rad > 20 ? 10 : 3;
      for (let i = 0; i <= steps; i++) {
        const a = ((from + (90 * i) / steps) * Math.PI) / 180;
        pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a), Math.cos(a), Math.sin(a)]);
      }
    };
    arc(x1 - r, y0 + r, r, -90);
    arc(x1 - r, y1 - r, r, 0);
    arc(x0 + left, y1 - left, left, 90);
    arc(x0 + left, y0 + left, left, 180);
    return pts;
  };
  const face = (part: number, swings: number, pts: number[][], z: number, nz: number) => {
    const mx = pts.reduce((n, p) => n + p[0], 0) / pts.length;
    const at = (x: number, y: number): V => [x, y, z, 0, 0, nz, x / W, y / H];
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length];
      tri(part, swings, at(mx, H / 2), at(p[0], p[1]), at(q[0], q[1]));
    });
  };
  const wall = (part: number, swings: number, pts: number[][], z0: number, z1: number) =>
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length];
      const at = (k: number[], z: number): V => [k[0], k[1], z, k[2], k[3], 0, k[0] / W, k[1] / H];
      quad(part, swings, at(p, z0), at(q, z0), at(q, z1), at(p, z1));
    });

  // The front board swings on its groove; the back one never opens here.
  const front = ring(HINGE, 0.6, W, H - 0.6, 42, 0.5);
  face(PART.front, 1, front, 0, 1);
  face(PART.end, 1, front, -BOARD, -1);
  wall(PART.edge, 1, front, 0, -BOARD);
  const back = ring(HINGE, 0.6, W, H - 0.6, 42, 0.5);
  face(PART.back, 0, back, -thick, -1);
  face(PART.end, 0, back, -thick + BOARD, 1);
  wall(PART.edge, 0, back, -thick + BOARD, -thick);

  // The spine, from the front groove round to the back one: a shoulder, a slow curve, a shoulder.
  const round: [x: number, z: number, nx: number, nz: number, part: number, u: number][] = [];
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * (Math.PI / 2);
    // Along the shoulder the photo of the front carries on.
    round.push([HINGE - Math.sin(a) * HINGE, -(1 - Math.cos(a)) * SHOULDER, -Math.sin(a) * 0.82, Math.cos(a) * 0.4 + 0.42, PART.front, 0]);
  }
  for (let i = 0; i <= 12; i++) {
    const s = i / 12;
    const z = -SHOULDER - s * (thick - SHOULDER * 2);
    const bow = Math.sin(s * Math.PI) * thick * 0.045;
    const lean = Math.cos(s * Math.PI) * 0.62;
    round.push([-bow, z, -Math.sqrt(1 - lean * lean), lean, PART.spine, 1 + z / thick]);
  }
  for (let i = 6; i >= 0; i--) {
    const a = (i / 6) * (Math.PI / 2);
    round.push([HINGE - Math.sin(a) * HINGE, -thick + (1 - Math.cos(a)) * SHOULDER, -Math.sin(a) * 0.82, -(Math.cos(a) * 0.4 + 0.42), PART.back, 0]);
  }
  for (let i = 1; i < round.length; i++) {
    const [a, b] = [round[i - 1], round[i]];
    if (a[4] !== b[4]) continue;
    const at = (k: (typeof round)[number], y: number): V => [k[0], y, k[1], k[2], 0, k[3], k[4] === PART.spine ? k[5] : k[0] / W, y / H];
    quad(a[4], 0, at(a, 0.6), at(b, 0.6), at(b, H - 0.6), at(a, H - 0.6));
  }

  // The paper: the first page, and the edges of all the others.
  const paper = ring(18, SQUARE, W - SQUARE, H - SQUARE, 38, 2);
  face(PART.page, 0, paper, -BOARD - 0.5, 1);
  wall(PART.paper, 0, paper, -BOARD - 0.5, -thick + BOARD);
  return new Float32Array(out);
}

const VERTEX = `#version 300 es
in vec3 p; in vec3 n; in vec2 t; in float part; in float swings;
uniform mat3 spin; uniform vec3 at, mid; uniform float size, open; uniform vec3 eye; uniform vec2 screen;
out vec3 face, spot, own; out vec2 uv; flat out int kind;
void main() {
  vec3 q = p, k = n;
  if (swings > .5) {
    float c = cos(open), s = sin(open);
    float x = q.x - ${HINGE}.;
    q.x = ${HINGE}. + x * c - q.z * s; q.z = x * s + q.z * c;
    k = vec3(k.x * c - k.z * s, k.y, k.x * s + k.z * c);
  }
  vec3 w = spin * (q - mid) * size + at;
  face = spin * k; spot = w; own = p; uv = t; kind = int(part + .5);
  float f = (eye.z - w.z) / eye.z;
  gl_Position = vec4((2. * eye.x / screen.x - 1.) * f + 2. * (w.x - eye.x) / screen.x, (1. - 2. * eye.y / screen.y) * f - 2. * (w.y - eye.y) / screen.y, -w.z / 6000. * f, f);
}`;

/** The cloth and the foil are press.ts's own sums, with a light that stays where it is while the book turns. */
const FRAGMENT = `#version 300 es
precision highp float;
in vec3 face, spot, own; in vec2 uv; flat in int kind;
uniform sampler2D photo, plate, spine, ramp;
uniform vec3 cloth, eye; uniform float light, tight, glint, thick; uniform vec2 rim, spineRim;
out vec4 color;

const vec3 SUN = vec3(-.455, -.565, .688);
const vec3 LAMP = vec3(.74, -.2, .642);

/** 1 for something that faces the reader. */
float day(vec3 n) { float d = max(0., dot(n, SUN) * .82 + .18); return .4 + .807 * d; }
float grain(float x) { return fract(sin(x * 127.1) * 43758.5453); }

vec3 pressed(vec3 n, vec3 v, float lum, vec3 here, vec3 before, vec3 after, vec2 q) {
  float lit = lum / 178.;
  vec3 c = cloth * pow(lit, 1.15 + (1. - light) * .55) + (1. - light) * 10. / 255. * (lit - .8);
  c *= (1. - .34 * here.g) * (1. - .45 * max(0., after.r - here.r));
  c += 60. / 255. * (max(0., before.r - here.r) + max(0., before.g - here.g)) * (.4 + light);
  float d = day(n);
  c *= d;
  // Cloth has a soft bloom where it turns away.
  c += cloth * pow(1. - abs(dot(n, v)), 4.) * .22 * d;
  vec3 r = reflect(-v, normalize(n));
  float t = .5 + ((q.x - 571.) * .55 + (q.y - 820.)) / 1500. + .03 * sin(q.x / 170. + q.y / 300.) + (lit - 1.) * .24 + glint + r.x * .62 + r.y * .3;
  vec3 foil = texture(ramp, vec2(fract(t), .5)).rgb * (.86 + .14 * lit) * (1. - .35 * max(0., here.r - before.r));
  foil *= mix(vec3(.62, .52, .46), vec3(1.), smoothstep(-.35, .8, r.z)) * mix(d, 1., .6);
  foil += vec3(1., .95, .8) * (pow(max(0., dot(r, LAMP)), 46.) * .85 + pow(max(0., dot(r, SUN)), 46.) * .6);
  return mix(c, foil, here.r);
}

/** Between its neighbours a spine is dark at both edges. */
float crowd() { return mix(1., mix(.34, 1., smoothstep(-2., 34., min(-own.z, own.z + thick))), tight); }

void main() {
  vec3 n = normalize(face);
  vec3 v = normalize(vec3(eye.xy, eye.z) - spot);
  vec3 c;
  if (kind == ${PART.front} || kind == ${PART.back}) {
    bool front = kind == ${PART.front};
    float lum = texture(photo, uv).r * 255.;
    // Where the plate begins in the photo, and how much of the photo it covers.
    vec2 at = (vec2(103., 333.) + uv * vec2(876., 1266.) - vec2(60., 290.)) / vec2(1020., 1510.);
    vec3 here = front ? texture(plate, at).rgb : vec3(0.);
    vec3 before = front ? texture(plate, at - rim).rgb : vec3(0.);
    vec3 after = front ? texture(plate, at + rim).rgb : vec3(0.);
    c = pressed(n, v, lum, here, before, after, vec2(103., 333.) + uv * vec2(876., 1266.));
  } else if (kind == ${PART.spine}) {
    float lum = texture(photo, vec2((260. + uv.x * thick) / 876., mix(.004, .996, uv.y))).r * 255.;
    // The cloth is folded over at the head and the foot.
    float cap = own.y < 633. ? own.y : 1266. - own.y;
    lum *= 1. - .3 * smoothstep(5., 0., cap) - .1 * (1. - smoothstep(0., 3., abs(cap - 17.)));
    lum += 14. * (1. - smoothstep(0., 3., abs(cap - 9.)));
    vec3 here = texture(spine, uv).rgb;
    c = pressed(n, v, lum, here, texture(spine, uv - spineRim).rgb, texture(spine, uv + spineRim).rgb, vec2(420. + uv.x * thick, 333. + own.y));
    c *= crowd();
  } else if (kind == ${PART.edge}) {
    float lum = texture(photo, vec2(.3 + own.z / 876., own.y / 1266.) + own.x / 876. * .2).r * 255.;
    c = cloth * pow(lum / 178., 1.3) * day(n);
  } else if (kind == ${PART.paper}) {
    // Leaf on leaf. Too far away to count, they melt into one tone.
    float leaf = own.z * .55;
    float blur = clamp(fwidth(leaf) * 1.4, 0., 1.);
    float line = mix(grain(floor(leaf)), .5, blur) * .16 + mix(grain(floor(leaf * .21)), .5, clamp(fwidth(leaf * .21), 0., 1.)) * .1;
    float deep = smoothstep(0., 16., min(-own.z - 13., own.z + thick - 13.));
    c = vec3(.985, .955, .885) * (.8 + line) * mix(.72, 1., deep) * day(n);
  } else {
    // Paper: the first page, or what is pasted inside the boards.
    c = (kind == ${PART.page} ? vec3(.969, .961, .935) : vec3(.945, .925, .88)) * mix(min(1., day(n) * 1.02), 1., .55);
    if (kind == ${PART.page}) c *= mix(.74, 1., smoothstep(10., 120., own.x));
  }
  color = vec4(min(c, vec3(1.)), 1.);
}`;

const SHADOW_VERTEX = `#version 300 es
in vec2 p; uniform vec4 box; uniform vec2 screen; uniform float blur; out vec2 at;
void main() {
  at = mix(box.xy - blur * 3., box.zw + blur * 3., p);
  gl_Position = vec4(at.x / screen.x * 2. - 1., 1. - at.y / screen.y * 2., 0., 1.);
}`;
/** A box with blurred edges, worked out exactly instead of blurred. */
const SHADOW_FRAGMENT = `#version 300 es
precision highp float;
in vec2 at; uniform vec4 box; uniform float blur, shade; out vec4 color;
vec2 soft(vec2 x) { vec2 s = sign(x), a = abs(x); x = 1. + (.278393 + (.230389 + .078108 * a * a) * a) * a; x *= x; return s - s / (x * x); }
void main() {
  vec2 e = .5 * (soft((at - box.xy) / blur) - soft((at - box.zw) / blur));
  color = vec4(vec3(.157, .133, .078), 1.) * e.x * e.y * shade;
}`;

export type Source = HTMLCanvasElement | HTMLImageElement;

export class Book3D {
  readonly canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram;
  private shadow: WebGLProgram;
  private where = new Map<string, WebGLUniformLocation | null>();
  private body: WebGLVertexArrayObject;
  private flat: WebGLVertexArrayObject;
  private corners = 0;
  private thick: number;

  static make(thick = THICK): Book3D | null {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) return null;
    try {
      return new Book3D(canvas, gl, thick);
    } catch {
      return null;
    }
  }

  private constructor(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext, thick: number) {
    this.canvas = canvas;
    this.gl = gl;
    this.thick = thick;
    this.program = this.link(VERTEX, FRAGMENT, ["p", "n", "t", "part", "swings"]);
    this.shadow = this.link(SHADOW_VERTEX, SHADOW_FRAGMENT, ["p"]);

    const mesh = build(thick);
    this.corners = mesh.length / STRIDE;
    this.body = gl.createVertexArray()!;
    gl.bindVertexArray(this.body);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
    let from = 0;
    [3, 3, 2, 1, 1].forEach((many, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, many, gl.FLOAT, false, STRIDE * 4, from * 4);
      from += many;
    });
    this.flat = gl.createVertexArray()!;
    gl.bindVertexArray(this.flat);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    gl.useProgram(this.program);
    ["photo", "plate", "spine", "ramp"].forEach((name, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(this.at(this.program, name), unit);
    });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  private link(vertex: string, fragment: string, names: string[]) {
    const { gl } = this;
    const program = gl.createProgram();
    for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(kind)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? "The book couldn't be drawn.");
      gl.attachShader(program, shader);
    }
    names.forEach((name, i) => gl.bindAttribLocation(program, i, name));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("The book couldn't be drawn.");
    return program;
  }

  private at(program: WebGLProgram, name: string) {
    const key = (program === this.program ? "" : "s:") + name;
    if (!this.where.has(key)) this.where.set(key, this.gl.getUniformLocation(program, name));
    return this.where.get(key)!;
  }

  private load(unit: number, source: Source) {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
    if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  }

  /** The photo of the cloth. */
  wear(photo: Source) {
    this.load(0, photo);
  }

  dye(look: Look) {
    const { gl } = this;
    const { cloth, light, ramp } = paintsOf(look);
    gl.useProgram(this.program);
    gl.activeTexture(gl.TEXTURE3);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 256, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, ramp);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.uniform3fv(this.at(this.program, "cloth"), cloth.map((c) => c / 255));
    gl.uniform1f(this.at(this.program, "light"), light);
  }

  /** The two plates, as paint.ts draws them: red where foil goes, green where the cloth is only pressed. */
  stamp({ front, spine }: { front?: HTMLCanvasElement; spine?: HTMLCanvasElement }) {
    const { gl } = this;
    gl.useProgram(this.program);
    if (front) {
      this.load(1, front);
      gl.uniform2f(this.at(this.program, "rim"), 2 / 1020, 2 / 1510);
    }
    if (spine) {
      this.load(2, spine);
      gl.uniform2f(this.at(this.program, "spineRim"), 2 / this.thick, 2 / COVER.height);
    }
  }

  /** `width` and `height` are the canvas in CSS pixels. */
  fit(width: number, height: number, dense: number) {
    const [w, h] = [Math.round(width * dense), Math.round(height * dense)];
    if (this.canvas.width !== w || this.canvas.height !== h) Object.assign(this.canvas, { width: w, height: h });
  }

  clear() {
    this.gl.clearColor(0, 0, 0, 0);
    this.gl.clearDepth(1);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
  }

  draw(pose: Pose, width: number, height: number, eye = { x: width / 2, y: height / 2, far: 1300 }) {
    const { gl, program } = this;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    this.clear();
    const rad = Math.PI / 180;
    const [ct, st, cp, sp, cr, sr] = [Math.cos(pose.turn * rad), Math.sin(pose.turn * rad), Math.cos(-pose.tip * rad), Math.sin(-pose.tip * rad), Math.cos(pose.roll * rad), Math.sin(pose.roll * rad)];
    // Turn, then tip, then lean: written column by column.
    const col = (x: number, y: number, z: number) => {
      const [x1, z1] = [x * ct + z * st, -x * st + z * ct];
      const [y2, z2] = [y * cp - z1 * sp, y * sp + z1 * cp];
      return [x1 * cr - y2 * sr, x1 * sr + y2 * cr, z2];
    };

    if (pose.shade > 0) {
      const half = ((Math.abs(ct) * COVER.width + Math.abs(st) * this.thick) / 2) * pose.scale;
      const tall = (COVER.height / 2) * pose.scale;
      const blur = 5 + pose.lift * 0.55;
      const [dx, dy] = [2 + pose.lift * 0.32, 4 + pose.lift * 0.5];
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(this.shadow);
      gl.bindVertexArray(this.flat);
      gl.uniform4f(this.at(this.shadow, "box"), pose.x - half + dx, pose.y - tall + dy, pose.x + half + dx, pose.y + tall + dy);
      gl.uniform2f(this.at(this.shadow, "screen"), width, height);
      gl.uniform1f(this.at(this.shadow, "blur"), blur);
      gl.uniform1f(this.at(this.shadow, "shade"), pose.shade);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.useProgram(program);
    gl.bindVertexArray(this.body);
    gl.uniformMatrix3fv(this.at(program, "spin"), false, [...col(1, 0, 0), ...col(0, 1, 0), ...col(0, 0, 1)]);
    gl.uniform3f(this.at(program, "at"), pose.x, pose.y, pose.z);
    gl.uniform3f(this.at(program, "mid"), COVER.width / 2, COVER.height / 2, -this.thick / 2);
    gl.uniform1f(this.at(program, "size"), pose.scale);
    gl.uniform1f(this.at(program, "open"), pose.open * rad);
    gl.uniform3f(this.at(program, "eye"), eye.x, eye.y, eye.far);
    gl.uniform2f(this.at(program, "screen"), width, height);
    gl.uniform1f(this.at(program, "tight"), pose.tight);
    gl.uniform1f(this.at(program, "glint"), pose.glint);
    gl.uniform1f(this.at(program, "thick"), this.thick);
    gl.drawArrays(gl.TRIANGLES, 0, this.corners);
  }
}

export const REST: Pose = { x: 0, y: 0, z: 0, scale: 1, turn: 90, tip: 0, roll: 0, open: 0, tight: 0, glint: 0, lift: 0, shade: 0 };
