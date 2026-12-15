import { useTranslation } from 'react-i18next'

const weeks = [
    { week: 1, highlight: '' },
    { week: 2, highlight: '' },
    { week: 3, highlight: 'bg-blue/30' },
    { week: 4, highlight: 'bg-blue/50' },
]
const growthPerWeek = 9

const finger = 'M14 190V92C14 60 30 44 50 44S86 60 86 92V190'
const naturalNail = 'M26 128V84C26 56 38 40 50 40S74 56 74 84V128Q50 150 26 128Z'
const styledNail = 'M26 128V66C26 34 40 8 50 8S74 34 74 66V128Q50 150 26 128Z'

function Nail({ week }: { week: number }) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 -32 100 222"
            strokeWidth="1.5"
            className="w-full max-w-28 stroke-brown"
        >
            <path d={finger} className="fill-beige" />
            <path d={naturalNail} className="fill-[#f2efea]" />
            <path
                d={styledNail}
                transform={`translate(0 ${-growthPerWeek * (week - 1)})`}
                className="fill-dark-brown"
            />
        </svg>
    )
}

export default function GrowthDiagram() {
    const { t } = useTranslation()

    return (
        <figure className="rise">
            <ol className="grid grid-cols-4 gap-2 lg:gap-4">
                {weeks.map(({ week, highlight }) => (
                    <li
                        key={week}
                        className={`grid justify-items-center gap-3 rounded-3xl px-1 py-5 text-2xl font-medium lg:px-3 ${highlight}`}
                    >
                        <Nail week={week} />
                        {week}
                    </li>
                ))}
            </ol>
            <figcaption className="spaced mt-5 text-center">{t('care.visit.weeks')}</figcaption>
        </figure>
    )
}
