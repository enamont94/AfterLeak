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
    <strong aria-label="AfterLeak">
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
// Discrete wave bands, deterministic across renders.
const bands = Array.from({ length: 5 }, (_, i) => {
  let d = "";
  for (let x = 0; x < 180; x++) {
    const y = Math.round(
      18 +
        Math.sin(x / 17 + i * 0.4) * 6 +
        Math.cos(x / 10 + i * 0.18) * 3 +
        i * 2,
    );
    d += "M" + x + " " + y + "h.66v.66h-.66z";
  }
  return <path key={i} d={d} opacity={0.55 - i * 0.09} />;
});
export function Wave() {
  return (
    <svg
      className="wave"
      aria-hidden="true"
      viewBox="0 0 180 38"
      preserveAspectRatio="none"
      fill="white"
    >
      {bands}
    </svg>
  );
}
