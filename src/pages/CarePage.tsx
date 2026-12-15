import { useTranslation } from 'react-i18next'
import french from '../assets/gallery/french.webp'
import BackToTop from '../components/BackToTop.tsx'
import GrowthDiagram from '../components/GrowthDiagram.tsx'
import Header from '../components/Header.tsx'
import HeaderLookArea from '../components/HeaderLookArea.tsx'
import PearlBackground from '../components/PearlBackground.tsx'
import { Section, SectionHeading } from '../components/Section.tsx'
import Contact from '../sections/Contact.tsx'

const habits = [
    { id: 'oil', colors: 'bg-blue text-dark-brown', delay: '', pearl: false },
    {
        id: 'gloves',
        colors: 'bg-dark-brown text-beige',
        delay: '[animation-delay:0.05s]',
        pearl: false,
    },
    { id: 'water', colors: 'text-dark-brown', delay: '[animation-delay:0.1s]', pearl: true },
] as const
const donts = ['peel', 'glue', 'pry', 'cut'] as const
const symptoms = ['redness', 'itching', 'swelling', 'pain', 'pus', 'other'] as const

function Intro() {
    const { t } = useTranslation()

    return (
        <div className="shrink-0 overflow-x-clip px-gutter pt-44 pb-10 text-dark-brown md:pt-[clamp(7rem,30svh-5.5rem,14rem)]">
            <div className="page-width">
                <h1 className="text-[clamp(3.5rem,8.5vw,6.5rem)] leading-none font-medium md:ml-[50%]">
                    <span
                        lang="en"
                        className="entrance block [--from:-2rem] motion-safe:animate-[drift_0.8s_ease-out_backwards]"
                    >
                        {t('care.heading')}
                    </span>{' '}
                    <em className="entrance block font-script text-[0.75em] leading-tight font-normal not-italic [--from:2rem] motion-safe:animate-[drift_0.8s_ease-out_backwards]">
                        {t('care.headingAccent')}
                    </em>
                </h1>
            </div>
        </div>
    )
}

function Habits() {
    const { t } = useTranslation()

    return (
        <ul className="grid grid-cols-1 md:basis-[calc(100vw/3)] md:grid-cols-3 md:grid-rows-[1fr_auto]">
            {habits.map(({ id, colors, delay, pearl }) => (
                <li
                    key={id}
                    className={`entrance relative isolate [--from:0_100vh] motion-safe:animate-[slide-in_0.6s_var(--ease-settle)_backwards] grid aspect-13/6 grid-rows-[1fr_auto] p-gutter md:row-span-2 md:aspect-auto md:grid-rows-subgrid lg:p-8 ${colors} ${delay}`}
                >
                    {pearl && <PearlBackground fit="parent" />}
                    <h2 className="max-w-xs self-end text-2xl leading-tight font-medium text-balance lg:text-3xl">
                        {t(`care.habits.${id}.title`)}
                    </h2>
                    <p className="mt-3 max-w-xs leading-normal">{t(`care.habits.${id}.text`)}</p>
                </li>
            ))}
        </ul>
    )
}

function Visit() {
    const { t } = useTranslation()

    return (
        <Section id="kolejna-wizyta" className="px-gutter py-section">
            <div className="page-width">
                <div className="grid items-center gap-10 md:grid-cols-[3fr_2fr] md:gap-8 lg:gap-16">
                    <div>
                        <SectionHeading className="rise max-xs:text-4xl">
                            {t('care.visit.heading')}{' '}
                            <em className="block font-script text-[1.5em] leading-tight font-normal text-blue not-italic">
                                {t('care.visit.headingAccent')}
                            </em>
                        </SectionHeading>
                        <p className="rise mt-6 max-w-lg leading-relaxed">{t('care.visit.text')}</p>
                    </div>
                    <GrowthDiagram />
                </div>
                <ul className="mt-section grid gap-6 leading-relaxed md:grid-cols-3 md:gap-8">
                    <li className="rise border-l border-brown pl-5">
                        {t('services.note.renewal')}
                    </li>
                    <li className="rise border-l border-brown pl-5">
                        {t('care.visit.damage')}{' '}
                        <a href="#kontakt" className="text-link">
                            {t('care.visit.contact')}
                        </a>
                    </li>
                    <li className="rise border-l border-brown pl-5">{t('care.visit.break')}</li>
                </ul>
            </div>
        </Section>
    )
}

function Donts() {
    const { t } = useTranslation()

    return (
        <Section
            id="czego-unikac"
            className="relative grid bg-dark-brown text-beige md:min-h-[min(50vw,48rem)] md:grid-cols-2"
        >
            <HeaderLookArea look="dark" />
            <div className="relative aspect-3/2 md:aspect-auto">
                <img
                    src={french}
                    alt={t('gallery.photo.french')}
                    width={1280}
                    height={1280}
                    loading="lazy"
                    className="absolute inset-0 size-full object-cover"
                />
            </div>
            <div className="relative flex flex-col justify-between gap-10 px-gutter py-10 lg:p-16">
                <SectionHeading className="rise">
                    <span className="sr-only">{t('care.donts.heading')}</span>
                    <span
                        aria-hidden="true"
                        className="block font-script text-[clamp(8rem,18vw,16rem)] leading-none font-normal text-blue"
                    >
                        {t('care.donts.not')}
                    </span>
                </SectionHeading>
                <ul className="grid max-w-xl grid-cols-2 gap-x-5 gap-y-8 lg:gap-x-10">
                    {donts.map((dont) => (
                        <li key={dont} className="rise">
                            <h3 className="text-2xl leading-tight font-medium lg:text-3xl">
                                <span className="sr-only">{t('care.donts.not')}</span>{' '}
                                {t(`care.donts.${dont}.title`)}
                            </h3>
                            <p className="mt-3 leading-normal">{t(`care.donts.${dont}.text`)}</p>
                        </li>
                    ))}
                </ul>
            </div>
        </Section>
    )
}

function Warning() {
    const { t } = useTranslation()

    return (
        <Section id="kiedy-do-lekarza" className="px-gutter py-section">
            <div className="page-width grid gap-6 leading-relaxed md:grid-cols-2 md:gap-16">
                <SectionHeading className="rise">{t('care.warning.heading')}</SectionHeading>
                <div>
                    <p className="rise">{t('care.warning.text')}</p>
                    <ul className="mt-4 grid list-disc gap-2 pl-5">
                        {symptoms.map((symptom) => (
                            <li key={symptom} className="rise">
                                {t(`care.warning.symptom.${symptom}`)}
                            </li>
                        ))}
                    </ul>
                    <p className="rise mt-6 text-brown/80">{t('care.warning.disclaimer')}</p>
                </div>
            </div>
        </Section>
    )
}

export default function CarePage() {
    return (
        <>
            <Header />
            <main className="care-page relative">
                <div className="md:flex md:max-h-[max(100svh,41rem)] md:flex-col">
                    <Intro />
                    <Habits />
                </div>
                <Visit />
                <Donts />
                <Warning />
                <Contact />
                <BackToTop />
            </main>
        </>
    )
}
