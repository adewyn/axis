// The six races as 3D sculptures for sculpt.js. In each: skinD is the shape of the head, parts adds eyes, hair, and horns,
// relief is fine surface detail (wrinkles, scales, clay), and paint is the color of each point.
window.AXIS_RACES3D = {
  Human: {
    marks: ['None', 'Red lips', 'Full glam'], cam: l => l.extra === 'Hat' ? [-.2, 4.5, -.2, .02] : [l.hair === 'Afro' ? -.2 : l.hair === 'Mohawk' ? -.1 : l.hair === 'Bun' ? -.22 : -.36, l.hair === 'Afro' || l.hair === 'Mohawk' ? 4.6 : l.hair === 'Bun' ? 4.4 : 4.05, -.2, .02],
    sizes: `
#define SNUB 0.
#define AGEF vec4(.335, .02, .285, -.54)
#define RISE .2
#define NECK ((uJaw == 2 ? .42 : uJaw == 1 ? .3 : .35) + .05 * uMan)
#define BLEND .2
#define KEY vec3(-.45, .55, .85)
#define STEP .8
#define EYE vec3(.335, .03, .8)
#define EYER .235
#define EAR vec3(.88, -.2, -.08)
#define BAND vec4(.04, .22, .97, 1.08)
`,
    code: `
// Men get a squarer jaw, a stronger brow and nose, and calmer eyes.
#define EB vec3(.335, .02, .535 + .036 * uMan)
#define ER (.285 - .042 * uMan)
float lift(float x) { float s = abs(x) / .2; s = min(s * s, 1.7); return uMood == 1 ? s * (.075 - .022 * uMan) : uMood == 2 ? smoothstep(-.12, .2, x) * .075 : uMood == 3 ? -s * .028 : s * .02; }
float scalp(vec3 p) { return smin(ell(p - vec3(0, .32, -.13), vec3(.86, .9, .98)), ell(p - vec3(0, -.24, .08), vec3(.7, .7, .7)), .35); }
// How far the upper and lower lids open, in radians.
vec2 lids() { float o = uMood == 3 ? .36 : uMood == 1 ? .56 : uMood == 2 ? .48 : .54, l = uMood == 1 ? .22 : uMood == 3 ? .3 : .36; if (uJaw == 1) o += .05; if (uMark == 2) o -= .1; o -= .1 * uMan; l -= .07 * uMan; return vec2(mix(o, -.26, uShut), l); }
vec3 eyeAt(vec3 p) { vec3 e = vec3(abs(p.x), p.yz) - EB; e.xy = rot(uJaw == 1 ? -.14 : -.08) * e.xy; return e; }
float skinD(vec3 p) {
  vec3 q = vec3(sqrt(p.x * p.x + .0006), p.yz); float jw = uJaw == 1 ? .9 : uJaw == 2 ? 1.1 : uJaw == 3 ? 1.1 : 1., ch = uJaw == 1 ? .2 : uJaw == 2 ? .31 : .26;
  float d = ell(p - vec3(0, .32, -.13), vec3(.86, .9, .98)), M = uMan;
  d = smin(d, ell(p - vec3(0, -.24, .13), vec3(.71 * jw, .74, .67)), .36);
  d = smin(d, ell(p - vec3(0, uJaw == 3 ? -.78 : uJaw == 2 ? -.86 : -.83, .44), vec3(ch, .14, .2)), .34);
  d = smin(d, length(q - vec3(.41 * mix(1., jw, .5), -.24 + (uMood == 1 ? .03 : 0.), .5)) - (uJaw == 3 ? .26 : uMood == 1 ? .22 : .19), .4);
  if (uJaw == 2) d = smin(d, length(q - vec3(.5, -.56, .1)) - .13, .3);
  if (M > 0.) { // one clean jaw: straight sides, a corner under the ear, and a square chin
    float y = p.y, w = mix(.72, .645, smoothstep(.1, -.5, y)) * mix(1., jw, .5); w = mix(w, ch + .1, smoothstep(-.42, -1.02, y)); float zf = .8 - .07 * smoothstep(-.4, -.66, y) + .03 * smoothstep(-.7, -.84, y), zb = -.5 + .75 * smoothstep(-.3, -1., y), dz = (zf - zb) * .5; vec2 u = vec2(q.x / w, abs(p.z - (zf + zb) * .5) / dz);
    float j = (pow(pow(u.x, 2.5) + pow(u.y, 2.5), .4) - 1.) * w * .8; j = smax(j, -.99 - y, .2); j = smax(j, y - .25, .3); float m = smin(ell(p - vec3(0, .32, -.13), vec3(.86, .9, .98)), j, .3);
    m = smin(m, ell(q - vec3(.5, -.15, .5), vec3(.16, .08, .13)), .3); m = smin(m, ell(p - vec3(0, -.86, .58), vec3(.17, .1, .14)), .16); d = mix(d, m, M); d = smin(d, cone(q, vec3(.12, .27, .8), vec3(.5, .24, .6), .06 * M, .05 * M), .16); }
  d = smin(d, cone(q, vec3(.1, .33, .74), vec3(.48, .35, .58), .07, .06), .24);
  d = smax(d, -ell(q - vec3(.335, .03, .98), vec3(.31, .25, .2)), .2);
  // eyelids: two thin shells that follow the eyeball
  vec3 e = eyeAt(p); vec2 o = lids(); float le = length(e), lid = abs(le - ER - .014) - .016, up = dot(e, vec3(0., cos(o.x), -sin(o.x))), lo = dot(e, vec3(0., -cos(o.y), -sin(o.y)));
  d = smin(d, max(lid, -max(up, lo)), .06);
  // a small, soft nose
  float ns = (uJaw == 1 ? .85 : uJaw == 2 ? 1.12 : 1.) + .12 * M, n = cone(p, vec3(0, .1, .78), vec3(0, -.18, .955), .05 + .025 * M, .07 * ns); n = mix(n, cone(p, vec3(0, .16, .8), vec3(0, -.17, .97), .066, .075), .6 * M); n = smin(n, ell(p - vec3(0, -.2, .975), vec3(.088, .078, .085) * ns), .09); n = smin(n, ell(q - vec3(.078 * ns, -.225, .9), vec3(.056, .048, .075)), .07);
  n = smax(n, -ell(q - vec3(.042 * ns, -.283, .945), vec3(.026, .022, .04)), .03); d = smin(d, n, .13);
  // mouth
  vec3 m = p; m.y -= lift(p.x); float w = (uMood == 1 ? 1.22 : uMood == 2 ? 1.08 : 1.) + .1 * M, full = (uJaw == 1 ? 1.25 : 1.) - .06 * M, z = .8 - .85 * p.x * p.x; float ul = ell(m - vec3(0, -.505, z - .02), vec3(.155 * w, .034 * full, .06)), ll = ell(m - vec3(0, -.572, z - .025), vec3(.12 * w, .042 * full, .062)); ul = smax(ul, -(length(m.xy - vec2(0, -.445)) - .028), .04);
  d = smin(d, smin(ul, ll, .02), .06); d = smax(d, -box(m - vec3(0, -.535, z + .03), vec3(.165 * w, .002, .05), .006), .022);
  // ears
  vec3 a = q - vec3(.85, -.04, -.1); a.xz = rot(-.42) * a.xz; float ear = ell(a, vec3(.06, .2, .13)); ear = smax(ear, -ell(a - vec3(.055, .02, .015), vec3(.045, .13, .075)), .035); return smin(d, ear, .06);
}
// ---- hair ----
// Where hair may grow: above 0 is inside the hairline. It dips at the temples, down the sideburns, and around the ears.
float line(vec3 p) { float x = abs(p.x), f = .74 - .3 * smoothstep(.28, .72, x) + .006 * sin(x * 34.) * smoothstep(.6, .3, x), s = mix(mix(-.5, .2, smoothstep(-.6, -.26, p.z)), -.1, smoothstep(-.04, .14, p.z)); return p.y - mix(s, f, smoothstep(.16, .5, p.z)); }
// Rounded locks: x is 1 on top of a lock and 0 in the groove, y is a number for the lock, z is fine strands.
vec3 lock(float w, float a) { w += .5 * noise(vec3(w * .6, a * 1.3, 3.)); float f = abs(fract(w) - .5) * 2.; return vec3(1. - f * f * f, hash(vec3(floor(w), 2., 5.)), noise(vec3(w * 9., a * 1.5, 1.))); }
float grown(float s, float T, float L) { return s + .02 + .4 * smoothstep(-.02, -.3, L) - (T + .02) * smoothstep(-.03, .24, L); }  // thin at the hairline, so it never looks like a helmet
float hairD(vec3 p) {
  if (uHairS == 0) return 9.; float s = scalp(p); if (uHairS < 4 && s > .7) return s - .5; vec3 q = vec3(abs(p.x), p.yz), k; float L = line(p), d, top = smoothstep(.35, .95, p.y), fr = smoothstep(-.1, .65, p.z);
  if (uHairS == 1) return grown(s, .035 + .006 * noise(p * 70.), L * 1.4);
  if (uHairS == 2) { // short and tousled, falling forward
    k = mix(lock(p.z * 4.2 + p.y * .8, p.y), lock(p.x * 2.7 - p.z * 1.3 + p.y * 1.5 + .8 * noise(p * 2.2), p.z), smoothstep(.36, .56, p.y)); float in1 = smoothstep(.0, .3, L), T = mix(.075, .19 + .07 * fr, top); T *= .8 + .16 * k.x * in1 + .3 * (k.y - .4) * top + .05 * k.z; L += .2 * (k.y - .35) * fr * top; d = grown(s, T, L * .9); return d * .75; }
  if (uHairS == 3) { // parted on one side and combed over
    float pt = smoothstep(-.52, -.34, p.x + .12 * p.z), side = 1. - smoothstep(.3, .75, p.y); k = mix(lock(p.z * 3.8 - p.y * 1.4, p.y), lock(p.z * 2.6 + p.x * .5, p.x), smoothstep(.36, .56, p.y) * pt); float in2 = smoothstep(.12, .5, L), T = mix(.07, .2 + .12 * fr * smoothstep(-.6, .3, p.x), top * pt); T *= .92 + (.16 * k.x - .1) * in2 + .03 * k.z * in2; T -= .05 * smoothstep(.05, .0, abs(p.x + .12 * p.z + .43)) * top; return grown(s, T, L * .8) * .7; }
  if (uHairS == 7) { // a pile of round curls
    if (s > .6) return s - .4; float b = 9.; vec3 g = p * 3.9 + vec3(.3, .1, .2), id = floor(g - .5); for (int i = 0; i < 8; i++) { vec3 c = id + vec3(i & 1, (i >> 1) & 1, (i >> 2) & 1), j = .5 + .55 * (vec3(hash(c), hash(c + 3.3), hash(c + 7.7)) - .5), v = g - c - j; float r = length(v); if (r < b) b = r; }
    float T = .15 + .19 * (1. - smoothstep(.0, .95, b)) + .1 * top; return smax(s - T, -(L + .06) * .4, .16) * .6; }
  if (uHairS == 8) { d = ell(p - vec3(0, .56, -.24), vec3(1.4, 1.32, 1.28)); float f = ell(p - vec3(0, -.2, 1.1), vec3(.76, .98, 1.05)); d = smax(d, -f, .2); d = smax(d, -(p.y + .48), .3); return (d - .04 * noise(p * 10.) - .04 * noise(p * 24.)) * .8; }
  if (uHairS == 9 || uHairS == 10) { // pulled back tight
    vec3 to = uHairS == 9 ? vec3(0, 1.25, -.4) : vec3(p.x < 0. ? -.8 : .8, -.3, -.3), v = p - to; float a = uHairS == 9 ? atan(v.x, v.z + .001) : atan(p.y - .1, p.z + .2); k = lock(a * (uHairS == 9 ? 5. : 4.), length(v)); d = grown(s, .055 + (.022 * k.x + .008 * k.z) * smoothstep(.02, .3, L), L * 1.2);
    if (uHairS == 9) { vec3 b = p - vec3(0, 1.36, -.38); float c = atan(b.x, b.z), t = lock(c * 1.1 + b.y * 3.2, c).x; d = smin(d, ell(b, vec3(.37, .3, .37)) - .05 * t, .06); d = smin(d, length(vec2(length(b.xz) - .2, b.y + .27)) - .06, .03); return d * .8; }
    d += .035 * smoothstep(.03, 0., q.x) * smoothstep(.3, .6, p.y); float y = clamp(p.y, -2.3, -.25), ph = (p.y + .2) * 7.; vec3 ce = vec3(.84 + .07 * sin((y + .3) * 1.2), y, .06 + .32 * smoothstep(-.4, -1.7, y)); float br = 9., th = .11 * mix(1., .7, smoothstep(-.8, -2.3, y)); for (int i = 0; i < 3; i++) { float f = ph + float(i) * 2.0944; vec3 o = ce + vec3(.085 * sin(f), 0., .055 * sin(2. * f)); br = smin(br, length((q - o) * vec3(1., .6, 1.)) - th, .015); } return min(smin(d, br * .75, .05), 9.); }
  if (uHairS == 11) { d = grown(s, .03 + .005 * noise(p * 70.), L * 1.4); vec3 m = p - vec3(0, .5, -.2); float r = length(m.yz), a = atan(m.z, m.y); k = lock(a * 5.5, r); float h = .8 + .46 * smoothstep(-2.2, -.5, a) * smoothstep(1.5, .3, a) + .05 * k.x + .1 * k.y; float cr = smax(abs(m.x) - .2 * (1.2 - .75 * smoothstep(.6, 1.45, r)) + .025 * (1. - k.x), r - h, .06); cr = smax(cr, -(m.y + .1), .1); return min(d, cr * .7); }
  if (uHairS == 12) { // 1920s finger waves: a deep side part, ridges that ripple around the head, and curls at the jaw
    float x0 = .34, sd = p.x < x0 ? -1. : 1., az2 = atan(p.x, p.z + .25), dn = p.y + .16 * sin(az2 * 2.6 + .6) - .1 * abs(p.x - x0), w2 = dn * 3.1 + .15, tr = fract(w2), rg = smoothstep(0., .62, tr) * smoothstep(1., .72, tr);
    float st = noise(vec3(dn * 34., az2 * 3., 2.)), T2 = .085 + .062 * rg * smoothstep(1.12, .72, p.y) + .01 * st - .06 * smoothstep(.05, 0., abs(p.x - x0)) * step(.3, p.y) * smoothstep(-.4, .1, p.z); d = s - T2;
    float hw = .6 * sqrt(clamp((.8 - p.y) / .75, 0., 1.)) + .035 * sin(p.y * 13. + 1.), xo2 = p.x - .1 * smoothstep(.2, .8, p.y), c2 = max((abs(xo2) - hw) * .75, .02 - p.z); c2 = max(c2, (p.y - .66 + .3 * smoothstep(.25, -.62, p.x) + .025 * sin(p.x * 14.)) * .7); d = smax(d, -c2, .07);
    d = smax(d, -.5 - p.y, .1); float cb = 9.; for (int i = 0; i < 9; i++) { float t = float(i) / 8., an = mix(.98, 3.14, t), lo = mod(float(i), 2.); vec3 c3 = vec3((.85 + .05 * lo) * sin(an), -.24 - .24 * lo, .88 * cos(an) - .1), g = q - c3; g.xz = rot(an) * g.xz; float rr = length(g.xy), sp = atan(g.y, g.x) + 26. * rr; cb = smin(cb, ell(g, vec3(.2, .18, .16)) - .022 * sin(sp) * smoothstep(.02, .07, rr), .05); }
    return smin(d, cb, .07) * .68; }
  if (uHairS == 13) { // 1950s set curls: swept up off the forehead from a side part, with big soft curls all around
    float x0 = .36, side = p.x < x0 ? -1. : 1., up = smoothstep(.3, .85, p.y); vec3 e = vec3(p.x - x0 * smoothstep(-.1, .6, p.y), p.yz);
    k = lock(atan(p.z + .35, abs(e.x) + .1) * 2.6 + .55 * sin(p.y * 4.2 + side), p.y * .6 + side); float T3 = .17 + .055 * k.x + .012 * k.z + .15 * smoothstep(.0, .75, p.z) * up * smoothstep(.0, .3, abs(e.x)) - .09 * smoothstep(.09, 0., abs(e.x)) * step(.3, p.y) * smoothstep(-.5, .1, p.z); d = grown(s, T3, L * .72 + .02);
    d = smin(d, ell(p - vec3(-.42, .72, .66), vec3(.34, .15, .2)) - .03 * k.x, .16); float hw = .66 * sqrt(clamp((1. - p.y) / .9, 0., 1.)) + .03 * sin(p.y * 8. + side), c3 = max((abs(p.x - .04) - hw) * .75, .02 - p.z); c3 = max(c3, (p.y - .6 + .14 * smoothstep(-.2, -.66, p.x) + .14 * smoothstep(.4, .7, p.x)) * .8); d = smax(d, -c3, .12); d = smax(d, -.3 - p.y, .15);
    float cb = 9.; for (int i = 0; i < 15; i++) { float row = float(i / 5), t = (float(i % 5) + .5 * mod(row, 2.)) / 4.5, an = mix(.98, 3.14, t); vec3 c = vec3((.93 + .05 * row - .03 * row * row) * sin(an), .22 - .33 * row, .95 * cos(an) - .13), g = q - c; g.xz = rot(an) * g.xz; g.xy = rot(.5 * side + .4 * row) * g.xy; float rr = length(g.xy * vec2(1., 1.15)), sp = atan(g.y, g.x) + 15. * rr; cb = smin(cb, ell(g, vec3(.27, .235, .2)) - .034 * sin(sp) * smoothstep(.02, .12, rr) - .008 * sin(sp * 5.), .07); }
    return smin(d, cb, .1) * .62; }
  // Long styles: it falls from a part, opens around the face, and hangs behind the shoulders or down to a clean end.
  float px = uHairS == 4 ? .3 : uHairS == 6 ? .05 : 0., len = uHairS == 5 ? -.74 : uHairS == 4 ? -1.02 : -2.5, az = atan(p.x, p.z + .2), wv = uHairS == 4 ? sin(p.y * 6.2 + az * 1.5 + 1.) : 0.;
  k = lock(atan(p.z + .2, abs(p.x - px * smoothstep(-.2, .8, p.y)) + .12) * 3.4 + wv * .12, p.y * .5); float T = .13 + .05 * k.x + .012 * k.z - .05 * smoothstep(.06, 0., abs(p.x - px)) * step(0., p.y) * smoothstep(-.3, .1, p.z); if (uHairS == 4) T += .03 + .03 * wv * smoothstep(.7, .1, p.y); d = s - T;
  float xo = p.x - px * smoothstep(.0, .8, p.y), wd = (uHairS == 5 ? .67 : .64) * sqrt(clamp((.86 - p.y) / .8, 0., 1.)), cut = max((abs(xo) - wd + .03 * wv * smoothstep(.4, 0., p.y)) * .75, .02 - p.z); if (uHairS == 5) { float bang = (p.y - .4 - .05 * k.y + .12 * p.x * p.x) * .8; cut = max(cut, bang); } d = smax(d, -cut, .08);
  float R = .9 + .05 * smoothstep(.3, -.5, p.y); if (uHairS == 4) R += .07 * wv + .06; if (uHairS == 5) R += .1 * smoothstep(.2, -.4, p.y) - .16 * smoothstep(-.5, -.86, p.y); if (uHairS == 6) R += .16 * smoothstep(-.8, -2.1, p.y);
  float tb = length(vec2(p.x, (p.z + .18) * .97)) - R, cu = abs(tb) - .1 - .045 * k.x - .012 * k.z; cu = smax(cu, p.y - .3, .1); cu = smax(cu, len + .12 * (k.y - .5) - p.y, .14); cu = smax(cu, -cut, .08); if (uHairS == 6) cu = smax(cu, -ell(p - vec3(0, -2.2, 1.2), vec3(.66, 1.6, 1.3)), .15);
  return smin(d, cu, .1) * .72;
}
float beardMask(vec3 p) { vec3 q = vec3(abs(p.x), p.yz); float m = 0.; float must = smoothstep(.045, -.02, ell(q - vec3(.1, -.385 - .16 * q.x, .82), vec3(.17, .05, .18))), chin = smoothstep(.06, -.05, ell(p - vec3(0, -.8, .6), vec3(.25, .22, .4))), full = smoothstep(-.14, -.42, p.y + .3 * smoothstep(.74, .28, q.x)) * smoothstep(-.3, .1, p.z), lips = uBeard == 4 ? smoothstep(.12, .165, length((p.xy - vec2(0, -.575 + lift(p.x))) * vec2(.78, 3.1))) : smoothstep(.17, .22, length((p.xy - vec2(0, -.54 + lift(p.x))) * vec2(1., 2.6))); if (uBeard == 1 || uBeard == 4) m = max(full, must); if (uBeard == 2) m = must; if (uBeard == 3) m = max(max(must, chin), smoothstep(.05, .01, abs(q.x - .22 + .08 * smoothstep(-.6, -.9, p.y)) - .04) * smoothstep(-.4, -.48, p.y) * smoothstep(-.98, -.85, p.y) * step(.4, p.z)); return m * lips; }
float beardD(vec3 p, float skin) { if (uBeard < 2) return 9.; float b = beardMask(p); vec3 s = uBeard == 2 || (p.y > -.47 && abs(p.x) < .3) ? lock(p.x * 7., p.y) : lock(p.x * 4.5 + p.z * 1.5, p.y * 1.5); float th = uBeard == 4 ? .045 + .05 * smoothstep(.34, .1, abs(p.x)) * smoothstep(-.52, -.42, p.y) + .05 * smoothstep(-.2, -.6, p.y) + .13 * smoothstep(-.6, -1., p.y) * smoothstep(-.1, .5, p.z) : .06 + .06 * smoothstep(-.6, -1., p.y); float fz = noise(vec3((p.x * 5. + p.z * 2.) * 9., p.y * 5., 2.)); float bd = skin - (b - .1) * th * (.9 + .1 * s.x + .05 * s.z + .13 * fz); return uBeard == 4 ? smax(bd, ell(p - vec3(0, -.36, .2), vec3(.86, .84, .92)), .12) : bd; }
vec2 parts(vec3 p, vec3 w) { vec3 q = vec3(abs(p.x), p.yz); vec2 r = vec2(length(q - EB) - ER, 2.); if (length(p - vec3(0, .3, -.1)) < 2.4 || uHairS == 6 || uHairS == 10) { float hd = hairD(p); if (uExtra == 6) hd = max(hd, p.y - .55 - .08 * p.z); r = U(r, vec2(hd, 3.)); } if (uBeard > 1 && p.y < -.2 && p.z > -.4 && length(p) < 1.6) r = U(r, vec2(beardD(p, skinD(p)) * .48, 3.2)); return r; }
float brow(vec3 p) { vec3 q = vec3(abs(p.x), p.yz); float t = (q.x - .13) / .43, u = clamp(t, 0., 1.), y = .4 - .075 * uMan + (.07 - .03 * uMan) * sin(u * 2.3) - .03 * u + (uMood == 3 ? -.1 * (1. - u) + .01 : uMood == 1 ? .025 : uMood == 2 && p.x > 0. ? .06 : 0.), th = (uJaw == 1 ? .034 : uJaw == 2 ? .06 : .048) * (1. + .12 * uMan) * mix(1.1, .4, u * u); return smoothstep(th, th * .7, abs(q.y - y)) * smoothstep(-.05, .03, t) * smoothstep(1.03, .93, t) * step(.3, p.z); }
float relief(vec3 h, vec3 p, float m) {
  if (m > 2.9 && m < 3.9) return uHairS == 8 && m < 3.1 ? .02 * noise(h * 34.) : m > 3.1 ? .008 * noise(vec3((h.x * 5. + h.z * 2.) * 14., h.y * 4., 1.)) : 0.;
  if (m > 1.5) return 0.; vec3 q = vec3(abs(h.x), h.yz); float b = .0012 * noise(h * 60.), a = uAge, f = smoothstep(.3, .6, h.z);
  b += .035 * brow(h);
  b -= a * .02 * f * smoothstep(.46, .56, h.y) * smoothstep(.9, .75, h.y) * pow(.5 + .5 * sin(h.y * 52. + 1.5 * sin(h.x * 5.) + 1.5 * noise(h * 5.)), 6.);
  float nl = abs(q.x - .16 - .26 * smoothstep(-.2, -.6, h.y) + .04 * noise(h * 6.)); b -= (uMood == 1 ? .008 : .002) * f * smoothstep(.05, 0., nl) * smoothstep(-.18, -.28, h.y) * smoothstep(-.6, -.45, h.y) + .03 * a * f * smoothstep(.05, 0., nl) * smoothstep(-.14, -.26, h.y) * smoothstep(-.72, -.55, h.y);
  return b + a * .01 * fbm(h * 9.);
}
Mat paint(vec3 h, vec3 p, vec3 n, float m) {
  vec3 q = vec3(abs(h.x), h.yz), sk = lin(uSkin) * .88;
  if (m == 2.) { // the eye: a wide iris, a dark ring, and a bright spark so it looks alive
    vec3 c = vec3(sign(h.x) * EB.x, EB.yz), d = normalize(h - c), g = lookDir(c); float a = acos(clamp(dot(d, g), -1., 1.)) * ER, ir = .148; vec3 rt = normalize(cross(vec3(0, 1, 0), g)), up = cross(g, rt); float an = atan(dot(d, up), dot(d, rt));
    vec3 ic = lin(uEye), i1 = mix(ic * 1.9 + .03, ic * .5, smoothstep(.5, 1., a / ir)); i1 *= .75 + .6 * noise(vec3(an * 7., a * 10., 1.)); i1 *= 1. + .9 * smoothstep(.02, -.09, dot(d, up) * ER);
    vec3 w = mix(vec3(.86, .84, .82), vec3(.7, .5, .46), smoothstep(.17, .33, a) * .5), k = mix(i1, w, smoothstep(ir - .007, ir + .007, a)); k = mix(k, ic * .12, smoothstep(.02, .004, abs(a - ir + .006)) * .8); k *= smoothstep(.06, .072, a);
    float hi = length(vec2(dot(d, rt) + .17, dot(d, up) - .19)), lo = length(vec2(dot(d, rt) - .15, dot(d, up) + .17)); vec3 e = eyeAt(h); vec2 o = lids(); float sh = dot(e, vec3(0., cos(o.x), -sin(o.x))); k *= mix(.42, 1., smoothstep(0., -.11, sh));
    return Mat(k, .07, .05, 0., .1, i1 * .1 * step(a, ir) * step(.07, a) + vec3(1.) * smoothstep(.085, .06, hi) + vec3(.35) * smoothstep(.05, .03, lo)); }
  if (m > 2.9 && m < 3.9) { vec3 c = lin(uHair); float s = noise(vec3((atan(h.x, h.z + .2) + h.y * .3) * 16., h.y * 2., h.z * 2.)), y = smoothstep(-1.2, 1.2, h.y); c = c * (.72 + .3 * s + .25 * y) + .006; return Mat(c, .5, .05, 0., .35, vec3(0)); }
  float r1 = smoothstep(.4, .0, length(q - vec3(.45, -.22, .62))), r2 = smoothstep(.2, 0., length(h - vec3(0, -.22, 1.0))), r3 = smoothstep(.25, 0., length(q - vec3(.88, .0, -.1))); vec3 red = sk * vec3(1.2, .68, .62), c = mix(sk, red, clamp(.45 * r1 + .4 * r2 + .55 * r3, 0., .8)); c *= .96 + .08 * fbm(h * 5.);
  float w = (uMood == 1 ? 1.22 : uMood == 2 ? 1.08 : 1.) + .1 * uMan, full = (uJaw == 1 ? 1.25 : 1.) - .06 * uMan; vec2 l = vec2(h.x / w, h.y - lift(h.x)); float ly = l.y + .538, lp = smoothstep(.008, -.008, max(abs(ly) - (ly > 0. ? .052 - .018 * smoothstep(.035, 0., abs(l.x)) : .056) * full * sqrt(max(0., 1. - l.x * l.x / .029)) + .2 * step(.028, l.x * l.x), h.z < .4 ? 1. : -1.)); vec3 lc = mix(sk, sk * vec3(1., .5, .48), uJaw == 1 ? .8 : .5 + .15 * uMan); if (uMark > 0) lc = vec3(.45, .012, .03); c = mix(c, lc, lp * .95); if (uMark == 2) c = mix(c, red, r1 * .5); c *= 1. - .7 * smoothstep(.014, .003, abs(ly - .002)) * smoothstep(.2, .17, abs(l.x)) * step(.4, h.z);
  vec3 hc = lin(uHair) * .5; if (uMark == 2) hc = min(hc, vec3(.13, .06, .03)); c = mix(c, hc, brow(h) * .96);
  // lash line, eyeshadow, and a little warmth on the lids
  vec3 e = eyeAt(h); vec2 o = lids(); float le = length(e), up = dot(e, vec3(0., cos(o.x), -sin(o.x))), near = smoothstep(ER + .06, ER + .035, le) * step(0., e.z + .04), fem = uJaw == 1 || uMark == 2 ? 1. : 0.; c = mix(c, c * vec3(.86, .68, .64), near * .4); if (uMark == 2) c = mix(c, vec3(.16, .05, .06), near * step(.0, up) * .5); c = mix(c, vec3(.014, .01, .01), near * smoothstep(mix(.03, .05, fem), .008, abs(up - .004)));
  if (fem > .5) { float x = e.x - .2, f = abs(e.y - .1 - .62 * x) - .022 * smoothstep(.13, .0, x); c = mix(c, vec3(.014, .01, .01), smoothstep(.006, -.004, f) * smoothstep(-.02, .02, x) * smoothstep(.13, .11, x) * step(.3, h.z) * (uMark == 2 ? 1. : .85)); }
  if (uHairS > 0) { float L = line(h); c = mix(c, lin(uHair) * .92, smoothstep(-.03, .06, L) * smoothstep(.0, .08, max(q.x - .62, h.y - .52)) * (uHairS == 8 || (uHairS > 3 && uHairS < 7) ? 0. : .95)); } if (uBeard == 1) { float b = beardMask(h); c = mix(c, mix(c, lin(uHair), .6), b * (.4 + .3 * step(.6, noise(h * 85.)))); } if (uBeard > 1) c = mix(c, lin(uHair) * .92, smoothstep(.0, .25, beardMask(h)) * .95);
  if (uExtra == 5) { vec2 s = rot(.45) * (h.xy - vec2(-.46, -.26)); float k = smoothstep(.022, .006, abs(s.x + .02 * sin(s.y * 14.))) * smoothstep(.26, .22, abs(s.y)) * step(.2, h.z); c = mix(c, sk * vec3(1.15, .75, .72) + .06, k * .8); }
  return Mat(c, .5 - .06 * r2 - .16 * lp, .04 + .02 * lp, 0., .85, vec3(0));
}
vec3 after(vec3 ro, vec3 rd, float t) { return vec3(0); }
`,
  },

  Grey: {
    form: 'head', marks: ['None', 'Silver lines', 'Star dots', 'Crown', 'Third eye'], cam: () => [-.12, 4.6, -.3, .03],
    sizes: `
#define SNUB 0.
#define AGEF vec4(.39, .1, .3, -.6)
#define RISE .02
#define NECK .23
#define BLEND .3
#define KEY vec3(-.55, .62, .72)
#define STEP .82
#define EYE vec3(.43, .1, .93)
#define EYER .37
#define EAR vec3(.8, -.12, .02)
#define BAND vec4(.12, .28, .99, 1.05)
`,
    code: `
vec3 eyeAt(vec3 q) { vec3 e = q - vec3(.385, .1, .56); e.xz = rot(-.36) * e.xz; e.xy = rot(-.5) * e.xy; return e; }
float eyeD(vec3 q) { vec3 e = eyeAt(q); e.y += .22 * e.x * e.x - .02; return ell(e, vec3(.44, mix(uMood == 3 ? .2 : uMood == 1 ? .245 : .275, .03, uShut), .23)); }
float skinD(vec3 p) {
  vec3 q = vec3(sqrt(p.x * p.x + .0008), p.yz); float d;
  if (uForm == 1) d = ell(p - vec3(0, .68, -.16), vec3(1.16, .98, 1.12)); else if (uForm == 2) d = smin(ell(q - vec3(.36, .8, -.16), vec3(.72, .92, 1.04)), ell(p - vec3(0, .5, -.1), vec3(.9, .8, 1.02)), .22); else d = ell(p - vec3(0, .84, -.24), vec3(.96, 1.16, 1.12));
  d = smin(d, ell(p - vec3(0, -.18, .16), vec3(.55, .86, .62)), .5);
  d = smin(d, length(p - vec3(0, -.93, .5)) - .1, .32); d = smin(d, length(q - vec3(.47, -.2, .5)) - .13, .34);
  d = smin(d, cone(q, vec3(.0, .3, .8), vec3(.64, .5, .54), .05, .03), .26);
  d = smax(d, -(eyeD(q) - .012), .05);
  d = smin(d, cone(p, vec3(0, .16, .8), vec3(0, -.31, .865), .025, .042), .16); d = smax(d, -ell(q - vec3(.03, -.32, .905), vec3(.009, .034, .05)), .025);
  vec3 m = p; float s = p.x / .15; m.y -= uMood == 1 ? s * s * .035 : uMood == 2 ? (p.x > 0. ? s * s * .045 : 0.) : uMood == 3 ? -s * s * .02 : 0.; float z = .755 - .9 * p.x * p.x; float ul = ell(m - vec3(0, -.578, z), vec3(.125, .028, .05)), ll = ell(m - vec3(0, -.635, z - .01), vec3(.1, .038, .055)); d = smin(d, smin(ul, ll, .012), .05); return smax(d, -ell(m - vec3(0, -.603, z + .06), vec3(.14, .006, .05)), .015);
}
vec2 parts(vec3 p, vec3 w) { vec3 q = vec3(abs(p.x), p.yz); return vec2(eyeD(q), 2.); }
float marks(vec3 h) {
  float v = 0.; vec2 u = h.xy; float ax = abs(u.x); if (h.z < -.1) return 0.;
  if (uMark == 1) { for (int i = 0; i < 4; i++) { float k = float(i), x = .2 * k + .05 * sin(u.y * 3.) * k * .5; v = max(v, smoothstep(.018, .008, abs(ax - x)) * smoothstep(.5 + .07 * k, .56 + .07 * k, u.y) * smoothstep(1.8 - .16 * k, 1.5 - .2 * k, u.y)); v = max(v, smoothstep(.035, .025, length(vec2(ax - x - .0, u.y - .5 - .07 * k)))); } }
  if (uMark == 2) for (int i = 0; i < 5; i++) { float k = float(i); vec2 c = vec2(.2 * k, .98 - .035 * k * k); v = max(v, smoothstep(.062 - .008 * k, .045 - .008 * k, length(vec2(ax, u.y) - c))); v = max(v, .8 * smoothstep(.022, .012, length(vec2(ax, u.y) - c - vec2(.1, .14)))); }
  if (uMark == 3) { float x = ax / .72, zz = .74 + .42 * abs(fract(x * 1.5 + .5) - .5) * 2. * (1. - .35 * x); zz = .7 + (.56 - .3 * x) * (1. - abs(fract(ax * 2.3 + .5) * 2. - 1.)) ; v = smoothstep(.028, .014, abs(u.y - zz)) * step(ax, .66); v = max(v, smoothstep(.018, .008, abs(u.y - .62 - .12 * ax * ax)) * step(ax, .66)); v = max(v, smoothstep(.05, .035, length(vec2(ax, u.y - 1.36)))); }
  if (uMark == 4) { float o = length(u - vec2(0, .8)); float lid = max(length(vec2(u.x, u.y - .64)) - .32, length(vec2(u.x, u.y - .96)) - .32); v = smoothstep(.022, .008, abs(lid)) + smoothstep(.1, .09, o) * smoothstep(.035, .045, o); for (int i = -2; i < 3; i++) { vec2 r = rot(float(i) * .42) * (u - vec2(0, .74)); v = max(v, smoothstep(.013, .005, abs(r.x)) * smoothstep(.27, .3, r.y) * smoothstep(.46, .4, r.y)); } }
  return clamp(v, 0., 1.);
}
float relief(vec3 h, vec3 p, float m) { if (m > 1.5) return 0.; float b = .0016 * noise(h * 80.) + .004 * noise(h * 18.), a = uAge; b -= a * .02 * smoothstep(.35, .6, h.y) * pow(.5 + .5 * sin(h.y * 34. + 2. * noise(h * 4.)), 6.) * smoothstep(.2, .6, h.z); vec3 q = vec3(abs(h.x), h.yz); b -= a * .025 * smoothstep(.045, 0., abs(q.x - .17 - .25 * smoothstep(-.3, -.75, h.y))) * smoothstep(-.3, -.4, h.y) * smoothstep(-.85, -.6, h.y); return b - .01 * marks(h); }
Mat paint(vec3 h, vec3 p, vec3 n, float m) {
  vec3 q = vec3(abs(h.x), h.yz), sk = lin(uSkin), v = normalize(toHead(vec3(0, uCam.x, 9.)) - h);
  if (m == 2.) { vec3 e = eyeAt(q), ic = lin(uEye), d = refract(-v, normalize(vec3(h.x * .5, h.y - .1, 1.)), .7), g = h * 3. + d * 1.4; float f = fbm(g * 1.7 + 2. * fbm(g * 2.2)); float low = smoothstep(.12, -.2, e.y), ring = length(e.xy * vec2(.8, 1.5)); vec3 c = vec3(.002, .002, .006), glow = ic * (1.5 * smoothstep(.42, .75, f) + 1.5 * low * low * smoothstep(.34, .12, ring)) + lin(sC) * .5 * smoothstep(.6, .8, fbm(g * 2.7 + 9.)) * low; vec3 s = g * 9.; float st = step(.93, hash(floor(s))) * smoothstep(.3, 0., length(fract(s) - .5)); glow += st * 1.4; return Mat(c, .045, .07, 0., 0., glow * smoothstep(.0, .5, dot(n, v))); }
  vec3 c = sk * sk * .3 + sk * .32 * (.8 + .4 * fbm(h * 3.)); float fr = pow(1. - max(dot(n, v), 0.), 2.); c = mix(c, mix(lin(sD), lin(sC), .5 + .5 * sin(h.y * 4. + h.x * 3.)), .3 * fr); c = mix(c, sk * vec3(.62, .55, .8), .4 * smoothstep(.12, .0, abs(eyeD(q) - .01))); c = mix(c, sk * vec3(.55, .5, .72), .55 * smoothstep(.55, .75, noise(h * vec3(13., 13., 13.))) * smoothstep(.55, 1.1, length(vec2(h.x, h.z - .7))) * .7);
  float lp = smoothstep(.01, -.01, length((h.xy - vec2(0, -.605)) * vec2(.5, 1.)) - .058) * step(.4, h.z); c = mix(c, sk * vec3(.7, .4, .55), lp * .7); vec3 g = vec3(0); float k = marks(h); if (k > 0.) { vec3 mc = uMark == 3 ? vec3(1., .66, .22) : uMark == 4 ? lin(sC) : vec3(.75, .9, 1.); g = mc * k * 1.5; c = mix(c, mc, k); }
  if (uExtra == 5) { vec2 s = rot(.45) * (h.xy - vec2(-.4, -.34)); c = mix(c, sk * vec3(1.3, .7, .75) + .05, .8 * smoothstep(.022, .006, abs(s.x)) * smoothstep(.22, .18, abs(s.y)) * step(.2, h.z)); }
  return Mat(c, .33, .055, 0., .55, g);
}
vec3 after(vec3 ro, vec3 rd, float t) { return vec3(0); }
`,
  },

  Drakon: {
    form: 'horns', marks: ['None', 'Stripes', 'Scar', 'War paint'], cam: l => l.horns === 'Tall' ? [.12, 4.9, -.52, .08] : l.horns === 'Swept' ? [-.02, 4.7, -.52, .08] : [-.25, 4.3, -.52, .08],
    sizes: `
#define SNUB .55
#define AGEF vec4(0., 0., 0., 0.)
#define RISE .12
#define NECK .47
#define BLEND .34
#define KEY vec3(-.55, .62, .72)
#define STEP .72
#define EYE vec3(.4, .27, .66)
#define EYER .19
#define EAR vec3(.66, -.14, -.2)
#define BAND vec4(.27, .17, .76, .86)
`,
    code: `
const vec3 EB = vec3(.37, .25, .5); const float ER = .19;
vec3 bez(vec3 a, vec3 b, vec3 c, float t) { return mix(mix(a, b, t), mix(b, c, t), t); }
float lipY(vec3 p) { float z = p.z - .25; return -.27 - .1 * z + .06 * sin(z * 5.) + (uMood == 1 ? .1 * smoothstep(.35, 0., z) : uMood == 2 && p.x > 0. ? .11 * smoothstep(.4, 0., z) : uMood == 3 ? -.05 * smoothstep(.4, 0., z) : .02); }
float skinD(vec3 p) {
  vec3 q = vec3(sqrt(p.x * p.x + .0006), p.yz); float d = ell(p - vec3(0, .3, -.28), vec3(.68, .6, .8));
  vec3 s = p * vec3(1.04, 1.12, 1.); float sn = cone(s, vec3(0, .1, .25), vec3(0, -.12, 1.2), .46, .27); sn = smin(sn, ell(p - vec3(0, -.05, 1.27), vec3(.27, .2, .24)), .16); d = smin(d, sn, .22);
  d = smin(d, cone(q, vec3(.0, .42, .55), vec3(.0, .12, 1.2), .07, .05), .16);
  d = smin(d, length(q - vec3(.15, .06, 1.33)) - .085, .12); d = smax(d, -ell(q - vec3(.185, .06, 1.42), vec3(.04, .03, .08)), .03);
  float jw = cone(s, vec3(0, -.42, .05), vec3(0, -.52, 1.08), .38, .2); jw = smin(jw, ell(q - vec3(.38, -.28, -.04), vec3(.25, .3, .3)), .34); d = smin(d, jw, .1);
  float ym = lipY(p), gr = max(abs(p.y - ym) - .012, .3 - p.z); d = smax(d, -max(gr, -(d + .08)), .035); d -= .022 * smoothstep(.07, .02, abs(p.y - ym - .045)) * smoothstep(.25, .4, p.z);
  d = smin(d, cone(q, vec3(.17, .4, .78), vec3(.56, .52, .14), .085, .1), .12); d = smax(d, -(length(q - EB - vec3(.05, 0., .06)) - .17), .08);
  vec3 e = q - EB; e.xz = rot(-.62) * e.xz; e.xy = rot(.2) * e.xy; float le = length(e), lid = abs(le - ER - .012) - .014, open = mix(uMood == 3 ? .22 : .4, -.2, uShut), up = dot(e, vec3(0., cos(open), -sin(open))), lo = dot(e, vec3(0., -cos(.22), -sin(.22))); return smin(d, max(lid, -max(up, lo)), .09);
}
float hornD(vec3 q0) {
  float kid = 1. - .55 * uYoung; vec3 q = (q0 - vec3(.35, .68, -.25)) / kid + vec3(.35, .68, -.25); vec2 t; float r = .15, d; if (uForm == 0) return 9.;
  if (uForm == 1) { t = tube(q, vec3(.36, .7, -.3), vec3(.8, .98, -.95), vec3(1.12, 1.72, -.5)); r = .17; } else if (uForm == 2) { t = tube(q, vec3(.33, .72, -.15), vec3(.44, .95, -.32), vec3(.5, 1.26, -.22)); r = .15; } else if (uForm == 3) { t = tube(q, vec3(.3, .72, -.25), vec3(.62, 1.3, -.75), vec3(.44, 2.14, -.45)); r = .165; }
  else { t = tube(q, vec3(.4, .62, -.3), vec3(1.34, 1.06, -.75), vec3(1.2, .14, -.42)); float a = t.x - mix(.2, .145, t.y) - .012 * sin(t.y * 75.); vec2 u = tube(q, vec3(1.2, .14, -.42), vec3(1.08, -.52, -.06), vec3(.98, .02, .3)); return kid * min(a, u.x - mix(.145, .02, u.y) - .01 * sin(u.y * 60.)); }
  return kid * (t.x - r * pow(1. - t.y, .8) - .012 - .011 * sin(t.y * 70.) * (1. - t.y));
}
vec2 parts(vec3 p, vec3 w) {
  vec3 q = vec3(abs(p.x), p.yz); vec2 r = vec2(length(q - EB) - ER, 2.); float hd = hornD(q); r = U(r, vec2(hd * .85, 9.));
  float sp = 9.; for (int i = 0; i < 4; i++) { float k = float(i); vec3 a = vec3(.52 - .02 * k, .12 - .2 * k, -.42 + .1 * k); sp = min(sp, cone(q, a, a + vec3(.34 - .03 * k, .1 - .1 * k, -.42), .085, .006)); } sp = min(sp, cone(q, vec3(.42, .56, .36), vec3(.56, .74, .12), .07, .006)); sp = min(sp, cone(q, vec3(.3, .53, .6), vec3(.37, .67, .42), .05, .006)); sp = min(sp, cone(q, vec3(.12, -.66, 1.), vec3(.13, -.84, .98), .05, .006)); sp = min(sp, cone(q, vec3(.2, -.72, .7), vec3(.22, -.93, .62), .06, .006));
  for (int i = 0; i < 5; i++) { float k = float(i), a = 1.15 - .42 * k; vec3 c = vec3(0, .3 + .56 * sin(a + .5), -.28 + .72 * cos(a + .5)); vec3 o = normalize(vec3(0, sin(a + .5), cos(a + .5) - .5)); sp = min(sp, cone(p, c, c + o * (.2 + .05 * k), .075, .006)); } r = U(r, vec2(sp * .9, 9.5));
  if (p.z > .2) { float i = clamp(floor((q.z - .42) / .125 + .5), 0., 6.), z = .42 + .125 * i, x = mix(.42, .235, i / 6.) - .015; vec3 a = vec3(x, lipY(vec3(p.x, 0., z)) + .03, z); float L = i > 3.5 && i < 4.5 ? .2 : .11 + .03 * hash(vec3(i, 3., 1.)); r = U(r, vec2(cone(q, a, a + vec3(.012, -L, .01), .032, .005), 9.2)); float j = clamp(floor((q.z - .5) / .15 + .5), 0., 3.), z2 = .5 + .15 * j; vec3 b = vec3(mix(.4, .27, j / 4.) - .02, lipY(vec3(p.x, 0., z2)) - .04, z2); r = U(r, vec2(cone(q, b, b + vec3(.01, .1, 0.), .026, .005), 9.2)); }
  return r;
}
vec2 scaleUV(vec3 h) { return h.y < -.72 && h.z < .5 ? vec2(atan(h.x, h.z + .25) * 5.6, h.y * 9.6) : h.z > 1.3 ? h.xy * 12. : vec2(atan(h.x, h.y - .05) * (h.z > .75 ? 5. : 6.3), h.z * 9.6); }
float plates(vec3 h) { return smoothstep(.36, .3, abs(h.x) + .1 * smoothstep(-1.2, -2., h.y) * 0.) * smoothstep(-.78, -.86, h.y) * step(-.1, h.z + .25); }
float relief(vec3 h, vec3 p, float m) {
  if (m > 8.9 && m < 9.1) return .006 * noise(h * vec3(30., 30., 8.)) + .004 * noise(h * 60.); if (m > 1.5) return 0.;
  vec3 c = cells(scaleUV(h)); float sz = .024 * smoothstep(.0, .22, c.y) * (.7 + .5 * c.z) + .012 * (1. - c.x), pl = plates(h); float y = fract(h.y * 7.2 + 1.2 * h.x * h.x); return mix(sz, .045 * smoothstep(0., .25, y) * smoothstep(1.02, .7, y), pl) - uAge * .02 * fbm(h * 8.) ;
}
Mat paint(vec3 h, vec3 p, vec3 n, float m) {
  vec3 sk = lin(uSkin), q = vec3(abs(h.x), h.yz);
  if (m == 2.) { vec3 c = vec3(sign(h.x) * EB.x, EB.yz), d = normalize(h - c), g = normalize(lookDir(c) + vec3(sign(h.x) * .35, 0., 0.)), rt = normalize(cross(vec3(0, 1, 0), g)), u = cross(g, rt); vec2 e = vec2(dot(d, rt), dot(d, u)); float r = length(e), an = atan(e.y, e.x); vec3 ic = lin(uEye), k = mix(ic * 1.6, ic * vec3(.45, .2, .1), smoothstep(.2, .85, r)); k *= .55 + .9 * noise(vec3(an * 8., r * 9., 2.)); float sl = smoothstep(.05, .09, abs(e.x) + .16 * e.y * e.y); k *= sl; return Mat(k, .06, .06, 0., 0., k * .55); }
  if (m > 9.15 && m < 9.3) return Mat(vec3(.82, .76, .6), .25, .06, 0., .3, vec3(0));
  if (m > 8.9 && m < 9.1) { float t = clamp(length(h - vec3(sign(h.x) * .36, .7, -.3)) / 1.3, 0., 1.); vec3 c = mix(vec3(.09, .06, .04), vec3(.72, .6, .42), smoothstep(.0, .75, t)); c *= .6 + .6 * noise(h * vec3(26., 26., 6.)); return Mat(c, .38, .05, 0., .15, vec3(0)); }
  if (m > 9.3) return Mat(mix(sk * .3, vec3(.5, .42, .3), .5), .6, .05, 0., .1, vec3(0));
  vec3 ce = cells(scaleUV(h)); float pl = plates(h), un = clamp(smoothstep(-.3, -.75, n.y + .3 * (h.y + .3)) + smoothstep(-.42, -.6, h.y) * step(.0, h.z) * .8, 0., 1.); vec3 belly = mix(sk, vec3(.72, .58, .34), .55) * 1.15; vec3 c = sk * (.55 + .75 * ce.z) * mix(.8, 1.15, fbm(h * 3.)); c = mix(c, c * vec3(.45, .45, .55), smoothstep(.35, .8, n.y) * smoothstep(.2, .7, h.y + .3 * h.z) * .75); c = mix(c, belly * (.8 + .3 * ce.z), un * .8); c = mix(c, belly, pl); c *= mix(.42, 1., smoothstep(.0, .13, mix(ce.y, 1., pl))); { float y = fract(h.y * 7.2 + 1.2 * h.x * h.x); c *= mix(1., .35 + .65 * smoothstep(0., .22, y), pl); }
  c = mix(c, vec3(.05, .012, .012), smoothstep(.03, .005, abs(h.y - lipY(h))) * step(.3, h.z) * step(m, 1.5)); c = mix(c, c * .35, smoothstep(.09, .0, abs(length(q - EB) - ER - .02)) * .7);
  { float o = smoothstep(.18, .85, uAge); c = mix(c, vec3(.6, .58, .52) * (.6 + .5 * ce.z), o * (.25 + .6 * smoothstep(.55, 1.25, h.z - .3 * h.y))); }
  if (uMark == 1) { float b = smoothstep(.1, .35, sin(h.z * 11. + 3. * abs(h.x) + 2. * noise(h * 3.))) * smoothstep(-.35, .1, h.y) * (1. - un); if (h.y < -.8) b = smoothstep(.15, .5, sin(h.y * 21. - 7. * abs(h.x) + 1.5 * noise(h * 3.))) * (1. - pl) * smoothstep(-.8, -1., h.y); c = mix(c, c * .13, b); }
  if (uMark == 2) { vec2 s = rot(-.5) * (vec2(h.z, h.y) - vec2(.72, .22)); float k = step(0., -h.x) * smoothstep(.035, .012, abs(s.x + .03 * sin(s.y * 9.))) * smoothstep(.52, .46, abs(s.y)); k = max(k, step(0., -h.x) * smoothstep(.03, .01, abs(s.x - .13)) * smoothstep(.3, .25, abs(s.y - .05))); c = mix(c, vec3(.62, .3, .27), k * .9); }
  if (uMark == 3) { float k = smoothstep(.13, .09, abs(h.z - .47 - .25 * h.y)) * smoothstep(-.3, -.15, h.y) * step(.25, q.x) + smoothstep(.1, .07, q.x) * smoothstep(.3, .5, h.z) * step(0., h.y) + smoothstep(.045, .03, abs(h.z - .82 - .1 * h.y)) * step(-.25, h.y) * step(.14, q.x); k *= smoothstep(.2, .5, fbm(h * 12.) + .1); c = mix(c, vec3(.78, .74, .66), clamp(k, 0., 1.) * .9); }
  if (uExtra == 5) { vec2 s = rot(.3) * (vec2(h.z, h.y) - vec2(.35, -.12)); c = mix(c, vec3(.6, .28, .26), step(0., -h.x) * smoothstep(.03, .01, abs(s.x)) * smoothstep(.24, .2, abs(s.y)) * .9); }
  return Mat(c, .36 + .2 * un, .055, 0., .12, vec3(0));
}
vec3 after(vec3 ro, vec3 rd, float t) { return vec3(0); }
`,
  },

  Froomie: {
    form: 'cap', marks: ['None', 'Spots', 'Glowing', 'Rings', 'Moss'], cam: l => ({ Round: [-.02, 4.35, -.22, .02], Wide: [-.2, 4.9, -.22, .02], Bell: [.12, 4.6, -.22, .02], Shaggy: [-.02, 4.4, -.22, .02], Tall: [.3, 4.9, -.22, .02] })[l.cap] || [-.02, 4.35, -.22, .02],
    sizes: `
#define SNUB 0.
#define AGEF vec4(.275, -.27, .225, -.64)
#define RISE .1
#define NECK .33
#define BLEND .3
#define KEY vec3(-.55, .2, .85)
#define STEP .7
#define EYE vec3(.27, -.2, .66)
#define EYER .19
#define EAR vec3(.63, -.5, .0)
#define BAND vec4(-.2, .19, .7, .76)
`,
    code: `
const vec3 EB = vec3(.275, -.27, .43); const float ER = .225;
float skinD(vec3 p) {
  vec3 q = vec3(sqrt(p.x * p.x + .0006), p.yz); float az = atan(p.x, p.z), d = ell(p - vec3(0, -.3, 0.), vec3(.62, .92, .6)); d = smin(d, ell(p - vec3(0, -.62, .06), vec3(.6, .46, .58)), .2); d -= .008 * sin(az * 26. + 3. * noise(p * 3.)) * smoothstep(.55, .2, p.z);
  d = smin(d, length(q - vec3(.37, -.5, .38)) - .17, .22); d = smin(d, ell(p - vec3(0, -.42, .63), vec3(.06, .045, .06)), .07); d = smin(d, cone(q, vec3(.12, .02, .52), vec3(.42, .03, .4), .06, .05), .12); d = smax(d, -ell(q - vec3(.275, -.27, .66), vec3(.23, .21, .12)), .1);
  vec3 e = q - EB; float le = length(e), open = mix(uMood == 3 ? .36 : .74, -.2, uShut), lid = abs(le - ER - .012) - .013, up = dot(e, vec3(0., cos(open), -sin(open))), lo = dot(e, vec3(0., -cos(uMood == 1 ? .2 : .36), -sin(uMood == 1 ? .2 : .36))); d = smin(d, max(lid, -max(up, lo)), .05);
  float s = p.x / .16, c = uMood == 1 ? s * s * .06 : uMood == 2 ? (p.x > 0. ? s * s * .07 : 0.) : uMood == 3 ? -s * s * .045 : s * s * .018; vec3 m = p - vec3(0, -.61 + c, .57); d = smax(d, -ell(m, vec3(.17, uMood == 1 ? .035 : .014, .1)), .03); return smin(d, ell(m - vec3(0, -.05, .015), vec3(.11, .022, .05)), .05);
}
float capIn(vec3 p) { return uForm == 1 ? ell(p - vec3(0, .02, 0), vec3(1.74, .42, 1.7)) : uForm == 2 ? ell(p - vec3(0, -.1, 0), vec3(1.12, .7, 1.1)) : uForm == 4 ? ell(p - vec3(0, -.04, 0), vec3(.88, .5, .86)) : ell(p - vec3(0, -.02, 0), vec3(1.3, .5, 1.28)); }
float capOut(vec3 p) {
  float az = atan(p.x, p.z), w = .05 * sin(az * 3. + 1.) + .03 * sin(az * 7.), y = p.y + w * smoothstep(.9, .1, p.y); vec3 c = vec3(p.x, y, p.z); float rr = length(p.xz);
  if (uForm == 1) return ell(c - vec3(0, .12, 0), vec3(1.86, .82, 1.82)); if (uForm == 2) { float k = rr - .32 * smoothstep(.75, .0, p.y); c.xz *= max(k, .01) / max(rr, .01); return ell(c - vec3(0, .1, 0), vec3(.98, 1.72, .96)) * .8; } if (uForm == 4) return ell(c - vec3(0, .46, 0), vec3(1.0, 1.62, .98)); return ell(c - vec3(0, .14, 0), vec3(1.44, 1.32, 1.42));
}
vec3 dotAt(int i) { float k = float(i), y = 1. - (k + .6) / 24. * 1.05, r = sqrt(max(1. - y * y, 0.)), a = k * 2.39996 + 1.1; return normalize(vec3(cos(a) * r, y, sin(a) * r)); }
float capD(vec3 p) {
  float o = capOut(p); if (o > .5) return o - .2; float in1 = capIn(p), az = atan(p.x, p.z), low = uForm == 2 ? -.05 : uForm == 4 ? .02 : .06; if (uForm == 3) { float t = abs(fract(az * 3.2 + .3 * sin(az * 5.)) - .5) * 2.; low = .04 - .27 * pow(1. - t, 1.4) * (.6 + .5 * hash(vec3(floor(az * 3.2 + .3 * sin(az * 5.)), 1., 1.))); in1 += .06; o -= .035 * noise(vec3(az * 14., p.y * 3., 1.)) + .05 * smoothstep(.3, .7, noise(vec3(az * 5., p.y * 5., 3.))); }
  float d = smax(o, -in1, .07); d = smax(d, -(p.y - low), .08); d -= .012 * noise(p * 5.);
  if (uMark == 1 || uMark == 2) for (int i = 0; i < 24; i++) { vec3 n = dotAt(i), s = uForm == 1 ? vec3(1.86, .82, 1.82) : uForm == 2 ? vec3(1.02, 1.72, 1.) : uForm == 4 ? vec3(1., 1.62, .98) : vec3(1.44, 1.32, 1.42); float cy = uForm == 4 ? .46 : .12; vec3 c = vec3(0, cy, 0) + n * s; if (c.y < .3) continue; float r = .08 + .11 * hash(vec3(float(i), 2., 5.)); if (uForm == 2) r *= .8; d = smin(d, length((p - c)) - r * .9 + .0, .025 + .02); }
  if (uMark == 4) d -= .09 * smoothstep(.5, .7, fbm(p * 2.2 + 5.)) * (.6 + .6 * noise(p * 26.)) * smoothstep(.2, .6, p.y); return d;
}
vec2 parts(vec3 p, vec3 w) {
  vec3 q = vec3(abs(p.x), p.yz); vec2 r = vec2(length(q - EB) - ER, 2.); r = U(r, vec2(capD(p), 12.));
  vec3 s = p - vec3(0, -1.12, -.05); float az = atan(s.x, s.z), rr = length(s.xz), dr = .36 + .55 * smoothstep(.12, -.3, s.y) * .75; float sk = abs(rr - dr - .035 * sin(az * 14. + sin(az * 3.)) * smoothstep(.1, -.25, s.y)) - .018; sk = smax(sk, abs(s.y + .1) - .16 - .02 * sin(az * 9.), .03); r = U(r, vec2(sk * .75, 14.));
  vec3 t = w - vec3(.98, -1.78, .02); for (int i = 0; i < 3; i++) { vec3 u = t - (i == 0 ? vec3(0) : i == 1 ? vec3(.2, -.07, .12) : vec3(-.17, -.02, .14)); float k = i == 0 ? 1. : i == 1 ? .68 : .55; u /= k; u.xy = rot(i == 0 ? -.2 : i == 1 ? -.5 : .25) * u.xy; float st = cone(u, vec3(0, -.25, 0), vec3(0, .2, 0), .05, .04), cp = smax(ell(u - vec3(0, .18, 0), vec3(.19, .16, .19)), -(u.y - .16), .03); r = U(r, vec2(st * k, 14.2)); r = U(r, vec2(cp * k, 12.5)); }
  return r;
}
float relief(vec3 h, vec3 p, float m) {
  float az = atan(h.x, h.z); if (m > 11.9 && m < 12.2) { if (capIn(h) < .07 && h.y < .55 && capOut(h) < -.03) return .03 * pow(abs(sin(az * 34.)), .6); return .006 * noise(h * 24.) + .004 * noise(h * vec3(60.)) + (uForm == 3 ? .02 * noise(vec3(az * 26., h.y * 5., 1.)) : 0.); }
  if (m > 13.9) return .008 * sin(atan(h.x, h.z + .05) * 60.); if (m > 1.5) return 0.; return .008 * noise(vec3(az * 26., h.y * 2.2, 1.)) + .004 * noise(h * 40.) - uAge * .02 * smoothstep(.3, .0, abs(h.y + .02)) * pow(.5 + .5 * sin(h.y * 60. + 2. * sin(h.x * 6.)), 5.) - uAge * .02 * pow(.5 + .5 * sin(h.y * 38. + 3. * noise(h * 3.)), 8.);
}
Mat paint(vec3 h, vec3 p, vec3 n, float m) {
  vec3 sk = lin(uSkin), k = lin(uCap); float az = atan(h.x, h.z);
  if (m == 2.) { vec3 c = vec3(sign(h.x) * EB.x, EB.yz), d = normalize(h - c), g = lookDir(c); float a = acos(clamp(dot(d, g), -1., 1.)) * .19, low = smoothstep(.05, -.12, d.y - g.y); vec3 ic = vec3(.32, .13, .035), i1 = mix(vec3(.012, .006, .004), ic * 2.2, low * smoothstep(.05, .12, a)); vec3 w = vec3(.72, .68, .62); vec3 r = mix(i1, w, smoothstep(.15, .165, a)); r *= smoothstep(.055, .075, a) * .97 + .03; return Mat(r, .05, .07, 0., 0., i1 * .25 * step(a, .15)); }
  if (m > 12.4 && m < 12.6) return Mat(k * 1.1, .3, .05, 0., .4, vec3(0)); if (m > 13.9) return Mat(sk * 1.02 * (.8 + .3 * noise(vec3(az * 20., h.y * 6., 1.))), .6, .04, 0., .9, vec3(0));
  if (m > 11.9) {
    if (capIn(h) < .075 && h.y < .55 && capOut(h) < -.02) { float g = pow(abs(sin(az * 34.)), .7); return Mat(mix(sk * .35, sk * 1.05, g) * mix(vec3(1), k * 1.6 + .3, .25), .7, .03, 0., .9, uMark == 2 ? vec3(.05, .5, .35) * .35 * g : vec3(0)); }
    float t = clamp((h.y - .05) / 1.3, 0., 1.); vec3 c = k * mix(.62, 1.15, smoothstep(.0, .8, t)) * (.8 + .4 * fbm(h * 3.5)); c = mix(c, c * .5 + sk * .25, smoothstep(.2, .05, h.y) * .55); vec3 gl = vec3(0); float ro = .24, wa = 0.;
    if (uMark == 1 || uMark == 2) for (int i = 0; i < 24; i++) { vec3 q = dotAt(i), s = uForm == 1 ? vec3(1.86, .82, 1.82) : uForm == 2 ? vec3(1.02, 1.72, 1.) : uForm == 4 ? vec3(1., 1.62, .98) : vec3(1.44, 1.32, 1.42); vec3 o = vec3(0, uForm == 4 ? .46 : .12, 0) + q * s; if (o.y < .3) continue; float r = .08 + .11 * hash(vec3(float(i), 2., 5.)); if (uForm == 2) r *= .8; wa = max(wa, smoothstep(r * .98, r * .86, length(h - o))); }
    if (uMark == 1) { c = mix(c, vec3(.86, .78, .62) * (.8 + .3 * noise(h * 20.)), wa); ro = mix(ro, .7, wa); } if (uMark == 2) { gl = vec3(.1, 1., .68) * wa * 1.25; c = mix(c, vec3(.3, .9, .7), wa); }
    if (uMark == 3) { float b = smoothstep(-.15, .25, sin(h.y * 15. + .8 * noise(h * 3.))); c = mix(c, mix(c * .35, sk * .8, step(.5, fract(h.y * 1.19))), b * .7); } if (uMark == 4) { float g = smoothstep(.49, .62, fbm(h * 2.2 + 5.)) * smoothstep(.2, .5, h.y); c = mix(c, mix(vec3(.05, .12, .02), vec3(.26, .38, .07), noise(h * 26.)), g); ro = mix(ro, .9, g); }
    if (uForm == 3) c *= .6 + .7 * noise(vec3(az * 26., h.y * 5., 1.)); return Mat(c, ro, .055, 0., .35, gl);
  }
  vec3 q = vec3(abs(h.x), h.yz), c = sk * (.78 + .34 * noise(vec3(az * 22., h.y * 2., 1.))); c = mix(c, sk * vec3(1.05, .52, .45), .65 * smoothstep(.2, .04, length(q - vec3(.4, -.47, .5)))); c = mix(c, vec3(.1, .015, .015), smoothstep(.03, .01, length((h.xy - vec2(0, -.565)) * vec2(.0, 1.)) ) * 0.); c = mix(c, sk * vec3(.5, .36, .28), smoothstep(-.95, -1.4, h.y) * .5); vec3 e = q - EB; c = mix(c, vec3(.03, .015, .01), smoothstep(ER + .04, ER + .02, length(e)) * smoothstep(.035, .005, abs(dot(e, vec3(0., cos(uMood == 3 ? .36 : .74), -sin(uMood == 3 ? .36 : .74))))));
  float b = smoothstep(.028, .014, abs(h.y - .085 - .05 * sin((q.x - .1) * 8.) - (uMood == 3 ? .25 * (q.x - .27) : uMood == 2 && h.x > 0. ? .04 : 0.))) * smoothstep(.12, .16, q.x) * smoothstep(.42, .37, q.x) * step(.2, h.z); c = mix(c, sk * vec3(.22, .13, .08), b * .9);
  if (uExtra == 5) { vec2 s = rot(.45) * (h.xy - vec2(-.36, -.52)); c = mix(c, vec3(.5, .2, .16), .8 * smoothstep(.02, .006, abs(s.x)) * smoothstep(.17, .14, abs(s.y)) * step(.1, h.z)); } return Mat(c, .55, .04, 0., 1., vec3(0));
}
vec3 after(vec3 ro, vec3 rd, float t) { vec3 c = vec3(0); for (int i = 0; i < 26; i++) { float k = float(i); vec3 o = vec3(hash(vec3(k, 1., 1.)) * 3.8 - 1.9, hash(vec3(k, 2., 1.)) * 3.6 - 2., hash(vec3(k, 3., 1.)) * 3. - 1.); float s = dot(o - ro, rd); if (s > t) continue; float d = length(ro + rd * s - o), r = .008 + .016 * hash(vec3(k, 4., 1.)); c += mix(lin(uCap) * 1.4 + .15, vec3(1., .85, .5), .5) * (smoothstep(r, r * .3, d) + .22 * exp(-d * d / (r * r * 14.))); } return c; }
`,
  },

  Octrax: {
    form: 'fins', marks: ['None', 'Rings', 'Glow spots', 'Battle scars'], cam: l => l.fins === 'Fanned' || l.fins === 'Torn' ? [-.18, 4.75, -.3, .04] : [-.2, 4.5, -.3, .04],
    sizes: `
#define SNUB 0.
#define AGEF vec4(.42, .09, .225, -.3)
#define RISE .06
#define NECK .42
#define BLEND .3
#define KEY vec3(-.55, .62, .72)
#define STEP .74
#define EYE vec3(.45, .1, .74)
#define EYER .23
#define EAR vec3(.76, -.34, .0)
#define BAND vec4(.1, .21, .86, .9)
`,
    code: `
const vec3 EB = vec3(.42, .09, .5); const float ER = .225;
vec3 bez(vec3 a, vec3 b, vec3 c, float t) { return mix(mix(a, b, t), mix(b, c, t), t); }
float gS;
// One tentacle: a tapering tube with two rows of suckers.
float arm(vec3 p, vec3 a, vec3 b, vec3 c, float r0, float r1, vec3 side, float n, inout float su) {
  vec2 t = tube(p, a, b, c); float r = mix(r0, r1, pow(t.y, .85)), d = t.x - r; if (d < .12) { float i = clamp(floor(t.y * n + .5), 1., n - 1.) / n, rr = mix(r0, r1, pow(i, .85)); vec3 k = bez(a, b, c, i), ax = normalize(bez(a, b, c, i + .02) - k), lat = normalize(cross(ax, side)); for (int j = -1; j < 2; j += 2) { vec3 o = normalize(side + lat * .55 * float(j)), v = p - k - o * rr * .93; float h = dot(v, o), w = length(v - o * h), s = max(abs(w - rr * .24) - rr * .1, abs(h) - rr * .16) - rr * .05; su = min(su, s); } } return d;
}
float skinD(vec3 p) {
  vec3 q = vec3(sqrt(p.x * p.x + .0008), p.yz); vec3 m = p - vec3(0, .72, -.42); m.yz = rot(.42) * m.yz; float d = ell(m, vec3(.92, 1.16, 1.02)); d -= .035 * noise(p * 2.6) + .012 * noise(p * 7.);
  d = smin(d, ell(p - vec3(0, -.1, .12), vec3(.74, .62, .64)), .3); d = smin(d, cone(q, vec3(.12, .33, .72), vec3(.68, .4, .34), .09, .1), .16); d = smin(d, length(q - vec3(.4, -.24, .5)) - .15, .2); d = smin(d, ell(p - vec3(0, -.2, .72), vec3(.2, .16, .12)), .2);
  d = smax(d, -(length(q - EB - vec3(.05, 0., .14)) - .2), .08); vec3 e = q - EB; e.xz = rot(-.34) * e.xz; e.xy = rot(.1) * e.xy; float le = length(e), lid = abs(le - ER - .014) - .017, open = mix(uMood == 3 ? .22 : .5, -.2, uShut), up = dot(e, vec3(0., cos(open), -sin(open))), lo = dot(e, vec3(0., -cos(.3), -sin(.3))); d = smin(d, max(lid, -max(up, lo)), .06);
  return smax(d, -ell(q - vec3(.07, -.12, .85), vec3(.014, .04, .06)), .02);
}
float finD(vec3 p, out float ray) {
  ray = 0.; if (uForm == 0) return 9.; vec3 f = p - vec3(.72, .1, -.18); f.xz = rot(.42) * f.xz; float bend = .25 * f.x * f.x; f.z += bend; float a = atan(f.y, f.x), r = length(f.xy), L = uForm == 2 ? .62 : 1.12, n = uForm == 2 ? 3.2 : 4.; float k = fract(a * n + .5) - .5; ray = smoothstep(.12, .0, abs(k)); float edge = L * (.84 + .16 * smoothstep(.0, .5, .5 - abs(k)) * 1. - .15 * abs(a) * abs(a)); if (uForm == 3) edge -= .42 * smoothstep(.45, .8, noise(vec3(a * 5.5, 2., 1.))) + .12 * step(.45, abs(k)); float th = .012 + .032 * ray * smoothstep(1.2, .2, r / L); float d = max(abs(f.z + .03 * sin(a * n * 6.283)) - th, r - edge); d = max(d, abs(a) - 1.15); return smax(d, -(f.x + .05), .03);
}
vec2 parts(vec3 p, vec3 w) {
  vec3 q = vec3(abs(p.x), p.yz); vec2 r = vec2(length(q - EB) - ER, 2.); float su = 9., d = 9., ray;
  d = arm(p, vec3(0, -.34, .62), vec3(.1, -.95, 1.02), vec3(-.12, -1.55, .72), .15, .025, normalize(vec3(.75, 0., .7)), 13., su);
  d = smin(d, arm(q, vec3(.2, -.33, .58), vec3(.3, -.95, 1.), vec3(.52, -1.42, .72), .145, .022, normalize(vec3(-.8, 0., .6)), 13., su), .05);
  d = smin(d, arm(q, vec3(.39, -.3, .44), vec3(.62, -.86, .8), vec3(.98, -.98, .66), .13, .02, normalize(vec3(-.55, -.6, .6)), 12., su), .05);
  d = smin(d, arm(q, vec3(.52, -.24, .22), vec3(.86, -.7, .4), vec3(1.06, -.42, .5), .11, .018, normalize(vec3(-.5, .5, .6)), 11., su), .05); float s0 = skinD(p); d = smin(d, s0 + .0, .1); r = U(r, vec2(d, 1.));
  vec3 b = vec3(abs(w.x), w.yz); if (b.x > .6 && w.y < .2) { float su2 = 9.; float k = w.x > 0. ? 1. : -1.; float a1 = arm(b, vec3(1.05, -2.9, -.5), vec3(2.05, -1.75, -.35), vec3(1.42 + .08 * k, -.98 - .14 * k, -.1), .24, .035, normalize(vec3(-.75, .1, .65)), 15., su2); r = U(r, vec2(a1, 1.2)); su = min(su, su2); }
  r = U(r, vec2(su, 13.)); r = U(r, vec2(finD(q, ray) * .7, 14.)); return r;
}
float ringsAt(vec3 h, out float core) { core = 0.; float v = 0.; for (int i = 0; i < 26; i++) { float k = float(i), y = 1. - (k + .5) / 19., rr = sqrt(max(1. - y * y, 0.)), a = k * 2.39996 + .6; vec3 n = vec3(cos(a) * rr, y, sin(a) * rr); if (n.y < .0) continue; vec3 c = vec3(0, .62, -.35) + n * vec3(.95, 1.14, 1.1); float R = .085 + .06 * hash(vec3(k, 1., 1.)), d = length(h - c); if (d > .4) continue; v = max(v, smoothstep(.03, .012, abs(d - R))); core = max(core, smoothstep(R, R * .6, d)); } return v; }
float relief(vec3 h, vec3 p, float m) { if (m > 13.5) { float r; finD(vec3(abs(h.x), h.yz), r); return .01 * r + .004 * noise(h * 30.); } if (m > 1.9) return 0.; float b = .01 * smoothstep(.55, .75, noise(h * 11.)) + .007 * noise(h * 22.) + .003 * noise(h * 55.); return b - uAge * .02 * fbm(h * 6.) * 1.5; }
Mat paint(vec3 h, vec3 p, vec3 n, float m) {
  vec3 sk = lin(uSkin), q = vec3(abs(h.x), h.yz), v = normalize(toHead(vec3(0, uCam.x, 9.)) - h);
  if (m == 2.) { vec3 c = vec3(sign(h.x) * EB.x, EB.yz), d = normalize(h - c), g = normalize(lookDir(c) + vec3(sign(h.x) * .2, 0., 0.)), rt = normalize(cross(vec3(0, 1, 0), g)), u = cross(g, rt); vec2 e = vec2(dot(d, rt), dot(d, u)); float r = length(e), an = atan(e.y, e.x); vec3 ic = lin(uEye), k = mix(ic * 1.5, ic * .3, smoothstep(.2, .85, r)); k *= .6 + .8 * noise(vec3(an * 9., r * 12., 2.)); vec2 b = abs(vec2(e.x, e.y + .14 * e.x * e.x - .02)) - vec2(.3, .06); float pu = length(max(b, 0.)) - .05; k *= smoothstep(-.005, .02, pu); k = mix(k, ic * 2.4, smoothstep(.06, .02, pu) * step(.012, pu) * .5); return Mat(k, .05, .07, 0., 0., k * .4); }
  if (m > 12.9 && m < 13.5) return Mat(mix(sk, vec3(.9, .68, .55), .62), .3, .06, 0., .6, vec3(0));
  if (m > 13.5) { float r; finD(q, r); vec3 c = mix(mix(sk, lin(sC), .45) * 1.1, sk * .4, r); return Mat(c * (.8 + .4 * noise(h * 9.)), .3, .06, 0., .8, mix(sk, lin(sC), .5) * .22 * (1. - r)); }
  float mo = fbm(h * 2.6), sp = noise(h * 11.); vec3 c = sk * mix(.5, 1.3, smoothstep(.25, .75, mo)); c = mix(c, sk * vec3(.35, .3, .42), smoothstep(.56, .7, sp) * .65); c = mix(c, mix(sk, vec3(1., .8, .66), .5), smoothstep(-.1, -.8, n.y) * .5); float fr = pow(1. - max(dot(n, v), 0.), 2.5); c = mix(c, mix(lin(sC), lin(sD), .5 + .5 * sin(h.y * 5.)), fr * .3); c = mix(c, sk * .25, smoothstep(.08, 0., abs(length(q - EB) - ER - .02)) * .6 * step(m, 1.1)); vec3 gl = vec3(0);
  if (m < 1.1) { float co, r = 0.; if (uMark == 1) { r = ringsAt(h, co); c = mix(c, sk * .12, co * .8); c = mix(c, vec3(.08, .5, 1.), r); gl = vec3(.05, .42, 1.) * r * 1.3; } if (uMark == 2) { r = ringsAt(h, co); gl = lin(sC) * (co * 1.35 + .1 * r); c = mix(c, lin(sC), co); } }
  if (uMark == 3 && m < 1.1) { vec2 s = rot(.5) * (h.xy - vec2(.3, .95)), s2 = rot(-.35) * (h.xy - vec2(-.42, .8)); float k = smoothstep(.03, .01, abs(s.x + .02 * sin(s.y * 12.))) * smoothstep(.42, .38, abs(s.y)); k = max(k, smoothstep(.025, .01, abs(s2.x)) * smoothstep(.34, .3, abs(s2.y))); k = max(k, smoothstep(.022, .008, abs(s2.x - .12)) * smoothstep(.24, .2, abs(s2.y))); k = max(k, smoothstep(.012, .005, abs(fract(s.y * 7.) - .5) / 7.) * smoothstep(.085, .07, abs(s.x)) * smoothstep(.36, .33, abs(s.y))); c = mix(c, vec3(.75, .42, .36), k * step(0., h.z) * .85); }
  if (uExtra == 5) { vec2 s = rot(.45) * (h.xy - vec2(-.46, -.2)); c = mix(c, vec3(.72, .38, .34), .85 * smoothstep(.022, .008, abs(s.x)) * smoothstep(.2, .17, abs(s.y)) * step(.2, h.z)); }
  return Mat(c, .2 + .14 * sp, .06, 0., .4, gl);
}
vec3 after(vec3 ro, vec3 rd, float t) { return vec3(0); }
`,
  },
};
