import type { ComponentProps, ReactNode } from 'react'

type Props = Omit<ComponentProps<'h1'>, 'title'> & { title: ReactNode; accent?: ReactNode }

export default function PageTitle({ title, accent, className = '', ...heading }: Props) {
    return (
        <h1 {...heading} className={`leading-none font-medium text-dark-brown ${className}`}>
            <span className="entrance block [--from:-2rem] motion-safe:animate-[drift_0.8s_ease-out_backwards]">
                {title}
            </span>
            {accent && (
                <>
                    {' '}
                    <em className="entrance block font-script text-[0.75em] leading-tight font-normal not-italic [--from:2rem] motion-safe:animate-[drift_0.8s_ease-out_backwards]">
                        {accent}
                    </em>
                </>
            )}
        </h1>
    )
}
