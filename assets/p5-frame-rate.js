// Runs the p5.js previews at the speed they ask for. Load it right after p5.
// The browser offers a frame on every refresh of the screen, and p5's own check skips
// too many of them when the refresh is not a multiple of the frame rate: a 60 fps sketch
// ran at 50 on a 75 Hz screen, and at 57 on a 144 Hz one. This keeps a schedule instead,
// like C++ Mode does.
(function () {
  const refresh = window.requestAnimationFrame.bind(window);
  let last = 0;  // when the last frame was due
  window.requestAnimationFrame = function (callback) {
    const sketch = window.p5 && p5.instance;
    if (!sketch || callback !== sketch._draw) return refresh(callback);
    return refresh(function tick(now) {
      if (sketch._loop) {
        const step = 1000 / sketch._targetFrameRate, due = last + step;
        if (now < due - 2) return refresh(tick);
        last = now - due > step ? now : due;      // fell behind: start over from here
        sketch._lastTargetFrameTime = -Infinity;  // past p5's own check
      }
      callback(now);
    });
  };
})();

// Two p5 functions are slow when a sketch calls them for every pair of points or every
// pixel, most of all in Firefox: Flocking spent half of each frame copying vectors, and
// the noise previews missed their frame rate. These look the same on screen.
(function () {
  if (!window.p5) return;

  p5.Vector.prototype.dist = function (v) {  // p5's makes two vectors for each call
    const x = v.x - this.x, y = v.y - this.y, z = v.z - this.z;
    return Math.sqrt(x * x + y * y + z * z);
  };

  // p5's noise(), with a table instead of three cosines for each octave
  const SIZE = 4096, STEPS = 2048;
  const curve = Float32Array.from({ length: STEPS + 1 }, (_, i) => 0.5 * (1 - Math.cos(i / STEPS * Math.PI)));
  const perlin = new Float32Array(SIZE + 300);  // the start again at the end, so that neighbors need no wrapping
  let filled = false, octaves = 4, falloff = 0.5;
  function fill(next) {
    for (let i = 0; i < SIZE; i++) perlin[i] = next();
    perlin.copyWithin(SIZE, 0, 300);
    filled = true;
  }
  function layers(x, y, z, count, fall) {
    let xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    let xf = x - xi, yf = y - yi, zf = z - zi, sum = 0, amp = 0.5;
    for (let o = 0; o < count; o++) {
      const at = (xi + (yi << 4) + (zi << 8)) & (SIZE - 1);
      const rx = curve[(xf * STEPS + 0.5) | 0], ry = curve[(yf * STEPS + 0.5) | 0];
      let a = perlin[at], b = perlin[at + 16];
      a += rx * (perlin[at + 1] - a);
      b += rx * (perlin[at + 17] - b);
      a += ry * (b - a);
      if (zf > 0) {
        let c = perlin[at + 256], d = perlin[at + 272];
        c += rx * (perlin[at + 257] - c);
        d += rx * (perlin[at + 273] - d);
        c += ry * (d - c);
        a += curve[(zf * STEPS + 0.5) | 0] * (c - a);
      }
      sum += a * amp;
      amp *= fall;
      xi <<= 1; xf *= 2; if (xf >= 1) { xi++; xf--; }
      yi <<= 1; yf *= 2; if (yf >= 1) { yi++; yf--; }
      zi <<= 1; zf *= 2; if (zf >= 1) { zi++; zf--; }
    }
    return sum;
  }
  p5.prototype.noise = function (x, y, z) {
    if (!filled) fill(Math.random);
    return layers(Math.abs(x), Math.abs(y || 0), Math.abs(z || 0), octaves, falloff);
  };
  p5.prototype.noiseDetail = function (lod, fall) {
    if (lod > 0) octaves = lod;
    if (fall > 0) falloff = fall;
  };
  p5.prototype.noiseSeed = function (seed) {
    let z = (seed == null ? Math.random() * 4294967296 : seed) >>> 0;
    fill(() => (z = (1664525 * z + 1013904223) % 4294967296) / 4294967296);
  };
})();
