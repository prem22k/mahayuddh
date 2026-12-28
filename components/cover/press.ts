import { isBlank } from "@/components/cards/photo";
import { reportFailure } from "@/lib/posthog/failures";
import { stampCover } from "./stamp";
import { CASE, CLOTH_LUM, PAGES, paintsOf, PHOTO, RIBBON, SHADOW_LUM, TABLE_LUM, VIEWS, type Look, type View } from "./scene";

const f = (n: number) => (Number.isInteger(n) ? `${n}.` : `${n}`);
const box = (b: readonly number[]) => `vec4(${b.slice(0, 4).map(f)}), vec2(${b.slice(4).map(f)})`;
const bend = (b: readonly number[]) => `(${f(b[0])} + ${f(b[1])} * d + ${f(b[2])} * d * d)`;

const VERTEX = `attribute vec2 p; varying vec2 v; void main() { v = p * vec2(.5, -.5) + .5; gl_Position = vec4(p, 0., 1.); }`;

/** stamp.ts, for the graphics chip: change both together. */
const FRAGMENT = `
precision highp float;
varying vec2 v;
uniform sampler2D photo, plate, ramp;
uniform vec2 from, span, rim;
uniform vec3 cloth, table, ribbon, print;
uniform float light, tilt, bare;

float inside(vec2 p, vec4 b, vec2 corner) {
  float r = p.x > (b.x + b.z) / 2. ? corner.y : corner.x;
  return clamp(r - distance(p, clamp(p, b.xy + r, b.zw - r)) + .5, 0., 1.);
}

void main() {
  vec2 p = from + v * span;
  float lum = texture2D(photo, v).r * 255.;
  float onCase = inside(p, ${box(CASE)});
  vec3 pressed = texture2D(plate, v).rgb;

  vec3 around = table * lum / ${f(TABLE_LUM)} * .95;
  float leaf = inside(p, ${box(PAGES)});
  around = mix(around, vec3(244., 236., 219.) / 255. * lum / 205., leaf);
  float d = p.y - ${f(RIBBON.top)};
  float along = d - (p.x - ${f(RIBBON.left[0])}) * ${f(RIBBON.slope)};
  float on = clamp(p.x - ${bend(RIBBON.left)} + .5, 0., 1.) * clamp(${bend(RIBBON.right)} - p.x + .5, 0., 1.)
    * clamp(d + .5, 0., 1.) * clamp(${f(RIBBON.end - RIBBON.top)} - along + .5, 0., 1.);
  around = mix(around, ribbon * lum / 222., on);
  around = mix(around, print, pressed.b);

  float lit = lum / ${f(CLOTH_LUM)};
  vec3 before = texture2D(plate, v - rim).rgb;
  vec3 after = texture2D(plate, v + rim).rgb;
  vec3 c = cloth * pow(lit, 1.15 + (1. - light) * .55) + (1. - light) * 10. / 255. * (lit - .8);
  c *= (1. - .34 * pressed.g) * (1. - .45 * max(0., after.r - pressed.r));
  c += 60. / 255. * (max(0., before.r - pressed.r) + max(0., before.g - pressed.g)) * (.4 + light);
  float t = .5 + ((p.x - 571.) * .55 + (p.y - 820.)) / 1500. + .03 * sin(p.x / 170. + p.y / 300.) + (lit - 1.) * .24 + tilt;
  vec3 foil = texture2D(ramp, vec2(fract(t), .5)).rgb * (.86 + .14 * lit) * (1. - .35 * max(0., pressed.r - before.r));
  c = mix(c, foil, pressed.r);

  float seen = max(onCase, max(leaf, on));
  float shade = clamp(1. - lum / ${f(SHADOW_LUM)}, 0., 1.) * clamp((${f(PHOTO.width)} - p.x) / 80., 0., 1.);
  gl_FragColor = vec4(mix(around, c, onCase) * mix(1., seen, bare), mix(1., seen + (1. - seen) * shade, bare));
}`;

export interface Job {
  /** The photo cut to the view, and the plate, both exactly as large as the picture. */
  photo: HTMLCanvasElement;
  plate: HTMLCanvasElement;
  view: View;
  look: Look;
  /** Slides the light along the foil; 0 is how a saved picture looks. */
  tilt: number;
}

function start() {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { antialias: false, depth: false, stencil: false });
  // Old phones without exact numbers would draw the edges in steps.
  if (!gl || !gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT)?.precision) return null;

  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(kind);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "p");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const at = (name: string) => gl.getUniformLocation(program, name);
  ["photo", "plate", "ramp"].forEach((name, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.uniform1i(at(name), unit);
  });
  let lastPhoto: HTMLCanvasElement | null = null;
  let lastPlate: HTMLCanvasElement | null = null;

  return {
    canvas,
    lost: () => gl.isContextLost(),
    print({ photo, plate, view, look, tilt }: Job, fresh: boolean) {
      const { width, height, scale, x, y } = VIEWS[view];
      if (canvas.width !== photo.width || canvas.height !== photo.height) {
        canvas.width = photo.width;
        canvas.height = photo.height;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (lastPhoto !== photo) {
        gl.activeTexture(gl.TEXTURE0);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, photo);
        lastPhoto = photo;
      }
      if (fresh || lastPlate !== plate) {
        gl.activeTexture(gl.TEXTURE1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, plate);
        lastPlate = plate;
      }
      const paints = paintsOf(look);
      gl.activeTexture(gl.TEXTURE2);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 256, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, paints.ramp);
      for (const name of ["cloth", "table", "ribbon", "print"] as const) gl.uniform3fv(at(name), paints[name].map((n) => n / 255));
      gl.uniform1f(at("light"), paints.light);
      gl.uniform1f(at("tilt"), tilt);
      gl.uniform1f(at("bare"), view === "book" ? 1 : 0);
      gl.uniform2f(at("from"), x, y);
      gl.uniform2f(at("span"), width / scale, height / scale);
      const rim = Math.max(1, (2 * scale * canvas.width) / width);
      gl.uniform2f(at("rim"), rim / canvas.width, rim / canvas.height);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}

/** One press for the whole page: a browser gives out only a few, and a shelf of books would use them up. */
let press: ReturnType<typeof start> | undefined;
/** Whether that press has been seen to print something. */
let proven = false;

/** Stamps a cover onto `target`, which must already have the picture's size. `fresh` when the plate was repainted. */
export function printCover(target: HTMLCanvasElement, job: Job, fresh: boolean) {
  const ctx = target.getContext("2d");
  if (!ctx) return;
  // A phone may take the chip away while the page is hidden.
  if (press === undefined || press?.lost()) {
    press = start();
    proven = false;
  }
  if (press) {
    press.print(job, fresh);
    ctx.clearRect(0, 0, target.width, target.height);
    ctx.drawImage(press.canvas, 0, 0);
    proven ||= !isBlank(target);
    if (proven) return;
    // Some chips take the work and print nothing. The slow way below always does.
    reportFailure("The graphics chip printed an empty cover");
    press = null;
  }
  const { width, height } = target;
  const pixels = (c: HTMLCanvasElement) => ({ data: c.getContext("2d")!.getImageData(0, 0, width, height).data, step: 4 });
  const image = ctx.createImageData(width, height);
  image.data.set(stampCover(pixels(job.photo), pixels(job.plate), width, height, job.view, job.look));
  ctx.putImageData(image, 0, 0);
}
