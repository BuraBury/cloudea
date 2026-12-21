export const lengths = ['S', 'M', 'L'] as const

export type Length = (typeof lengths)[number]

export type LengthAmounts = Record<Length, number>

export type ServicePrice =
    | { kind: 'single'; amount: number }
    | { kind: 'perNail'; amount: number }
    | { kind: 'perLength'; amounts: LengthAmounts }
    | { kind: 'included' }

type ChoiceRule = 'oneInCategory' | 'onOff' | 'count'

type Service = { id: string; price: ServicePrice; minutes: number; choice: ChoiceRule }

type ServiceCategory = {
    id: string
    items: readonly Service[]
    notes: readonly string[]
}

export const serviceCategories = [
    {
        id: 'styling',
        items: [
            {
                id: 'refill',
                price: { kind: 'perLength', amounts: { S: 130, M: 140, L: 160 } },
                minutes: 150,
                choice: 'oneInCategory',
            },
            {
                id: 'extension',
                price: { kind: 'perLength', amounts: { S: 150, M: 170, L: 190 } },
                minutes: 150,
                choice: 'oneInCategory',
            },
            {
                id: 'strengthening',
                price: { kind: 'single', amount: 130 },
                minutes: 150,
                choice: 'oneInCategory',
            },
            {
                id: 'reconstruction',
                price: { kind: 'single', amount: 180 },
                minutes: 150,
                choice: 'oneInCategory',
            },
        ],
        notes: ['renewal', 'technique'],
    },
    {
        id: 'effects',
        items: [
            { id: 'french', price: { kind: 'included' }, minutes: 0, choice: 'onOff' },
            { id: 'princess', price: { kind: 'single', amount: 20 }, minutes: 0, choice: 'onOff' },
            { id: 'aura', price: { kind: 'single', amount: 20 }, minutes: 0, choice: 'onOff' },
        ],
        notes: [],
    },
    {
        id: 'decorations',
        items: [
            { id: 'simple', price: { kind: 'perNail', amount: 2.5 }, minutes: 0, choice: 'count' },
            {
                id: 'intermediate',
                price: { kind: 'perNail', amount: 5 },
                minutes: 0,
                choice: 'count',
            },
            { id: 'advanced', price: { kind: 'perNail', amount: 10 }, minutes: 0, choice: 'count' },
        ],
        notes: [],
    },
    {
        id: 'services',
        items: [
            { id: 'repair', price: { kind: 'single', amount: 20 }, minutes: 30, choice: 'count' },
            { id: 'removal', price: { kind: 'single', amount: 50 }, minutes: 30, choice: 'onOff' },
        ],
        notes: [],
    },
    {
        id: 'pedicure',
        items: [
            {
                id: 'soles',
                price: { kind: 'single', amount: 120 },
                minutes: 150,
                choice: 'oneInCategory',
            },
            {
                id: 'hybrid',
                price: { kind: 'single', amount: 130 },
                minutes: 150,
                choice: 'oneInCategory',
            },
            {
                id: 'solesHybrid',
                price: { kind: 'single', amount: 170 },
                minutes: 150,
                choice: 'oneInCategory',
            },
        ],
        notes: [],
    },
] as const satisfies readonly ServiceCategory[]
