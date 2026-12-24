// The six races as 3D sculptures for sculpt.js. In each: skinD is the shape of the head, parts adds eyes, hair, and horns,
// relief is fine surface detail (wrinkles, scales, clay), and paint is the color of each point.
window.AXIS_RACES3D = {
  Human: {
    marks: [], cam: l => [l.hair === 'Afro' ? -.22 : l.hair === 'Mohawk' ? -.12 : l.hair === 'Bun' ? -.24 : -.4, l.hair === 'Afro' || l.hair === 'Mohawk' ? 4.5 : l.hair === 'Bun' ? 4.4 : 3.95, -.26, .02],
    sizes: `
#define SNUB 0.
#define AGEF vec4(.335, .04, .24, -.56)
#define RISE .2
#define NECK (uJaw == 2 ? .43 : uJaw == 1 ? .32 : .37)
#define BLEND .2
#define KEY vec3(-.55, .62, .72)
#define STEP .82
#define EYE vec3(.335, .05, .8)
#define EYER .22
#define EAR vec3(.9, -.2, -.08)
#define BAND vec4(.06, .2, .97, 1.08)
`,
    code: `
const vec3 EB = vec3(.335, .04, .575); const float ER = .24;
float lift(float x) { float s = abs(x) / .22; s = min(s * s, 1.6); return uMood == 1 ? s * .085 : uMood == 2 ? (x > 0. ? s * .085 : s * .005) : uMood == 3 ? -s * .035 : s * .008; }
float skinD(vec3 p) {
  vec3 q = vec3(sqrt(p.x * p.x + .0006), p.yz); float jw = uJaw == 1 ? .92 : uJaw == 2 ? 1.12 : uJaw == 3 ? 1.12 : 1., ch = uJaw == 1 ? .17 : uJaw == 2 ? .27 : .22;
  float d = ell(p - vec3(0, .32, -.13), vec3(.85, .9, .98));
  d = smin(d, ell(p - vec3(0, -.26, .12), vec3(.69 * jw, .76, .7)), .32);
  d = smin(d, ell(p - vec3(0, uJaw == 3 ? -.82 : -.88, .47), vec3(ch, .15, .19)), .3);
  d = smin(d, length(q - vec3(.45 * mix(1., jw, .5), -.17, .47)) - (uJaw == 3 ? .27 : .22), .3);
  if (uJaw == 2) d = smin(d, length(q - vec3(.5, -.58, .1)) - .15, .28);
  d = smin(d, cone(q, vec3(.13, .265, .77), vec3(.5, .265, .6), .06, .05), uJaw == 2 ? .13 : .2);
  d = smax(d, -ell(q - vec3(.335, .05, .93), vec3(.29, .2, .2)), .16);
  // eyelids: two curved shells over the eyeball
  vec3 e = q - EB; e.xy = rot(-.07) * e.xy; float le = length(e), lid = abs(le - ER - .012) - .014, squint = uMood == 1 ? .12 : uMood == 3 ? .06 : 0., open = mix(uMood == 3 ? .26 : uMood == 1 ? .38 : .42, -.24, uShut), up = dot(e, vec3(0., cos(open), -sin(open))), lo = dot(e, vec3(0., -cos(.19 - squint), -sin(.19 - squint)));
  float shell = max(lid, -max(up, lo)); d = smin(d, shell, .075);
  float ns = uJaw == 1 ? .88 : 1.05, n = cone(p, vec3(0, .2, .8), vec3(0, -.17, 1.03), .055, .09 * ns); n = smin(n, ell(p - vec3(0, -.185, 1.035), vec3(.09, .08, .09) * ns), .06); n = smin(n, ell(q - vec3(.092 * ns, -.215, .925), vec3(.062, .055, .085)), .06);
  n = smax(n, -ell(q - vec3(.05, -.28, .985), vec3(.03, .035, .05)), .025); d = smin(d, n, .1);
  // mouth
  vec3 m = p; m.y -= lift(p.x); float z = .775 - .75 * p.x * p.x; float full = uJaw == 1 ? 1.25 : 1.; float ul = ell(m - vec3(0, -.505, z), vec3(.2, .044 * full, .07)), ll = ell(m - vec3(0, -.59, z - .008), vec3(.165, .055 * full, .075)); ul = smax(ul, -(length(m.xy - vec2(0, -.435)) - .035), .04);
  d = smin(d, smin(ul, ll, .018), .05); d = smax(d, -ell(m - vec3(0, -.543, z + .075), vec3(.23, .0085, .06)), .02); d = smin(d, d + .012 * smoothstep(.05, .0, length(vec2(abs(p.x) - .235, m.y + .54))), .01);
  // ears
  vec3 a = q - vec3(.86, -.02, -.1); a.xz = rot(-.42) * a.xz; float ear = ell(a, vec3(.065, .24, .15)); ear = smax(ear, -ell(a - vec3(.055, .02, .015), vec3(.05, .16, .09)), .035); ear = smin(ear, cone(a, vec3(.02, .1, .03), vec3(.02, -.08, .04), .02, .025), .03); return smin(d, ear, .06);
}
float hl(vec3 p) { return noise(p); }
vec2 strand(vec3 p, float across, float along) { float w = across + .35 * noise(vec3(across * 1.3, along * 1.5, 1.)); float lock = abs(fract(w * 1.7) - .5) * 2., fine = noise(vec3(w * 22., along * 2., 2.)); return vec2(lock, fine); }
float hairD(vec3 p) {
  if (uHairS == 0) return 9.; vec3 q = vec3(abs(p.x), p.yz), c = p - vec3(0, .33, -.15); float base = ell(c, vec3(.9, .95, 1.03)), face = ell(p - vec3(0, -.22, 1.02), vec3(.74, .94, .72)), az = atan(p.x, p.z + .15), top = atan(p.x, p.y - .1);
  float side = p.y + .32 + .25 * smoothstep(.2, -.4, p.z) * 1.; float d = 9.; vec2 s;
  if (uHairS == 1) { d = base + .025; d = smax(d, -face, .04); d = smax(d, -(p.y + .12 + .3 * smoothstep(.1, -.6, p.z)), .08); return d - .006 * noise(p * 60.); }
  if (uHairS == 2) { s = strand(p, top * 4.6 + p.z * 1.1, p.z * 2.4); float puff = .09 + .07 * smoothstep(.5, 1.2, p.y); d = base - puff * (.7 + .3 * s.x + .5 * noise(p * vec3(5., 4., 3.5))) - .02 * s.y; face += -.05 + .09 * abs(fract(p.x * 4.5 + .3) - .5); d = smax(d, -face, .05); d = smax(d, -(p.y + .08 + .4 * smoothstep(.05, -.6, p.z)), .1); float tuft = ell(p - vec3(-.06, 1.02, .58), vec3(.55, .2, .32)) - .05 * s.x - .08 * noise(p * 5.); tuft = smax(tuft, -(face + .1), .05); return smin(d, tuft, .16); }
  if (uHairS == 3) { float u = p.x * .9 + p.z * .55; s = strand(p, (p.y - .35 * p.x) * 3.2 + p.z * .8, u * 2.); d = base - .05 - .035 * s.x - .02 * s.y; d = smax(d, -face, .05); d = smax(d, -(p.y - .12 + .5 * smoothstep(.05, -.6, p.z)), .1); vec3 w = p - vec3(.1, .99, .44); w.xy = rot(.2) * w.xy; float sw = ell(w, vec3(.76, .21 + .06 * w.x, .54)) - .05 * s.x - .02 * s.y; sw = smax(sw, -ell(p - vec3(-.15, .32, 1.05), vec3(.85, .52, .42)), .06); return smin(d, sw, .12); }
  if (uHairS == 7) { d = base - .16; float k = 9.; for (int i = 0; i < 2; i++) { vec3 g = p * (5.2 + 2.2 * float(i)) + float(i) * 3.7, id = floor(g), f = fract(g) - .5; k = min(k, (length(f + .25 * (vec3(hash(id), hash(id + 3.), hash(id + 7.)) - .5)) - .48) / (5.2 + 2.2 * float(i))); } float curl = .06 * sin(20. * length(fract(p * 4.7) - .5) + 9. * noise(p * 5.)); d = (base - .12 - .17 * smoothstep(.15, .85, noise(p * 4.4 + 2.)) - .05 * noise(p * 9.)) * .55; d = smax(d, -(face + .06), .08); return smax(d, -(p.y + .42 + .2 * smoothstep(.1, -.5, p.z)), .16); }
  if (uHairS == 8) { d = ell(p - vec3(0, .55, -.22), vec3(1.42, 1.34, 1.3)); d = smax(d, -(ell(p - vec3(0, -.22, 1.1), vec3(.8, 1.0, 1.1))), .14); d = smax(d, -(p.y + .5), .25); return d - .07 * noise(p * 15.) - .05 * noise(p * 7.) - .03 * noise(p * 31.); }
  if (uHairS == 9 || uHairS == 10) { s = strand(p, top * 2.8, p.z); s = strand(p, atan(p.x, .9 - p.y * .2 + p.z * .2) * 3.4, length(p.yz)); d = base - .03 - .018 * s.x - .012 * s.y; d = smax(d, -(face + .015), .045); d = smax(d, -(p.y + .3 + .25 * smoothstep(.1, -.5, p.z)), .1);
    if (uHairS == 9) { vec3 b = p - vec3(0, 1.38, -.42); float a = atan(b.x, b.z), tw = .035 * sin(a * 3. + b.y * 16.); d = smin(d, ell(b, vec3(.4, .34, .4)) - tw - .012 * noise(vec3(a * 12., b.y * 22., 1.)), .07); }
    else { d += .05 * smoothstep(.035, 0., q.x) * smoothstep(.3, .6, p.y); float y = clamp(p.y, -2.6, -.25), ph = (p.y + .2) * 7.5; vec3 ce = vec3(.86 + .06 * sin((y + .3) * 1.2), y, .12 + .28 * smoothstep(-.4, -1.7, y)); float br = 9.; for (int i = 0; i < 3; i++) { float a = ph + float(i) * 2.0944; vec3 o = ce + vec3(.085 * sin(a), 0., .06 * sin(2. * a)); br = smin(br, length((q - o) * vec3(1., .62, 1.)) - .105 * mix(1., .72, smoothstep(-.8, -2.6, y)), .02); } d = min(smin(d, br * .8 - .008 * noise(p * vec3(40., 9., 40.)), .06), length((q - vec3(ce.x, -.62, ce.z)) * vec3(1, 1.4, 1)) - .5 + .5); } return d; }
  if (uHairS == 11) { s = strand(p, p.z * 3.2 + p.y * .4, p.y); d = smax(smax(base + .03, -face, .04), -(p.y + .05 + .3 * smoothstep(.1, -.6, p.z)), .08); vec3 m = p - vec3(0, .55, -.2); float r = length(m.yz), a = atan(m.z, m.y), sp = .78 + .62 * smoothstep(-2.3, -.7, a) * smoothstep(1.7, .55, a) + .1 * sin(a * 21. + 2. * noise(m * 4.)) * smoothstep(1.5, .9, a); float cr = max(abs(m.x) - .17 * (1.25 - .62 * smoothstep(.5, 1.5, r)) - .02 * s.x, r - sp); cr = smax(cr, -(m.y + .1), .1); return min(d, cr * .72 - .02 - .008 * s.y); }
  // long styles: a shell, plus curtains that fall past the face
  float len = uHairS == 5 ? -.78 : uHairS == 4 ? -.98 : -2.9, wv = uHairS == 4 ? .085 * sin(p.y * 7. + az * 2.) : uHairS == 6 ? .035 * sin(p.y * 3.4 + az * 3.) : 0.;
  s = strand(p, mix(az, top, 0.) * 2.7 + wv * 3., p.y * .7); d = base - .085 - .035 * s.x - .012 * s.y; vec3 f2 = p; f2.x += uHairS == 4 ? .16 : uHairS == 6 ? 0. : 0.; float part = uHairS == 5 ? ell(p - vec3(0, -.5, 1.08), vec3(.7, .98, .75)) : ell(f2 - vec3(0, -.27, 1.04), vec3(.63, 1.12 - .2 * abs(p.x), .75)); d = smax(d, -part, .05);
  float ry = smoothstep(.3, -.6, p.y), R = .93 + .06 * ry + wv + (uHairS == 6 ? .1 * smoothstep(-.8, -2., p.y) : uHairS == 5 ? .08 * smoothstep(-.2, -.8, p.y) : .1 * ry); vec3 e = p - vec3(0, 0, -.2); float tubeR = length(e.xz * vec2(1., uHairS == 6 ? 1.02 : .97)) - R; float cur = abs(tubeR + .1) - .12 - .03 * s.x - .012 * s.y; cur = max(cur, p.y - .45); cur = smax(cur, -(p.y - len - .06 * s.x), .1); cur = smax(cur, -(ell(p - vec3(0, -.4, 1.05), vec3(uHairS == 5 ? .72 : .66, 1.6, .98))), .08); if (uHairS == 6) cur = smax(cur, -(ell(p - vec3(0, -2.2, 1.1), vec3(.62, 1.6, 1.3))), .15); return smin(d, cur * .85, .12);
}
float beardMask(vec3 p) { vec3 q = vec3(abs(p.x), p.yz); float m = 0.; float must = smoothstep(.05, -.02, ell(q - vec3(.1, -.405 - .12 * q.x, .84), vec3(.16, .05, .16))), chin = smoothstep(.06, -.04, ell(p - vec3(0, -.84, .6), vec3(.24, .24, .4))), full = smoothstep(-.18, -.3, p.y + .28 * smoothstep(.72, .3, q.x)) * smoothstep(-.35, .1, p.z), lips = smoothstep(.2, .25, length((p.xy - vec2(0, -.548 + lift(p.x))) * vec2(1., 2.5))); if (uBeard == 1 || uBeard == 4) m = max(full, must); if (uBeard == 2) m = must; if (uBeard == 3) m = max(max(must, chin), smoothstep(.05, .01, abs(q.x - .235 + .1 * smoothstep(-.6, -.9, p.y)) - .035) * smoothstep(-.4, -.48, p.y) * smoothstep(-.98, -.85, p.y) * step(.4, p.z)); return m * lips; }
float beardD(vec3 p, float skin) { if (uBeard < 2) return 9.; float b = beardMask(p); vec2 s = strand(p, p.x * 5. + p.z * 2., p.y * 2.); float th = uBeard == 4 ? .025 + .05 * smoothstep(-.15, -.5, p.y) + .18 * smoothstep(-.45, -1., p.y) * smoothstep(-.2, .5, p.z) : .045 + .06 * smoothstep(-.6, -1., p.y); return skin - (b - .12) * th * (.8 + .45 * s.x + .15 * s.y); }
vec2 parts(vec3 p, vec3 w) { vec3 q = vec3(abs(p.x), p.yz); vec2 r = vec2(length(q - EB) - ER, 2.); if (length(p - vec3(0, .3, -.1)) < 2.4 || uHairS == 6 || uHairS == 10) r = U(r, vec2(hairD(p) * .85, 3.)); if (uBeard > 1 && p.y < -.2 && p.z > -.4 && length(p) < 1.6) r = U(r, vec2(beardD(p, skinD(p)) * .6, 3.2)); return r; }
float brow(vec3 p) { vec3 q = vec3(abs(p.x), p.yz); float t = (q.x - .12) / .48, y = .285 + .085 * sin(clamp(t, 0., 1.) * 2.5) - .02 * t + (uMood == 3 ? -.075 * (1. - t) + .02 * t : uMood == 1 ? .02 : uMood == 2 && p.x > 0. ? .05 : 0.), th = (uJaw == 1 ? .036 : uJaw == 2 ? .064 : .052) * mix(1.15, .45, clamp(t, 0., 1.)); return smoothstep(th, th * .6, abs(q.y - y)) * smoothstep(-.06, .05, t) * smoothstep(1.06, .85, t) * step(.3, p.z); }
float relief(vec3 h, vec3 p, float m) {
  if (m > 2.9 && m < 3.9) { float a = m > 3.1 ? h.x * 14. + h.z * 8. : uHairS == 7 ? noise(h * 3.1) * 16. : uHairS == 8 ? noise(h * 26.) * 9. : atan(h.x, h.z + .2) * 9. + h.y * .6; return .014 * noise(vec3(a * 7., h.y * 2.5, h.z * 2.5)) + .008 * noise(vec3(a * 19., h.y * 4., 1.)); }
  if (m > 1.5) return 0.; vec3 q = vec3(abs(h.x), h.yz); float b = .0022 * noise(h * 70.) + .0035 * noise(h * 26.), a = uAge, f = smoothstep(.3, .6, h.z);
  b += .02 * brow(h) * (.5 + .7 * noise(vec3((h.x * 1.2 + h.y) * 75., h.y * 14., 1.)));
  b -= a * .022 * f * smoothstep(.36, .5, h.y) * smoothstep(.9, .7, h.y) * pow(.5 + .5 * sin(h.y * 52. + 1.5 * sin(h.x * 5.) + 1.5 * noise(h * 5.)), 6.);
  float nl = abs(q.x - .17 - .28 * smoothstep(-.2, -.62, h.y) + .06 * noise(h * 6.)); b -= (.006 + .036 * a) * f * smoothstep(.05, 0., nl) * smoothstep(-.14, -.26, h.y) * smoothstep(-.72, -.55, h.y);
  b -= a * .018 * smoothstep(.62, .7, q.x) * smoothstep(.9, .74, q.x) * smoothstep(.2, .05, abs(h.y - .04)) * pow(.5 + .5 * sin(atan(h.y - .05, q.x - .5) * 22.), 4.);
  b -= a * .02 * smoothstep(.03, 0., abs(length((q.xy - vec2(.335, .06)) * vec2(.85, 1.)) - .27)) * step(h.y, .02) * f; b += a * .012 * fbm(h * 9.) ; return b;
}
Mat paint(vec3 h, vec3 p, vec3 n, float m) {
  vec3 q = vec3(abs(h.x), h.yz), sk = lin(uSkin);
  if (m == 2.) { vec3 c = vec3(sign(h.x) * EB.x, EB.yz), d = normalize(h - c), g = lookDir(c); float a = acos(clamp(dot(d, g), -1., 1.)) * ER, ir = .132; vec3 up = normalize(cross(g, vec3(1, 0, 0))), rt = cross(up, g); float an = atan(dot(d, up), dot(d, rt)); vec3 w = mix(vec3(.78, .75, .72), vec3(.62, .3, .26), smoothstep(.12, .3, a) * .55), ic = lin(uEye), i1 = mix(ic * 1.5 + .02, ic * .35, smoothstep(.45, 1., a / ir)); i1 *= .6 + .9 * noise(vec3(an * 9., a * 14., 1.)); i1 = mix(i1, ic * 2.2 + vec3(.05, .04, .01), smoothstep(.065, .045, a) * .6); vec3 k = mix(i1, w, smoothstep(ir - .008, ir + .006, a)); k *= smoothstep(.044, .054, a); k = mix(k, k * .25, smoothstep(.016, 0., abs(a - ir)) * .7); return Mat(k, .06, .06, 0., .15, i1 * .12 * step(a, ir) * step(.045, a)); }
  if (m > 2.9 && m < 3.9) { vec3 c = lin(uHair); float s = noise(vec3(atan(h.x, h.z + .2) * 60., h.y * 3., h.z * 3.)); return Mat(c * (.45 + .95 * s) + .004, .36, .055, 0., .25, vec3(0)); }
  float r1 = smoothstep(.42, .0, length(q - vec3(.45, -.2, .62))), r2 = smoothstep(.2, 0., length(h - vec3(0, -.22, 1.05))), r3 = smoothstep(.25, 0., length(q - vec3(.9, .05, -.1))); vec3 red = sk * vec3(1.25, .62, .55); vec3 c = mix(sk, red, clamp(.5 * r1 + .55 * r2 + .6 * r3, 0., .8)); c *= .86 + .28 * fbm(h * 6.); c *= 1. - .22 * smoothstep(.26, .12, length((q.xy - vec2(.33, -.02)) * vec2(.9, 1.2))) * smoothstep(.4, .7, h.z);
  vec2 l = vec2(h.x, h.y - lift(h.x)); float full = uJaw == 1 ? 1.25 : 1.; float lp = smoothstep(.012, -.012, max(length((l - vec2(0, -.55)) * vec2(.52, 1.05 / full)) - .115, h.z < .4 ? 1. : -1.)); vec3 lc = uJaw == 1 ? mix(sk, vec3(.5, .06, .08), .55) : mix(sk * vec3(.9, .55, .5), vec3(.3, .09, .08), .3); c = mix(c, lc, lp * .85); c *= 1. - .75 * smoothstep(.014, .002, abs(l.y + .543 - .006)) * step(abs(h.x), .215) * step(.4, h.z);
  float br = brow(h); vec3 hc = lin(uHair) * .42; c = mix(c, hc, br * .97 * (.72 + .35 * noise(vec3((h.x * 1.2 + h.y) * 75., h.y * 14., 1.))));
  vec3 e = q - EB; float le = length(e); e.xy = rot(-.07) * e.xy; float open = mix(uMood == 3 ? .26 : uMood == 1 ? .38 : .42, -.24, uShut), up = dot(e, vec3(0., cos(open), -sin(open))); float near = smoothstep(ER + .045, ER + .02, le); c = mix(c, vec3(.012, .008, .008), near * smoothstep(uJaw == 1 ? .04 : .026, .004, abs(up)) * step(0., e.z)); c = mix(c, c * vec3(.75, .5, .46), near * .22); if (uJaw == 1) c = mix(c, c * vec3(.62, .36, .4), near * step(.02, up) * .55);
  if (uHairS == 1 || uHairS == 11) c = mix(c, hc, 0.); if (uBeard == 1) { float b = beardMask(h); c = mix(c, mix(c, lin(uHair), .75), b * (.28 + .5 * step(.62, noise(h * 85.)))); }
  if (uExtra == 5) { vec2 s = rot(.45) * (h.xy - vec2(-.46, -.24)); float k = smoothstep(.022, .006, abs(s.x + .02 * sin(s.y * 14.))) * smoothstep(.26, .22, abs(s.y)) * step(.2, h.z); c = mix(c, sk * vec3(1.15, .75, .72) + .06, k * .8); }
  return Mat(c, .47 - .1 * r2 - .16 * lp, .045 + .02 * lp, 0., .8, vec3(0));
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
