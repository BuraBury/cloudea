import { useNow } from '../../hooks/useNow.ts'
import type { AnswerResult, PanelVisit, RequestAnswer } from '../../lib/panelRules.ts'
import PanelRequest from './PanelRequest.tsx'

const byDeadline = (one: PanelVisit, other: PanelVisit) =>
    Date.parse(one.expiresAt!) - Date.parse(other.expiresAt!)

type Props = {
    requests: PanelVisit[]
    onAnswered: (answer: RequestAnswer, problem: AnswerResult['problem']) => void
}

export default function PanelRequests({ requests, onAnswered }: Props) {
    const now = useNow()

    if (requests.length === 0) return <p className="mt-3">Nie ma nowych próśb.</p>
    return requests
        .toSorted(byDeadline)
        .map((request) => (
            <PanelRequest key={request.id} request={request} now={now} onAnswered={onAnswered} />
        ))
}
