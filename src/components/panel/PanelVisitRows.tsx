import type { PanelVisit } from '../../lib/panelRules.ts'
import ChosenServices from '../ChosenServices.tsx'
import DetailRow from '../DetailRow.tsx'
import Price from '../Price.tsx'
import VisitPhotos from './VisitPhotos.tsx'

const callable = (phone: string) => phone.replace('(0)', '').replace(/[^\d+]/g, '')

export default function PanelVisitRows({ visit }: { visit: PanelVisit }) {
    const { items, price, phone, email, message, photos, language } = visit

    return (
        <dl className="grid gap-4 leading-snug">
            {phone && (
                <DetailRow label="Telefon">
                    <a
                        href={`tel:${callable(phone)}`}
                        className="inline-flex min-h-11 items-center underline underline-offset-4"
                    >
                        {phone}
                    </a>
                </DetailRow>
            )}
            {email && <DetailRow label="E-mail">{email}</DetailRow>}
            <ChosenServices items={items} />
            <DetailRow label="Orientacyjna cena">
                <Price price={{ kind: 'single', amount: price }} />
            </DetailRow>
            {message && (
                <DetailRow label="Wiadomość">
                    <span className="wrap-anywhere whitespace-pre-line">{message}</span>
                </DetailRow>
            )}
            {photos.length > 0 && (
                <DetailRow label="Zdjęcia">
                    <VisitPhotos ids={photos} />
                </DetailRow>
            )}
            {language === 'de' && <DetailRow label="Język">niemiecki</DetailRow>}
        </dl>
    )
}
