const RAD2DEG = 180 / Math.PI;

export function clampAngle(deg) {
  return ((deg % 360) + 360) % 360;
}

export function angularSeparationDeg(a, b) {
  const diff = Math.abs(clampAngle(a) - clampAngle(b));
  return diff > 180 ? 360 - diff : diff;
}

export function computeHeadingFromMagnetometer(mag) {
  const { x, y } = mag || { x: 0, y: 0 };
  if (x === 0 && y === 0) return NaN;
  let heading = Math.atan2(y, x) * RAD2DEG; // device coords: x east, y north approx
  // Convert to 0..360 with 0 = North
  heading = 90 - heading; // rotate so that 0 is North
  return clampAngle(heading);
}

export function computeAltitudeFromAccelerometer(accel) {
  // Estimate device pitch relative to horizon
  const { x, y, z } = accel || { x: 0, y: 0, z: -9.81 };
  const g = Math.sqrt(x * x + y * y + z * z) || 9.81;
  const nx = x / g;
  const ny = y / g;
  const nz = z / g;
  // Pitch angle: 0 at horizon, +90 looking straight up when device back is vertical
  // Using pitch = atan2(-nx, sqrt(ny^2 + nz^2))
  const pitchRad = Math.atan2(-nx, Math.sqrt(ny * ny + nz * nz));
  const pitchDeg = pitchRad * RAD2DEG;
  // Approximate camera tilt equals pitch when held in portrait upright
  const altitudeDeg = pitchDeg;
  return altitudeDeg;
} 