export function showAndFocus(element?: HTMLElement | null, block: ScrollLogicalPosition = 'start') {
    element?.scrollIntoView({ block })
    element?.focus({ preventScroll: true })
}

export function openModal(dialog: HTMLDialogElement) {
    dialog.showModal()
    // Otherwise the close button opens with a visible focus ring.
    dialog.focus()
}
