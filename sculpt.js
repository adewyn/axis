// The Appearance Station's portraits: each race is a 3D sculpture described in math, lit like a studio photo,
// and drawn once by the graphics chip into a picture. The races themselves live in races3d.js.
// If a device can't do this, looks.js falls back to the flat drawings in faces.js.
window.AXIS_SCULPT = (() => {
  const SCENES = { Nebula: ['#5a3fd0', '#0e0a2c', '#ff6fc4', '#8fa4ff'], Ember: ['#c4501f', '#1d090c', '#ffb443', '#ff8a5c'], Ocean: ['#15809c', '#04161f', '#4ff0d8', '#6fd8ff'], Jungle: ['#3f8a3c', '#07170f', '#d8f06a', '#8fe88a'], Steel: ['#8093a8', '#141b24', '#dcecff', '#bcd4f0'], Rose: ['#b53a6c', '#1f0817', '#ffc79a', '#ff93bd'] };
  const LISTS = {
    jaw: ['Balanced', 'Soft', 'Angular', 'Round'], hair: ['Bald', 'Buzzed', 'Short', 'Swept', 'Wavy', 'Bob', 'Long', 'Curly', 'Afro', 'Bun', 'Braids', 'Mohawk', 'Finger waves', 'Set curls'], beard: ['None', 'Stubble', 'Mustache', 'Goatee', 'Beard'],
    head: ['Tall', 'Wide', 'Heart'], horns: ['None', 'Swept', 'Short', 'Tall', 'Ram'], cap: ['Round', 'Wide', 'Bell', 'Shaggy', 'Tall'], shape: ['Smooth', 'Sculpted', 'Cracked', 'Melting'], fins: ['None', 'Fanned', 'Small', 'Torn'],
    wear: ['Traveler', 'Formal', 'Work jacket', 'Hoodie', 'Robes', 'Armor', 'Hemp tunic', 'Suspenders', 'Evening gown', 'Fur coat'], extra: ['None', 'Glasses', 'Visor', 'Earrings', 'Eye patch', 'Scar', 'Hat'], mood: ['Calm', 'Smile', 'Smirk', 'Stern'],
  };

  const HEAD = `#version 300 es
precision highp float; precision highp int;
out vec4 O;
uniform vec2 uRes; uniform vec4 uCam;                 // camera: centre y, height shown, head turn, head tilt
uniform float uMan, uYoung, uAge, uShut, uW;                        // age 0-1, eyes shut 0-1, shoulder width
uniform int uJaw, uHairS, uBeard, uMark, uForm, uMood, uWear, uExtra;
uniform vec3 uSkin, uHair, uEye, uCloth, uCap, sA, sB, sC, sD;
const float PI = 3.14159265;
float gL;                                             // which side of the face, -1 or 1
float hash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float fbm(vec3 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
float ell(vec3 p, vec3 r) { float k0 = length(p / r), k1 = length(p / (r * r)); return k0 * (k0 - 1.) / k1; }
float cone(vec3 p, vec3 a, vec3 b, float r1, float r2) { vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.); return length(pa - ba * h) - mix(r1, r2, h); }
float box(vec3 p, vec3 b, float r) { vec3 q = abs(p) - b; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
vec2 U(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
// Distance to a curved tube, and how far along it (0-1).
vec2 tube(vec3 p, vec3 A, vec3 B, vec3 Cc) {
  vec3 a = B - A, b = A - 2. * B + Cc, c = a * 2., d = A - p; float kk = 1. / max(dot(b, b), 1e-5), kx = kk * dot(a, b), ky = kk * (2. * dot(a, a) + dot(d, b)) / 3., kz = kk * dot(d, a), pp = ky - kx * kx, q = kx * (2. * kx * kx - 3. * ky) + kz, h = q * q + 4. * pp * pp * pp; vec2 res;
  if (h >= 0.) { h = sqrt(h); vec2 x = (vec2(h, -h) - q) / 2., uv = sign(x) * pow(abs(x), vec2(1. / 3.)); float t = clamp(uv.x + uv.y - kx, 0., 1.); vec3 e = d + (c + b * t) * t; res = vec2(length(e), t); }
  else { float z = sqrt(-pp), v = acos(clamp(q / (pp * z * 2.), -1., 1.)) / 3., m = cos(v), n = sin(v) * 1.732050808; vec2 t = clamp(vec2(m + m, -n - m) * z - kx, 0., 1.); vec3 e = d + (c + b * t.x) * t.x, f = d + (c + b * t.y) * t.y; float x = dot(e, e), y = dot(f, f); res = x < y ? vec2(sqrt(x), t.x) : vec2(sqrt(y), t.y); }
  return res;
}
// Cells: distance to the nearest cell centre, to the border, and a random number for the cell.
vec3 cells(vec2 x) { vec2 n = floor(x), f = fract(x), mr; float md = 8., id = 0.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(i, j); vec3 k = vec3(n + g, 3.1); vec2 r = g + .5 + .36 * vec2(hash(k) - .5, hash(k + 9.7) - .5) * 2. - f; float d = dot(r, r); if (d < md) { md = d; mr = r; id = hash(k + 4.4); } }
  float bd = 8.; for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) { vec2 g = vec2(i, j); vec3 k = vec3(n + g, 3.1); vec2 r = g + .5 + .36 * vec2(hash(k) - .5, hash(k + 9.7) - .5) * 2. - f; if (dot(mr - r, mr - r) > 1e-4) bd = min(bd, dot(.5 * (mr + r), normalize(r - mr))); } return vec3(sqrt(md), bd, id); }
vec3 turned(vec3 p) { vec3 v = p - vec3(0, -1., -.2); v.xz = rot(uCam.z) * v.xz; v.yz = rot(uCam.w) * v.yz; return v + vec3(0, -1., -.2); }
// The young have bigger eyes, a shorter face, and a small body. The old have uYoung = 0 and get creases instead.
vec3 toHead(vec3 p) { vec3 h = turned(p); h.x *= 1. + .075 * uMan; if (uYoung > 0.) { h.y = h.y < 0. ? h.y * (1. + .16 * uYoung) : h.y; h.z = h.z > .2 ? .2 + (h.z - .2) * (1. + SNUB * uYoung) : h.z; vec3 e = vec3(h.x < 0. ? -EYE.x : EYE.x, EYE.yz), d = h - e; h = e + d * (1. - .32 * uYoung * exp(-dot(d, d) / (EYER * EYER * 3.4))); } return h; }
float small() { return mix(1., .72, uYoung); }
vec3 toBody(vec3 p) { vec3 c = vec3(0, -1.3, -.2); return (p - c) / small() + c; }
vec3 lookDir(vec3 e) { vec3 c = turned(vec3(0, uCam.x + .3, 9.)), d = normalize(c - e); float a = clamp(atan(d.x, d.z), -.8, .8); return vec3(sin(a) * length(d.xz), d.y, cos(a) * length(d.xz)); }
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
struct Mat { vec3 c; float rough, spec, metal, sss; vec3 glow; };
`;

  // Shoulders, neck, and the outfits, shared by every race.
  const BODY = `
float neckD(vec3 p) { return cone(p, vec3(0, -.62, -.16), vec3(0, -1.95, -.36), NECK, NECK * 1.18); }
float bust(vec3 p) {
  vec3 q = vec3(abs(p.x), p.yz); float d = ell(p - vec3(0, -3.1, -.25), vec3(.98 * uW, 1.32, .72));
  d = smin(d, cone(q, vec3(.1, -2., -.32), vec3(uW, -2.36, -.36), .4, .45), .35);
  d = smin(d, cone(q, vec3(uW, -2.42, -.36), vec3(uW + .16, -3.7, -.3), .44, .36), .22);
  return smin(d, cone(q, vec3(.16, -1.5, -.4), vec3(.7 * uW, -2.12, -.42), .2, .24), .3);
}
float folds(vec3 p) { return .028 * sin(p.x * 9. + 3. * noise(p * 2.) + p.y * 2.) * noise(p * 1.7 + 3.) + .03 * (fbm(p * vec3(3., 1.6, 3.)) - .5); }
float vee(vec3 p, float w, float y) { return abs(p.x) - w * clamp((p.y + y) / (y - 1.45), 0., 1.6); }  // the opening of a jacket
vec2 wear(vec3 p) {
  float b = bust(p); if (b > .6) return vec2(b - .35, 4.);
  float f = folds(p), n = neckD(p), hole = ell(p - vec3(0, -1.42, -.12), vec3(NECK + .16, .5, NECK + .24)); vec2 r;
  if (uWear == 0) {
    r = vec2(smax(b - .085 + f * 1.5, -hole, .06), 4.);
    vec3 s = p - vec3(0, -1.62, -.2); s.y += s.z * .28; float a = atan(s.x, s.z), rad = NECK + .17, w = .012 * sin(s.y * 34. + a * 2.5 + 3. * noise(vec3(sin(a) * 2., cos(a) * 2., s.y * 2.))) + .03 * noise(vec3(sin(a) * 2.6, s.y * 3., cos(a) * 2.6));
    float t1 = length(vec2(length(s.xz) - rad, (s.y - .1 - .05 * sin(a * 2.)) * .95)) - .135 - w, t2 = length(vec2(length(s.xz) - rad - .1, (s.y + .13 + .05 * sin(a * 3. + 1.)) * .9)) - .15 - w;
    r = U(r, vec2(smin(t1, t2, .03), 5.));
    vec3 g = p - vec3(.0, -2.12, .43); g.yz = rot(-.35) * g.yz; r = U(r, vec2(max(length(g.xy) - .115, abs(g.z) - .03) - .012, 15.)); r = U(r, vec2(ell(g - vec3(0, 0, .03), vec3(.07, .07, .05)), 8.));
  } else if (uWear == 1) {
    float v = vee(p, .5, 3.1), front = step(-.3, p.z); r = vec2(smax(b - .02, -hole, .03), 7.);
    float jk = b - .075 + f * .8; jk = smax(jk, -max(v, -p.z - .3), .03); r = U(r, vec2(smax(jk, -hole, .05), 4.));
    float lap = max(max(b - .115, -v - .005), v - .27 + .12 * smoothstep(-2.25, -2.2, p.y) * step(p.y, -2.15)); lap = max(lap, -p.z - .2); r = U(r, vec2(smax(lap, -hole, .03), 4.5));
    float tie = max(b - .085, abs(p.x) - .075 - .06 * smoothstep(-2., -2.9, p.y)); tie = min(tie, box(p - vec3(0, -1.83, .3), vec3(.055, .06, .03), .035)); r = U(r, vec2(max(tie, -p.z), 5.));
    vec3 c = p - vec3(0, -1.6, -.2); c.y += c.z * .35; float col = max(abs(length(c.xz) - NECK - .1 + c.y * .22) - .02, abs(c.y) - .17); col = max(col, -(abs(p.x) - .02 - .5 * max(-c.y + .03, 0.)) * step(0., p.z)); r = U(r, vec2(col - .008, 7.));
  } else if (uWear == 2) {
    float v = abs(p.x) - .2 - .1 * smoothstep(-2.6, -1.7, p.y); r = vec2(smax(b - .02 + f * .5, -hole, .03), 7.5); r = U(r, vec2(max(length(vec2(length(p.xz + vec2(0, .2)) - NECK - .06, p.y + 1.7 + (p.z + .2) * .35)) - .03, -1.), 7.5));
    float jk = b - .09 + f * 1.2; vec3 q = vec3(abs(p.x), p.yz); float seam = smoothstep(.012, .0, abs(abs(v - .06) - .0)) + smoothstep(.012, 0., abs(max(abs(q.x - .68 * uW) - .2, abs(p.y + 2.72) - .2))) + smoothstep(.01, 0., abs(p.y + 2.6)) * step(abs(q.x - .68 * uW), .2);
    jk += .012 * seam; jk = smax(jk, -max(v, -p.z - .3), .03); r = U(r, vec2(smax(jk, -hole, .05), 4.));
    vec3 c = p - vec3(0, -1.73, -.24); c.y += c.z * .42; float rr = length(c.xz), col = abs(rr - NECK - .17 + c.y * .6) - .02; col = max(col, abs(c.y) - .13 - .05 * smoothstep(-.1, .5, c.z)); col = max(col, -(abs(p.x) - .14 - .3 * max(-c.y, 0.)) * step(0., c.z)); r = U(r, vec2(col - .02, 5.));
    r = U(r, vec2(length(vec3(abs(p.x) - .33, p.y + 2.45, p.z - .22)) - .03, 15.));
  } else if (uWear == 3) {
    r = vec2(smax(b - .1 + f * 1.7, -hole, .06), 4.); vec3 s = p - vec3(0, -1.66, -.26); s.y += s.z * .5; float a = atan(s.x, s.z), back = smoothstep(.3, -1., cos(a)), w = .02 * sin(a * 9. + p.y * 8.) + .035 * noise(p * 4.);
    float hd = length(vec2(length(s.xz) - NECK - .2 - .1 * back, (s.y - .12 * back) * (.8 - .2 * back))) - .165 - .07 * back - w; hd = smax(hd, -(length(vec2(length(s.xz) - NECK - .06, s.y - .13)) - .09), .06); r = U(r, vec2(hd, 4.));
    vec3 q = vec3(abs(p.x), p.yz); float len = p.x < 0. ? -2.62 : -2.5; float st = cone(q, vec3(.15, -1.86, .42), vec3(.17, len, .5), .02, .02); r = U(r, vec2(st, 7.)); r = U(r, vec2(cone(q, vec3(.17, len, .5), vec3(.17, len - .09, .5), .03, .026), 15.));
  } else if (uWear == 4) {
    float x = p.x + .0, v = abs(x) - .56 * clamp((p.y + 3.3) / 1.8, 0., 1.6); r = vec2(smax(b - .03 + f * .4, -hole, .03), 5.);
    float jk = b - .1 + f * 1.6 + .02 * sin(abs(p.x) * 16. + p.y * 5.) * smoothstep(.3, .8, abs(p.x)); jk = smax(jk, -max(v, -p.z - .3), .04); r = U(r, vec2(smax(jk, -hole, .05), 4.));
    float tr = max(max(b - .135, abs(v - .05) - .055), -p.z - .25); r = U(r, vec2(smax(tr, -hole, .02) , 15.));
    vec3 c = p - vec3(0, -1.52, -.3); c.y += c.z * .5; float col = max(abs(length(c.xz) - NECK - .22 - c.y * .35) - .03, abs(c.y) - .26); col = max(col, -(abs(p.x) - .2 - .3 * max(c.y + .3, 0.)) * step(0., c.z)); r = U(r, vec2(col - .012, 4.));
    r = U(r, vec2(max(col - .022, abs(abs(c.y) - .245) - .022), 15.));
  } else if (uWear == 6) { // a wrapped hemp tunic, with a string of river shells and boar tusks
    r = vec2(b + .012, 1.); float v = vee(p, .56, 2.62), jk = b - .085 + f * 1.5; jk = smax(jk, -max(v, -p.z - .3), .03); r = U(r, vec2(smax(jk, -hole, .05), 4.));
    float tr = max(abs(v - .05) - .062, -2.66 - p.y); tr = min(tr, max(abs(p.x + .47 * (p.y + 2.62) - .02) - .066, p.y + 2.6)); tr = max(max(b - .125 + f, tr), -p.z - .25); r = U(r, vec2(smax(tr, -hole, .02), 5.));
    float yc = -2.2 + 1.05 * p.x * p.x, y = p.y - yc, u = p.x * (1. + .55 * abs(p.x)), id = floor(u / .115 + .5), x = (u - id * .115) * .8, z = b - .1; if (abs(p.x) < .66 && p.z > -.3) {
      r = U(r, vec2(length(vec2(y * .8, z)) - .016, 11.)); r = U(r, vec2(ell(vec3(x, y + .025, z - .03), vec3(.05, .062, .04)) * .8, 7.));
      float k = mod(id, 3.); if (k < .5 && abs(id) < 5.) r = U(r, vec2(cone(vec3(x + .25 * (y + .06) * (y + .06), y, z - .035), vec3(0., -.05, 0.), vec3(0., -.3, 0.), .036, .007) * .7, 7.)); }
  } else if (uWear == 7) { // a work shirt and leather suspenders
    float v = vee(p, .3, 2.12); r = vec2(b + .012, 1.); float jk = b - .07 + f * 1.3; jk = smax(jk, -max(v, -p.z - .3), .03); jk -= .014 * smoothstep(.075, .06, abs(p.x)) * step(0., p.z) * step(p.y, -2.05); r = U(r, vec2(smax(jk, -hole, .05), 4.));
    vec3 c = p - vec3(0, -1.72, -.24); c.y += c.z * .42; float col = max(abs(length(c.xz) - NECK - .14 + c.y * .6) - .02, abs(c.y) - .12 - .06 * smoothstep(-.1, .5, c.z)); col = max(col, -(abs(p.x) - .1 - .34 * max(-c.y, 0.)) * step(0., c.z)); r = U(r, vec2(col - .016, 4.));
    vec3 q = vec3(abs(p.x), p.yz); float s = abs(q.x - .5 * uW + .1 * (p.y + 2.2)) - .085; r = U(r, vec2(smax(b - .115 + f, s, .02), 5.)); r = U(r, vec2(max(max(b - .15, abs(s + .085) - .1), abs(p.y + 2.62) - .055), 15.));
    r = U(r, vec2(length(vec3(p.x, abs(p.y + 2.45) - .16, b - .085)) - .032, 7.));
  } else if (uWear == 8) { // bare shoulders, a satin gown, a white fur stole, and pearls
    r = vec2(b + .012, 1.); float n1 = -2.5 + .16 * cos(p.x * 7.) * smoothstep(.62, .3, abs(p.x)) + .12 * abs(p.x); r = U(r, vec2(smax(b - .05 + f * .5, p.y - n1, .03), 4.5));
    vec3 q = vec3(abs(p.x), p.yz); float y = q.y + 2.62 - .3 * smoothstep(.35, uW + .1, q.x) + .5 * smoothstep(-.2, -.9, p.z), fur = .05 * noise(p * vec3(26., 9., 26.)) + .035 * noise(p * vec3(60., 20., 60.)) + .05 * noise(p * 5.);
    float st = length(vec2(max(b - .06, -.1), y * .62)) - .2 - fur; st = smax(st, -(q.x - .34 + .25 * (p.y + 2.6)) * step(-.3, p.z), .1); r = U(r, vec2(st * .72, 7.8));
    float yc = -1.98 + .95 * p.x * p.x, u = p.x * (1. + .5 * abs(p.x)), id = floor(u / .105 + .5); if (abs(p.x) < .6 && p.z > -.35) r = U(r, vec2(length(vec3((u - id * .105) * .82, p.y - yc, b - .04)) - .046, 16.));
  } else if (uWear == 9) { // a velvet evening coat with a big fur collar, open over a beaded dress
    r = vec2(b + .012, 1.); vec3 q = vec3(abs(p.x), p.yz); float n1 = min(-2.3 + .9 * q.x, -1.95); r = U(r, vec2(smax(b - .05 + f * .4, p.y - n1, .03), 4.5));
    float w = .56 * clamp((p.y + 3.5) / 1.9, 0., 1.5), v = q.x - w, jk = b - .11 + f; jk = smax(jk, -max(v, -p.z - .3), .03); r = U(r, vec2(smax(jk, -hole, .05), 4.));
    vec3 fq = p; fq.x += .25 * p.y * sign(p.x); float fur = .035 * noise(fq * vec3(34., 7., 34.)) + .035 * noise(fq * vec3(80., 15., 80.)) + .07 * noise(p * 4.);
    float lap = length(vec2(max(b - .12, -.12), (v - .24) * .78)) - .23 - fur; lap = max(lap, -p.z - .35);
    vec3 s = p - vec3(0, -1.6, -.3); s.y += s.z * .5; float a = atan(s.x, s.z), nk = length(vec2(length(s.xz) - NECK - .42, (s.y - .02) * .85)) - .2 - fur; nk = smax(nk, .34 - abs(a), .15);
    r = U(r, vec2(smin(lap, nk, .22) * .7, 7.8));
  } else {
    r = vec2(smax(b - .04 + f * .4, -hole, .03), 5.); vec3 q = vec3(abs(p.x), p.yz);
    float pl = b - .11; pl = smax(pl, q.x - .78 * uW - .1 * (p.y + 2.4), .05); pl = smax(pl, p.y + 1.86 - .35 * q.x * q.x, .04); pl += .02 * smoothstep(.02, 0., abs(q.x - .02)) + .02 * smoothstep(.018, 0., abs(p.y + 2.5 + .25 * q.x)); r = U(r, vec2(pl, 6.));
    vec3 s = q - vec3(uW + .02, -2.26, -.33); s.xy = rot(-.32) * s.xy; for (int i = 0; i < 3; i++) { float k = float(i); vec3 e = s - vec3(.045 * k, -.2 * k, 0.); float sh = abs(ell(e, vec3(.55 - .02 * k, .5, .6))) - .028; sh = smax(sh, -(e.y - .04 - .0 * k), .03); r = U(r, vec2(sh, 6.)); }
    vec3 g = p - vec3(0, -1.72, -.24); g.y += g.z * .3; r = U(r, vec2(max(abs(length(g.xz) - NECK - .14 + g.y * .5) - .035, abs(g.y) - .13) - .02, 6.));
    vec3 c = p - vec3(0, -2.28, .33); c.yz = rot(-.3) * c.yz; r = U(r, vec2(max(abs(length(c.xy) - .12) - .025, abs(c.z) - .04) - .01, 6.)); r = U(r, vec2(ell(c, vec3(.1, .1, .05)), 8.));
  }
  return r;
}
// EYE = where the right eye sits, EAR = the ear, BAND = visor height, half height, and head radii.
vec2 extras(vec3 h, float skin) {
  vec2 r = vec2(9., 0.); vec3 q = vec3(abs(h.x), h.yz);
  if (uExtra == 1) { vec3 e = q - EYE - vec3(.02, 0., .07); e.xz = rot(-.22) * e.xz; float f = abs(box(vec3(e.xy, 0.), vec3(EYER * .55, EYER * .42, 0.), EYER * .62)) ; r = vec2(length(vec2(f, e.z)) - .024, 11.);
    r = U(r, vec2(cone(vec3(q.x, q.y - .1 * (1. - q.x * 8.) * 0., q.z), vec3(0., EYE.y + .06, EYE.z + .12), vec3(EYE.x - EYER * 1.02, EYE.y + .05, EYE.z + .09), .022, .022), 11.)); r = U(r, vec2(cone(q, EYE + vec3(EYER * 1.17, .05, -.04), vec3(EAR.x + .02, EYE.y + .06, EAR.z), .02, .026), 11.)); }
  if (uExtra == 2) { vec3 v = h - vec3(0, BAND.x, 0); float d = (length(v.xz / BAND.zw) - 1.) * min(BAND.z, BAND.w); float s = max(abs(d) - .03, abs(v.y + .06 * smoothstep(.5, 0., abs(h.x)) * .0) - BAND.y * (1. - .18 * smoothstep(.0, -.6, v.z))); s = smax(s, -(v.z + .12), .04); r = vec2(s - .025, 10.); r = U(r, vec2(length(vec3(q.x - BAND.z * .98, v.y, v.z)) - .13, 6.)); }
  if (uExtra == 3) { vec3 e = q - EAR - vec3(0., -.13, .03); e.xz = rot(.5) * e.xz; r = vec2(length(vec2(length(e.xy) - .1, e.z)) - .02, 15.); r = U(r, vec2(length(q - EAR - vec3(0., -.27, .03)) - .045, 8.)); }
  if (uExtra == 4) { vec3 e = h - EYE - vec3(0, 0, .02); float s = smax(ell(e, vec3(EYER * 1.35, EYER * 1.2, EYER * .5)), -ell(e + vec3(0, 0, .08), vec3(EYER * 1.3, EYER * 1.15, EYER * .5)), .02); s = max(s, -e.z - .06); r = vec2(s - .012, 11.); float pl = dot(h - EYE, normalize(vec3(-.42, 1., .0))) - .06; r = U(r, vec2(max(skin - .035, abs(pl) - .035), 11.)); }
  if (uExtra == 6) { vec3 e = h - vec3(0., .68, -.14); e.yz = rot(-.1) * e.yz; float R = length(e.xz * vec2(1., .93)), up = .2 * smoothstep(.95, 1.6, abs(e.x)) - .1 * smoothstep(1., 1.6, abs(e.z)); float br = (max(abs(e.y - up) - .022, R - 1.56) - .02) * .8;
    float cr = ell(e - vec3(0, .22, 0), vec3(1.03 - .08 * e.y, .82, 1.1)); cr = smax(cr, e.y - .84 + .1 * e.z * e.z, .12); cr = smax(cr, -ell(e - vec3(0, 1.0, .12), vec3(.2, .32, .95)), .18); cr = max(cr, -e.y); r = vec2(br, 17.); r = U(r, vec2(cr, 17.)); r = U(r, vec2(max(cr - .025, abs(e.y - .13) - .075), 11.)); }
  return r;
}
`;

  const LIGHT = `
// Lines that come with age: under and beside the eyes, across the forehead, and around the mouth. AGEF = eye x, eye y, eye size, mouth height.
float old() { return smoothstep(.1, .8, uAge); }
float creases(vec3 h) {
  float r = AGEF.z, v = 0.; if (r <= 0. || uAge < .15) return 0.; vec3 q = vec3(abs(h.x), h.yz); vec2 e = q.xy - AGEF.xy; float R = length(e * vec2(.85, 1.)), an = atan(e.y, e.x), L = length(e);
  for (int i = 0; i < 2; i++) v = max(v, (1. - .35 * float(i)) * smoothstep(.022, .002, abs(R - r * (1.1 + .2 * float(i)) + .015 * noise(h * 9.))) * smoothstep(0., -r * .6, e.y) * smoothstep(r * 1.05, r * .3, abs(e.x + r * .15)));
  v = max(v, smoothstep(.45, 1., cos(an * 11.)) * smoothstep(.75, .5, abs(an)) * smoothstep(r * 1.1, r * 1.3, L) * smoothstep(r * 2.05, r * 1.6, L));
  float k = (h.y - AGEF.y - r * 2.05 + .03 * cos(h.x * 6.) + .05 * noise(h * 4.)) / (r * .48); v = max(v, smoothstep(.24, .02, abs(fract(k) - .5)) * step(0., k) * step(k, 4.) * smoothstep(AGEF.x + r * 1.1, AGEF.x * .7, q.x + .1 * noise(vec3(floor(k), 3., 1.))));
  float t = clamp((mix(AGEF.y, AGEF.w, .52) - h.y) / (mix(AGEF.y, AGEF.w, .52) - AGEF.w + .1), 0., 1.), x = .15 + .17 * sqrt(t); v = max(v, smoothstep(.034, .002, abs(q.x - x)) * smoothstep(0., .2, t) * smoothstep(1., .8, t));
  return v * smoothstep(-.05, .25, h.z);
}
vec2 map(vec3 p) { vec3 h = toHead(p); vec3 b = toBody(p); float k = small(), s = smin(skinD(h), neckD(b) * k, BLEND); vec2 w = wear(b - vec3(0, RISE, 0)); w.x *= k; return U(U(vec2(s, 1.), parts(h, b)), U(w, extras(h, s))); }
vec3 normal(vec3 p) { vec2 e = vec2(1, -1) * .0012; return normalize(e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x + e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x); }
float bumpAt(vec3 p, float m) { if (m > 3.9 && m < 5.9) { vec3 q = p * 95.; return .0016 * (sin(q.x + q.y) * sin(q.y - q.x) + noise(p * 60.)); } if (m > 5.9 && m < 6.5) return .004 * noise(p * vec3(8., 60., 8.)) + .004 * noise(p * 14.); vec3 h = toHead(p); return relief(h, p, m) - (abs(m - 1.) < .05 ? .034 * old() * creases(h) : 0.); }
vec3 bumped(vec3 p, vec3 n, float m) { vec2 e = vec2(1, -1) * .0022; vec3 g = (e.xyy * bumpAt(p + e.xyy, m) + e.yyx * bumpAt(p + e.yyx, m) + e.yxy * bumpAt(p + e.yxy, m) + e.xxx * bumpAt(p + e.xxx, m)) / (4. * .0022 * .0022) * .0022 * .95; g -= n * dot(g, n); return normalize(n - g); }
float shadow(vec3 p, vec3 l) { float r = 1., t = .03; for (int i = 0; i < 26; i++) { float d = map(p + l * t).x; r = min(r, 5.5 * d / t); t += clamp(d, .025, .25); if (r < .004 || t > 4.) break; } r = clamp(r, 0., 1.); return r * r * (3. - 2. * r); }
float occl(vec3 p, vec3 n) { float o = 0., w = 1.; for (int i = 1; i < 6; i++) { float h = .055 * float(i) * float(i) * .55; o += (h - map(p + n * h).x) * w; w *= .72; } return clamp(1. - 1.5 * o, 0., 1.); }
vec3 env(vec3 r) { vec3 c = mix(lin(sB) * .7, lin(sA) * .9, smoothstep(-.6, .9, r.y)); float k = smoothstep(.12, .0, max(abs(r.x + .5) - .2, abs(r.y - .55) - .26)) * step(0., r.z); c += vec3(1., .96, .9) * 3. * k; c += lin(sC) * 1.6 * smoothstep(.55, .95, r.x) + lin(sD) * 1.6 * smoothstep(.55, .95, -r.x); return c; }
float ggx(vec3 n, vec3 v, vec3 l, float a) { vec3 h = normalize(v + l); float nh = max(dot(n, h), 0.), nl = max(dot(n, l), 0.), a2 = a * a * a * a, d = nh * nh * (a2 - 1.) + 1.; return a2 / (PI * d * d) * nl * .25 / mix(1., max(dot(l, h), .05) * max(dot(l, h), .05), .8); }
vec3 backdrop(vec2 u) {
  vec3 a = lin(sA), b = lin(sB), c = lin(sC); float g = exp(-1.1 * dot(u - vec2(.0, .1), u - vec2(.0, .1))); vec3 col = mix(b, a * .75, g * .9);
  vec3 q = vec3(u * 1.15, 2.); float w = fbm(q + 1.4 * fbm(q * 1.3 + 4.)); col += c * .42 * smoothstep(.42, .86, w) * (.45 + g) + a * .5 * smoothstep(.35, .8, fbm(q * 1.8 + 11.)) * .7; col *= .55 + .75 * smoothstep(.2, .75, fbm(q * .9 + 30.));
  for (int i = 0; i < 16; i++) { float k = float(i); vec2 o = vec2(hash(vec3(k, 1., 2.)) * 2.4 - 1.2, hash(vec3(k, 4., 7.)) * 2.8 - 1.3); float r = .02 + .06 * hash(vec3(k, 9., 3.)), d = length(u - o); col += mix(c, lin(sD), hash(vec3(k, 5., 5.))) * .16 * smoothstep(r, r * .82, d) * (.55 + .6 * smoothstep(r * .5, r, d)); }
  vec2 s = u * 38.; vec2 i = floor(s); float h = hash(vec3(i, 6.)); col += vec3(1.) * step(.955, h) * smoothstep(.16 * h, 0., length(fract(s) - .5 - .3 * (vec2(hash(vec3(i, 1.)), hash(vec3(i, 2.))) - .5))) * h * .9;
  return col;
}
vec3 shade(vec3 p, vec3 v, float m) {
  vec3 h = toHead(p), n0 = normal(p), n = m == 2. ? n0 : bumped(p, n0, m); Mat t = Mat(vec3(.5), .5, .04, 0., 0., vec3(0)); vec3 cl = lin(uCloth);
  if (m < 3.9 || (m > 8.5 && m < 9.5) || (m > 11.5 && m < 14.5)) { t = paint(h, p, n, m); if (abs(m - 1.) < .05) { float o = old(); t.c *= mix(vec3(1.), vec3(.42, .3, .28), o * creases(h)); t.c = mix(t.c, vec3(dot(t.c, vec3(.33))), .22 * o) * (1. - .13 * o * smoothstep(.55, .85, noise(h * 10.))); } }
  else if (m < 4.3) t = Mat(cl * (.82 + .3 * noise(p * vec3(90., 40., 90.)) + .12 * fbm(p * 3.)), .78, .03, 0., 0., vec3(0)); else if (m < 4.8 && uWear == 9) { vec3 b = cells(p.xy * 30.); t = Mat(vec3(.34, .24, .12) * (.35 + .9 * b.z) * smoothstep(.5, .3, b.x), .2 + .3 * b.z, .4, .7, 0., vec3(1., .8, .5) * .9 * step(.93, b.z) * smoothstep(.25, .05, b.x)); } else if (m < 4.8) t = Mat(cl * .62, .55, .04, 0., 0., vec3(0));
  else if (m < 5.5) { vec3 k = uWear == 0 ? mix(cl, vec3(.42, .3, .17), .55) : uWear == 1 ? mix(cl * .5, vec3(.32, .03, .05), .65) : uWear == 2 ? mix(cl * .5, vec3(.5, .33, .18), .6) : uWear == 4 ? cl * .3 : uWear == 6 ? mix(cl * .35, vec3(.2, .11, .05), .5) : uWear == 7 ? vec3(.11, .05, .022) : vec3(.035, .038, .045); t = Mat(k * (.8 + .35 * noise(p * vec3(90., 44., 90.))), .72, .035, 0., 0., vec3(0)); }
  else if (m < 6.5) { vec3 k = mix(cl * 1.2, vec3(.62, .66, .7), .5); float s = smoothstep(.5, .75, fbm(p * vec3(5., 3., 5.) + 2.)); t = Mat(k * (1. - .3 * s), .3 + .2 * s, .5, .92, 0., vec3(0)); }
  else if (m < 7.3) t = Mat(vec3(.78, .76, .72), .7, .03, 0., .1, vec3(0)); else if (m > 7.75 && m < 7.9) t = Mat((uWear == 9 ? mix(cl, vec3(.3, .17, .08), .5) * (.75 + .6 * noise((p + vec3(.25 * p.y * sign(p.x), 0., 0.)) * vec3(110., 13., 110.))) : vec3(.86, .83, .78)) * (.6 + .5 * noise(p * vec3(34., 12., 34.))), .85, .03, 0., .35, vec3(0)); else if (m < 7.7) t = Mat(vec3(.55, .53, .49), .8, .03, 0., 0., vec3(0));
  else if (m < 8.5) t = Mat(lin(sC) * .6, .15, .08, 0., 0., lin(sC) * 1.7);
  else if (m < 10.5) { float y = (h.y - BAND.x) / BAND.y; t = Mat(vec3(.01), .08, .6, .0, 0., mix(lin(sA), lin(sC), smoothstep(-1., 1., y + .3 * sin(h.x * 3.))) * (.35 + .5 * smoothstep(.06, 0., abs(abs(y) - .78)) + .25 * smoothstep(.0, 1., sin(h.y * 130.)))); }
  else if (m < 11.5) t = Mat(vec3(.018, .016, .02), .34, .05, 0., 0., vec3(0)); else if (m > 16.5) t = Mat(vec3(.2, .125, .07) * (.75 + .4 * noise(p * 50.) + .2 * fbm(p * 4.)), .85, .03, 0., .1, vec3(0)); else if (m > 15.5) t = Mat(vec3(.85, .8, .74), .16, .09, 0., .3, vec3(.03)); else t = Mat(vec3(.95, .62, .2), .22, .9, 1., 0., vec3(0));
  vec3 K = normalize(KEY), F = normalize(vec3(.75, .1, .6)), B1 = normalize(vec3(-.85, .35, -.62)), B2 = normalize(vec3(.9, .25, -.55));
  float ao = occl(p, n0), sh = shadow(p + n0 * .012, K), nk = dot(n, K); float rf = pow(1. - max(dot(n, v), 0.), 4.5);
  vec3 wrap = vec3(.42, .2, .14) * t.sss, dk = clamp((vec3(nk) + wrap) / (1. + wrap), 0., 1.); dk *= mix(vec3(sh), pow(vec3(sh), vec3(.68, .92, 1.)), t.sss); vec3 key = vec3(1., .92, .82) * 1.5, fil = mix(vec3(.75, .85, 1.), lin(sD), .35) * .26;
  vec3 dif = key * dk + fil * clamp(dot(n, F) * .6 + .4, 0., 1.) * ao + mix(lin(sB) * .9 + .02, lin(sA) * .4 + .07, n.y * .5 + .5) * ao * .8; dif += vec3(.5, .14, .07) * t.sss * .1 * ao * (1. - rf);
  float e1 = max(dot(n, B1), 0.), e2 = max(dot(n, B2), 0.); dif += lin(sD) * 1.5 * e1 * ao + lin(sC) * 1.3 * e2 * ao;
  vec3 col = t.c * dif * (1. - t.metal * .85), sc = mix(vec3(t.spec), t.c, t.metal);
  col += sc * (key * ggx(n, v, K, t.rough) * sh * 3.2 + fil * ggx(n, v, F, t.rough) * 3.) + (lin(sD) * e1 + lin(sC) * e2) * rf * 2.6 * ao * (1. - t.rough * .6);
  vec3 rr = reflect(-v, n); col += env(rr) * mix(sc, vec3(1.), rf * .5) * (1. - t.rough) * (1. - t.rough) * ao * mix(.55, 1.15, t.metal);
  return col + t.glow;
}
void main() {
  vec2 u = (gl_FragCoord.xy - .5 * uRes) / uRes.y; vec3 ro = vec3(0, uCam.x + .12, 9.), rd = normalize(vec3(u.x * uCam.y, u.y * uCam.y - .12, -9.)), col = backdrop(u * 2.);
  float t = 6.2; vec2 r = vec2(1.); for (int i = 0; i < 110; i++) { r = map(ro + rd * t); if (r.x < .0008 * t * .25 || t > 11.6) break; t += r.x * STEP * (1. - .22 * uYoung); }
  if (t < 11.6) for (int i = 0; i < 4; i++) t += map(ro + rd * t).x * .55;  // step back out if it overshot, so thick hair doesn't shade as if it's buried
  if (t < 11.6) col = shade(ro + rd * t, -rd, r.y);
  col += after(ro, rd, min(t, 11.6));
  col *= 1. - .32 * smoothstep(.35, .85, length(u * vec2(1.05, .9)));
  col *= 1.02; col = clamp((col * (2.51 * col + .03)) / (col * (2.43 * col + .59) + .14), 0., 1.); col = pow(col, vec3(1. / 2.2)); col += (hash(vec3(gl_FragCoord.xy, 1.)) - .5) * .012; O = vec4(col, 1.);
}`;

  let gl, cv, out, tiny, dead = false; const programs = {}, seen = new Map();
  function start() {
    cv = document.createElement('canvas'); gl = cv.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); if (!gl) { dead = true; return; } side = gl.getExtension('KHR_parallel_shader_compile');
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; [programs, building].forEach(o => Object.keys(o).forEach(k => delete o[k])); });
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    out = out || document.createElement('canvas'); tiny = tiny || document.createElement('canvas');
  }
  // Building a race's sculpture takes a moment, so it starts early and finishes in the background where the device allows.
  const building = {}; let side;
  function build(race) {
    if (race in programs || building[race]) return; const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }, r = window.AXIS_RACES3D[race];
    const v = make(gl.VERTEX_SHADER, '#version 300 es\nlayout(location=0) in vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }'), f = make(gl.FRAGMENT_SHADER, HEAD.replace('#version 300 es', m => m + '\n' + r.sizes) + BODY + r.code + LIGHT), p = gl.createProgram(); gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p); building[race] = { p, f };
  }
  function program(race) {
    if (race in programs) return programs[race]; build(race); const { p, f } = building[race]; delete building[race];
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error('Portrait for ' + race + ':', gl.getShaderInfoLog(f) || gl.getProgramInfoLog(p)); return programs[race] = null; }
    const at = {}; return programs[race] = { p, u: n => at[n] === undefined ? at[n] = gl.getUniformLocation(p, n) : at[n] };
  }
  const rgb = h => { const n = parseInt((h || '#888888').slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  // Where the camera points for the small pictures on the buttons: how far up, and how much closer.
  const FRAME = { face: [.34, .6], head: [.3, .78], body: [-1.02, .62], all: [0, 1] };
  const fit = (c, w, h) => { if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } };
  // Draws the portrait into `out`. A pose can turn or tilt the head, shut the eyes, or move the camera.
  function sculpt(l, size, pose = {}) {
    if (dead || !window.AXIS_RACES3D || !window.AXIS_RACES3D[l.race]) return false; if (!gl) start(); if (dead) return false; const g = program(l.race); if (!g) return false;
    const W = Math.round(size * 1.5), H = Math.round(W * 1.25), idx = (k, v) => Math.max(0, LISTS[k].indexOf(v)), r = window.AXIS_RACES3D[l.race], sc = SCENES[l.scene] || SCENES.Nebula; if (cv.width < W || cv.height < H) { cv.width = Math.max(W, cv.width); cv.height = Math.max(H, cv.height); }
    gl.viewport(0, 0, W, H); gl.useProgram(g.p); const f = (n, ...v) => gl['uniform' + v.length + 'f'](g.u(n), ...v), i = (n, v) => gl.uniform1i(g.u(n), v), col = (n, h) => f(n, ...rgb(h));
    const cam = r.cam(l), fr = FRAME[pose.frame] || FRAME.all, young = { Child: 1, Teen: .42 }[l.stage] || 0; f('uRes', W, H); f('uCam', cam[0] + fr[0] + young * (pose.frame ? .06 : .16), cam[1] * fr[1], cam[2] + (pose.turn || 0), cam[3] + (pose.tilt || 0)); f('uAge', Math.max(0, (l.age - 25) / 75)); f('uShut', pose.shut || 0); f('uMan', l.race === 'Human' && l.gender === 'Man' ? 1 - young : 0); f('uYoung', young); f('uW', { Slim: .98, Average: 1.12, Broad: 1.38, Heavy: 1.42 }[l.build] || 1.12);
    i('uJaw', idx('jaw', l.jaw)); i('uHairS', idx('hair', l.hair)); i('uBeard', idx('beard', l.beard)); i('uMark', Math.max(0, (r.marks || []).indexOf(l.mark))); i('uForm', r.form ? idx(r.form, l[r.form]) : 0); i('uMood', idx('mood', l.mood)); i('uWear', idx('wear', l.wear)); i('uExtra', idx('extra', l.extra));
    col('uSkin', l.skin); col('uHair', l.hairc); col('uEye', l.eyes); col('uCloth', l.wearc); col('uCap', l.capc); ['sA', 'sB', 'sC', 'sD'].forEach((n, k) => col(n, sc[k]));
    gl.enable(gl.SCISSOR_TEST); const rows = size > 400 ? 8 : 1; for (let y = 0; y < rows; y++) { const a = Math.floor(H * y / rows), b = Math.floor(H * (y + 1) / rows); gl.scissor(0, a, W, b - a); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.flush(); } gl.disable(gl.SCISSOR_TEST);
    // Shrink it for smooth edges, then add a soft glow from the bright parts.
    fit(out, size, Math.round(size * 1.25)); const c = out.getContext('2d'); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(cv, 0, cv.height - H, W, H, 0, 0, out.width, out.height);
    fit(tiny, Math.max(4, Math.round(size / 14)), Math.max(5, Math.round(size * 1.25 / 14))); const t = tiny.getContext('2d'); t.imageSmoothingQuality = 'high'; t.globalCompositeOperation = 'source-over'; t.drawImage(out, 0, 0, tiny.width, tiny.height); t.globalCompositeOperation = 'multiply'; t.drawImage(tiny, 0, 0); t.drawImage(tiny, 0, 0); c.globalCompositeOperation = 'screen'; c.globalAlpha = .55; c.drawImage(tiny, 0, 0, out.width, out.height); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    return true;
  }
  // Returns the portrait as an image address, or '' if this device can't make it.
  function render(l, size) {
    const key = JSON.stringify([l.race, l.gender, l.skin, l.jaw, l.eyes, l.hair, l.hairc, l.beard, l.head, l.mark, l.horns, l.cap, l.capc, l.shape, l.fins, l.stage, l.age, l.mood, l.extra, l.build, l.wear, l.wearc, l.scene, size]); if (seen.has(key)) return seen.get(key);
    if (!sculpt(l, size)) return ''; const url = out.toDataURL('image/jpeg', .9); seen.set(key, url); if (seen.size > 40) seen.delete(seen.keys().next().value); return url;
  }
  // Draws straight onto a canvas on the page. Returns how long it took in ms, or 0 if this device can't.
  const px = new Uint8Array(4);
  function paint(l, size, pose, to) {
    const t0 = performance.now(); if (!sculpt(l, size, pose)) return 0; if (gl) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); // waits for the chip, so the time is honest
    fit(to, out.width, out.height); to.getContext('2d').drawImage(out, 0, 0); return Math.max(.1, performance.now() - t0);
  }
  const ready = race => { if (building[race] && (!side || gl.getProgramParameter(building[race].p, side.COMPLETION_STATUS_KHR))) program(race); return race in programs; };
  const warm = race => { try { if (!dead && window.AXIS_RACES3D) { if (!gl) start(); if (!dead) build(race); } } catch {} };
  // Calls back once a race can be drawn without a pause, or after 4 seconds either way.
  const whenReady = (race, then) => { warm(race); const t0 = performance.now(), look = () => dead || !gl || ready(race) || performance.now() - t0 > 4000 ? then() : setTimeout(look, 40); setTimeout(look, 0); };
  return { render, paint, ready, warm, whenReady, scene: n => SCENES[n] || SCENES.Nebula };
})();
