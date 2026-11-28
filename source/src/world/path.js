// Smooth enemy paths: Catmull-Rom curves resampled into evenly spaced polylines.
import * as THREE from 'three';

export class Path {
  constructor(ctrl, step = 0.5) {
    const pts = ctrl.map(([x, z]) => new THREE.Vector3(x, 0, z));
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5);
    const approx = curve.getLength();
    const n = Math.max(8, Math.ceil(approx / step));
    const sampled = curve.getSpacedPoints(n);
    this.pts = sampled;
    this.cum = new Float32Array(sampled.length);
    let L = 0;
    for (let i = 1; i < sampled.length; i++) {
      L += sampled[i].distanceTo(sampled[i - 1]);
      this.cum[i] = L;
    }
    this.length = L;
    this.seg = L / (sampled.length - 1);
  }

  // Position at distance d along the path (with optional lateral offset). Writes into out, returns tangent angle.
  sample(d, out, lateral = 0) {
    const pts = this.pts;
    if (d <= 0) d = 0;
    if (d >= this.length) d = this.length - 1e-4;
    let i = Math.floor(d / this.seg);
    if (i >= pts.length - 1) i = pts.length - 2;
    // correct for tiny spacing drift
    while (i > 0 && this.cum[i] > d) i--;
    while (i < pts.length - 2 && this.cum[i + 1] < d) i++;
    const a = pts[i], b = pts[i + 1];
    const segL = this.cum[i + 1] - this.cum[i] || 1;
    const t = (d - this.cum[i]) / segL;
    const dx = b.x - a.x, dz = b.z - a.z;
    out.x = a.x + dx * t;
    out.z = a.z + dz * t;
    out.y = 0;
    if (lateral) {
      const inv = 1 / (Math.hypot(dx, dz) || 1);
      out.x += -dz * inv * lateral;
      out.z += dx * inv * lateral;
    }
    return Math.atan2(dx, dz);
  }

  // Distance from (x,z) to the path polyline, plus the path distance of the closest point.
  nearest(x, z) {
    const pts = this.pts;
    let best = Infinity, bestD = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const dx = b.x - a.x, dz = b.z - a.z;
      const l2 = dx * dx + dz * dz || 1;
      let t = ((x - a.x) * dx + (z - a.z) * dz) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = a.x + dx * t - x, pz = a.z + dz * t - z;
      const d2 = px * px + pz * pz;
      if (d2 < best) {
        best = d2;
        bestD = this.cum[i] + t * (this.cum[i + 1] - this.cum[i]);
      }
    }
    return { dist: Math.sqrt(best), along: bestD };
  }
}
