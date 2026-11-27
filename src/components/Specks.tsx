// A scattered value between 0 and 1 that is the same on every visit, so nothing
// changes between renders. Each `seed` gives an unrelated series.
const scatter = (index: number, seed: number) => {
  const value = Math.sin((index + 1) * 12.9898 + seed * 78.233) * 43758.5453
  return value - Math.floor(value)
}

const specks = Array.from({ length: 60 }, (_, index) => {
  // Every fifth one is a larger four-point sparkle, the rest are dots.
  const sparkle = index % 5 === 0
  const size = sparkle ? 9 + scatter(index, 1) * 7 : 1.5 + scatter(index, 1) * 2
  const float = 7 + scatter(index, 2) * 9
  const twinkle = 1.6 + scatter(index, 9) * 2.8
  const style = {
    left: `${scatter(index, 3) * 100}%`,
    top: `${scatter(index, 4) * 100}%`,
    width: size,
    height: size,
    '--peak': 0.65 + scatter(index, 5) * 0.35,
    '--float-time': `${float}s`,
    '--twinkle-time': `${twinkle}s`,
    // Negative delays, so they don't all move or flash together.
    '--float-delay': `${-scatter(index, 6) * float}s`,
    '--twinkle-delay': `${-scatter(index, 10) * twinkle}s`,
    '--float-x': `${(scatter(index, 7) - 0.5) * 50}px`,
    '--float-y': `${(scatter(index, 8) - 0.5) * 50}px`,
  }
  return { sparkle, style }
})

/** Light glitter that twinkles and floats gently in place. Decoration only. */
export default function Specks() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {specks.map(({ sparkle, style }, index) => (
        <span
          key={index}
          style={style}
          className={`speck absolute max-md:even:hidden ${sparkle ? 'sparkle' : 'rounded-full'}`}
        />
      ))}
    </div>
  )
}
