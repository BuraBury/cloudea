// The studio's price list. Amounts are in PLN; names live in the translations.
export const serviceCategories = [
  {
    id: 'gel',
    items: [
      { id: 'refill', sizes: { S: 130, M: 140, L: 160 } },
      { id: 'extension', sizes: { S: 150, M: 170, L: 190 } },
      { id: 'strengthening', price: 130 },
      { id: 'reconstruction', price: 180 },
    ],
    notes: ['renewal', 'technique'],
  },
  {
    id: 'decorations',
    items: [
      { id: 'french', price: 0 },
      { id: 'powder', price: 10 },
      { id: 'princess', price: 20 },
      { id: 'aura', price: 20 },
      { id: 'other', price: 5, perNailFrom: true },
    ],
    notes: [],
  },
  {
    id: 'manicure',
    items: [
      { id: 'manicure', price: 40 },
      { id: 'removal', price: 50 },
    ],
    notes: [],
  },
  {
    id: 'pedicure',
    items: [
      { id: 'soles', price: 120 },
      { id: 'hybrid', price: 130 },
      { id: 'solesHybrid', price: 170 },
    ],
    notes: [],
  },
] as const
