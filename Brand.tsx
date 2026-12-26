import { useEffect, useState } from "react";
const letters = [
  [
    "110000",
    "110000",
    "110000",
    "110000",
    "110000",
    "110000",
    "110000",
    "111111",
    "111111",
  ],
  [
    "0000000",
    "0000000",
    "0111110",
    "1100011",
    "1111111",
    "1100000",
    "1100000",
    "0111110",
    "0011111",
  ],
  [
    "0000000",
    "0000000",
    "0111110",
    "0000011",
    "0111111",
    "1100011",
    "1100011",
    "1111111",
    "0111011",
  ],
  [
    "1100000",
    "1100000",
    "1100011",
    "1100110",
    "1101100",
    "1111000",
    "1101100",
    "1100110",
    "1100011",
  ],
];
const pixels = letters.map((rows, i) =>
  rows
    .map((row, y) =>
      [...row]
        .map((bit, x) =>
          bit === "1"
            ? "M" + ([0, 7, 15, 23][i] + x) + " " + y + "h1v1h-1z"
            : "",
        )
        .join(""),
    )
    .join(""),
);
export function Brand() {
  return (
    <strong role="img" aria-label="AfterLeak">
      <svg aria-hidden="true" width="34" height="30" viewBox="0 0 34 30">
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M1 26 12 3Q13 1 15 1H19Q21 1 22 3L33 26Q34 29 31 29H25L22 24H12L9 29H3Q0 29 1 26ZM17 7C15 11 12 13 12 16A5 5 0 0 0 22 16C22 13 19 11 17 7"
        />
      </svg>
      After
      <svg
        aria-hidden="true"
        width="70"
        height="20"
        viewBox="0 0 35 10"
        shapeRendering="crispEdges"
      >
        {[...pixels, "M31 2h1v1h-1zM33 5h1v1h-1zM31 7h1v1h-1z"].map((d, i) => (
          <path
            className="glyph"
            key={i}
            style={{ animationDelay: 100 + i * 85 + "ms" }}
            fill="currentColor"
            d={d}
          />
        ))}
      </svg>
    </strong>
  );
}
let opened = false;
/** The pixel logo assembles once when the site opens. It never blocks a click. */
export function Opening() {
  const [on, set] = useState(
    () =>
      !opened && matchMedia("(prefers-reduced-motion: no-preference)").matches,
  );
  useEffect(() => {
    opened = true;
    if (!on) return;
    const end = () => set(false);
    // The timer also covers a browser that would not run the animation.
    const timer = setTimeout(end, 2200);
    const events = ["pointerdown", "keydown", "wheel"];
    events.forEach((e) => addEventListener(e, end, { passive: true }));
    return () => {
      clearTimeout(timer);
      events.forEach((e) => removeEventListener(e, end));
    };
  }, [on]);
  if (!on) return null;
  return (
    <div className="opening" aria-hidden="true">
      <Brand />
    </div>
  );
}
