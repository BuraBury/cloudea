export type LengthAmounts = Record<'S' | 'M' | 'L', number>

export type ServicePrice =
  | { kind: 'single'; amount: number }
  | { kind: 'perNailFrom'; amount: number }
  | { kind: 'perLength'; amounts: LengthAmounts }
  | { kind: 'included' }

type ServiceCategory = {
  id: string
  items: readonly { id: string; price: ServicePrice }[]
  notes: readonly string[]
}

export const serviceCategories = [
  {
    id: 'gel',
    items: [
      {
        id: 'refill',
        price: { kind: 'perLength', amounts: { S: 130, M: 140, L: 160 } },
      },
      {
        id: 'extension',
        price: { kind: 'perLength', amounts: { S: 150, M: 170, L: 190 } },
      },
      { id: 'strengthening', price: { kind: 'single', amount: 130 } },
      { id: 'reconstruction', price: { kind: 'single', amount: 180 } },
    ],
    notes: ['renewal', 'technique'],
  },
  {
    id: 'decorations',
    items: [
      { id: 'french', price: { kind: 'included' } },
      { id: 'powder', price: { kind: 'single', amount: 10 } },
      { id: 'princess', price: { kind: 'single', amount: 20 } },
      { id: 'aura', price: { kind: 'single', amount: 20 } },
      { id: 'other', price: { kind: 'perNailFrom', amount: 5 } },
    ],
    notes: [],
  },
  {
    id: 'manicure',
    items: [
      { id: 'manicure', price: { kind: 'single', amount: 40 } },
      { id: 'removal', price: { kind: 'single', amount: 50 } },
    ],
    notes: [],
  },
  {
    id: 'pedicure',
    items: [
      { id: 'soles', price: { kind: 'single', amount: 120 } },
      { id: 'hybrid', price: { kind: 'single', amount: 130 } },
      { id: 'solesHybrid', price: { kind: 'single', amount: 170 } },
    ],
    notes: [],
  },
] as const satisfies readonly ServiceCategory[]
