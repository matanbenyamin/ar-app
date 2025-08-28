// Simple astronomy utilities for Polaris
// Polaris J2000 coordinates (approx): RA 2h 31m 49s, Dec +89.2641°
// Using low-precision formulas sufficient for AR alignment

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

function julianDay(date) {
  const time = date.getTime();
  return time / 86400000 + 2440587.5;
}

function gmst(date) {
  // Greenwich Mean Sidereal Time in degrees
  const JD = julianDay(date);
  const T = (JD - 2451545.0) / 36525.0;
  let gmst = 280.46061837 + 360.98564736629 * (JD - 2451545.0) + 0.000387933 * T * T - (T * T * T) / 38710000.0;
  gmst = ((gmst % 360) + 360) % 360;
  return gmst; // degrees
}

function localSiderealTime(date, longitudeDeg) {
  const gst = gmst(date);
  let lst = gst + longitudeDeg;
  lst = ((lst % 360) + 360) % 360;
  return lst; // degrees
}

function hmsToDegrees(h, m, s) {
  return 15 * (h + m / 60 + s / 3600);
}

// Precess RA/Dec from J2000 to current epoch (very rough; negligible for Polaris over short timescales)
function getPolarisRaDecDegrees() {
  // Fixed for our purpose
  const raDeg = hmsToDegrees(2, 31, 49); // ~37.9542°
  const decDeg = 89.2641;
  return { raDeg, decDeg };
}

export function computePolarisAltAz(date, latitudeDeg, longitudeDeg) {
  const { raDeg, decDeg } = getPolarisRaDecDegrees();
  const lstDeg = localSiderealTime(date, longitudeDeg);
  // Hour Angle in degrees
  let haDeg = lstDeg - raDeg;
  haDeg = ((haDeg % 360) + 360) % 360;
  const haRad = haDeg * DEG2RAD;
  const latRad = latitudeDeg * DEG2RAD;
  const decRad = decDeg * DEG2RAD;

  const sinAlt = Math.sin(decRad) * Math.sin(latRad) + Math.cos(decRad) * Math.cos(latRad) * Math.cos(haRad);
  const altitudeRad = Math.asin(sinAlt);

  const cosAz = (Math.sin(decRad) - Math.sin(altitudeRad) * Math.sin(latRad)) / (Math.cos(altitudeRad) * Math.cos(latRad));
  let azimuthRad = Math.acos(Math.min(1, Math.max(-1, cosAz)));

  // Resolve azimuth quadrant using HA
  if (Math.sin(haRad) > 0) {
    azimuthRad = 2 * Math.PI - azimuthRad;
  }

  return {
    altitudeDeg: altitudeRad * RAD2DEG,
    azimuthDeg: azimuthRad * RAD2DEG, // 0° = North, 90° = East
  };
} 