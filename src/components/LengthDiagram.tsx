import type { ComponentProps } from 'react'

const cell = 40

const gridRows = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((row) => `M-160 ${-cell * row}H160`)
const gridColumns = [-3, -2, -1, 0, 1, 2, 3].map((column) => `M${cell * column} 160V-400`)

const numbers = [9, 8, 7, 6, 5, 4, 3, 2, 1]
const arches = [
    { row: 8, width: 42, filled: true },
    { row: 7, width: 60 },
    { row: 6, width: 60, filled: true },
    { row: 5, width: 71 },
    { row: 4, width: 68 },
    { row: 3, width: 80, filled: true },
    { row: 2, width: 83 },
    { row: 1, width: 95, dark: true },
    { row: 0, width: 100 },
]

const archPath = (row: number, width: number) =>
    `M${-1.2 * width} ${270 - cell * row}l${0.2 * width} -110c${0.2 * width} -110 ${0.6 * width} -160 ${width} -160c${0.4 * width} 0 ${0.8 * width} 50 ${width} 160l${0.2 * width} 110`

const bottomCurve = 'L122 155C104 75 50 31 0 31S-104 75 -122 155'
const form = `M-160 116V-316A194 194 0 0 1 160 -316V116${bottomCurve}Z`
const nail = `M0 -400${bottomCurve}Z`
const innerNail = 'M0 -400L84 75.5C60 46 30 31 0 31S-60 46 -84 75.5Z'
const sideStrips = 'M-32 -219L-43.5 -202L-78.7 -42L-56.5 -80ZM32 -219L43.5 -202L78.7 -42L56.5 -80Z'
const baseArc = 'M-160 78A296 296 0 0 1 160 78'
const base = `${baseArc}V116${bottomCurve}L-160 116Z`
const baseCorners = 'M-150 126Q-132 88 -103 68L-122 155ZM150 126Q132 88 103 68L122 155Z'
const guides =
    'M-160 -240L0 -400L160 -240M-160 -40L0 -200L160 -40M-122 155L0 -400L122 155M-84 75.5L0 -400L84 75.5'

const sizes = [
    { size: 'L', bracket: 'M168 -398H197V-130H168M197 -255H224', y: -255 },
    { size: 'M', bracket: 'M168 -117H197V-11H168M197 -68H218', y: -74 },
    { size: 'S', bracket: 'M168 1H218', y: 11 },
]

export default function LengthDiagram(props: ComponentProps<'svg'>) {
    return (
        <svg
            aria-hidden="true"
            viewBox="-164 -404 458 563"
            fill="none"
            strokeLinejoin="round"
            strokeLinecap="round"
            {...props}
        >
            <clipPath id="length-form">
                <path d={form} />
            </clipPath>
            <clipPath id="length-inner-nail">
                <path d={innerNail} />
            </clipPath>

            <path d={form} className="fill-white/60" />
            <path
                clipPath="url(#length-form)"
                d={[...gridRows, ...gridColumns].join('')}
                className="stroke-grey"
            />
            <path d={nail} className="fill-[#f2efea]" />
            <path d={sideStrips} className="fill-blue" />
            <g clipPath="url(#length-inner-nail)" strokeWidth="1.5">
                {arches.map(({ row, width, filled, dark }) => (
                    <path
                        key={row}
                        d={archPath(row, width)}
                        className={`${filled ? 'fill-blue' : 'fill-[#f2efea]'} ${dark ? 'stroke-brown' : 'stroke-blue'}`}
                    />
                ))}
            </g>
            <path d={base} className="fill-blue" />
            <path d={baseCorners} className="fill-[#f2efea]" />
            <path d={`${form}${guides}${baseArc}`} strokeWidth="2" className="stroke-brown" />

            <g textAnchor="middle" dominantBaseline="central" className="fill-brown font-semibold">
                {numbers.map((number) => (
                    <text key={number} y={-cell * (number - 0.5)} fontSize="21">
                        {number}
                    </text>
                ))}
                {sizes.map(({ size, y }) => (
                    <text key={size} x="262" y={y} fontSize="58">
                        {size}
                    </text>
                ))}
            </g>
            <path
                d={sizes.map(({ bracket }) => bracket).join('')}
                strokeWidth="7"
                className="stroke-blue"
            />
        </svg>
    )
}
