const base =
    'group inline-flex cursor-pointer items-center justify-center gap-3 transition-colors duration-300 disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50'
const boxed = `${base} min-h-12 rounded-xs border px-5 py-2`

export const buttonLooks = {
    primary: `${boxed} border-brown bg-brown text-beige outline-brown hover:bg-beige hover:text-brown`,
    secondary: `${boxed} border-current hover:bg-current/8`,
    text: `${base} min-h-11 underline underline-offset-4 hover:decoration-2`,
}

export type ButtonVariant = keyof typeof buttonLooks
