import PearlCanvas from '../components/PearlCanvas.tsx'

export default function PearlBand() {
  return (
    <div
      aria-hidden="true"
      className="pearl pearl-band relative overflow-hidden"
    >
      {/* As tall as the hero's canvas, as the pattern scales with its height. */}
      <PearlCanvas className="absolute top-1/2 h-svh min-h-full w-full -translate-y-1/2" />
    </div>
  )
}
