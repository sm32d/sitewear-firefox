/** Color wheel mapping: angle (clockwise from top) = hue 0-360, radius = saturation 0-200%. */
export const MAX_SAT = 200;

export interface HueSat {
  hue: number;
  saturation: number;
}

/** Pointer offset from the wheel center (dx, dy in px, y down) -> settings. */
export function pointToHueSat(dx: number, dy: number, radius: number): HueSat {
  const angle = (Math.atan2(dx, -dy) * 180) / Math.PI;
  const hue = Math.round((angle + 360) % 360);
  const r = Math.min(1, Math.hypot(dx, dy) / radius);
  return { hue, saturation: Math.round(r * MAX_SAT) };
}

/** Settings -> dot position as fractions of the radius (x right, y down). */
export function hueSatToPoint(hue: number, saturation: number): { x: number; y: number } {
  const a = (hue * Math.PI) / 180;
  const r = Math.min(1, saturation / MAX_SAT);
  return { x: Math.sin(a) * r, y: -Math.cos(a) * r };
}
