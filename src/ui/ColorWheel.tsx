import { useRef, useState } from "preact/hooks";
import { hueSatToPoint, MAX_SAT, pointToHueSat } from "../shared/wheel.ts";

interface Props {
  hue: number;
  saturation: number;
  onChange: (hue: number, saturation: number) => void;
}

const SIZE = 168;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export function ColorWheel({ hue, saturation, onChange }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const update = (e: PointerEvent) => {
    const rect = ref.current!.getBoundingClientRect();
    const r = rect.width / 2;
    const { hue: h, saturation: s } = pointToHueSat(e.clientX - (rect.left + r), e.clientY - (rect.top + r), r);
    onChange(h, s);
  };

  // Arrow keys: left/right turn the hue, up/down change saturation. Shift = bigger steps.
  const onKeyDown = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 15 : 3;
    const sstep = e.shiftKey ? 25 : 5;
    if (e.key === "ArrowRight") onChange((hue + step) % 360, saturation);
    else if (e.key === "ArrowLeft") onChange((hue - step + 360) % 360, saturation);
    else if (e.key === "ArrowUp") onChange(hue, clamp(saturation + sstep, 0, MAX_SAT));
    else if (e.key === "ArrowDown") onChange(hue, clamp(saturation - sstep, 0, MAX_SAT));
    else return;
    e.preventDefault();
  };

  const p = hueSatToPoint(hue, saturation);
  const half = SIZE / 2;

  return (
    <div
      class={"wheel" + (dragging ? " dragging" : "")}
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label="Color wheel"
      aria-valuemin={0}
      aria-valuemax={360}
      aria-valuenow={hue}
      aria-valuetext={`Hue ${hue} degrees, saturation ${saturation} percent`}
      style={{ width: SIZE, height: SIZE }}
      onKeyDown={onKeyDown}
      onPointerDown={(e) => {
        setDragging(true);
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        update(e);
      }}
      onPointerMove={(e) => dragging && update(e)}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
      onDblClick={() => onChange(0, 100)}
      title="Drag to pick hue (angle) and saturation (distance). Double-click to reset."
    >
      <div
        class="wheel-dot"
        style={{
          left: half + p.x * half,
          top: half + p.y * half,
          background: `hsl(${hue} ${Math.min(100, saturation / 2)}% 50%)`,
        }}
      />
    </div>
  );
}
