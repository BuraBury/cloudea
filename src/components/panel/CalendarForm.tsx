import { useId, type ReactNode, type RefObject } from 'react'
import PanelForm, { type PanelFormProps } from './PanelForm.tsx'

type Props = Omit<PanelFormProps, 'title'> & {
    title?: RefObject<HTMLHeadingElement | null>
    heading: string
    refusal?: ReactNode
}

export default function CalendarForm({ title, heading, refusal, children, ...form }: Props) {
    const headingId = useId()

    return (
        <PanelForm {...form} aria-labelledby={headingId} className="grid gap-5 pt-2 pb-6">
            <h2
                ref={title}
                id={headingId}
                tabIndex={-1}
                className="scroll-mt-32 text-xl font-medium outline-hidden"
            >
                {heading}
            </h2>
            {children}
            <div aria-live="polite" className="leading-snug text-red empty:-mt-5">
                {refusal}
            </div>
        </PanelForm>
    )
}
