import { useLocation, useRouter } from '@tanstack/react-router'

declare module '@tanstack/history' {
    interface HistoryState {
        confirmedChoice?: string
    }
}

// The history remembers the step after a reload, when the choice is gone, so the key has to match too.
export function useConfirmedChoice(key: string) {
    const { history } = useRouter()
    const { href, state } = useLocation()

    return {
        isConfirmed: state.confirmedChoice === key,
        confirm: () => history.push(href, { confirmedChoice: key }),
        // Going back would let the browser restore the old scroll position over ours.
        change: () => history.replace(href),
    }
}
