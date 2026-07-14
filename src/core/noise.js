/**
 * noise.js — compact 3D value noise, zero dependencies.
 * Not simplex-grade, but plenty for "air current" particle drift where the
 * field is sampled at large scale and low frequency. Deterministic (seeded
 * hash), smooth (quintic fade), range roughly [-1, 1].
 */

/* integer-lattice hash → [-1, 1] */
function hash3(x, y, z) {
  let n = x * 374761393 + y * 668265263 + z * 2147483647;
  n = (n ^ (n >> 13)) * 1274126177;
  n = n ^ (n >> 16);
  // map 32-bit int to [-1, 1]
  return (n & 0x7fffffff) / 0x3fffffff - 1;
}

/* quintic fade — smoother derivative than cubic, no grid artifacts */
function fade(t) {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Sample 3D value noise at (x, y, z). ~[-1, 1].
 */
export function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = fade(xf), v = fade(yf), w = fade(zf);

  return lerp(
    lerp(
      lerp(hash3(xi, yi, zi),     hash3(xi + 1, yi, zi),     u),
      lerp(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), u),
      v
    ),
    lerp(
      lerp(hash3(xi, yi, zi + 1),     hash3(xi + 1, yi, zi + 1),     u),
      lerp(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), u),
      v
    ),
    w
  );
}

/**
 * curl-ish 3D flow vector: three decorrelated noise samples (big fixed
 * offsets act as separate seeds). Returns into `out` {x,y,z} to avoid
 * allocating per particle per frame.
 */
export function flow3(x, y, z, t, out) {
  out.x = noise3(x + t, y, z);
  out.y = noise3(x, y + t + 31.4, z + 47.2);
  out.z = noise3(x + 12.9, y + 71.7, z + t);
  return out;
}
