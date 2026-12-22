import { lengths, serviceCategories, type Length, type ServicePrice } from '../data/services.ts'

type Category = (typeof serviceCategories)[number]
type Service = Category['items'][number]
type IdIn<Id extends Category['id']> = Extract<Category, { id: Id }>['items'][number]['id']
type IdChosenBy<Choice extends Service['choice']> = Extract<Service, { choice: Choice }>['id']

export type Selection = {
    styling?: IdIn<'styling'>
    length?: Length
    pedicure?: IdIn<'pedicure'>
} & { [Id in IdChosenBy<'onOff'>]?: true } & { [Id in IdChosenBy<'count'>]?: number }

export type SelectionProblem =
    | 'nothingChosen'
    | 'extrasNeedBase'
    | 'removalWithStyling'
    | 'lengthMissing'

export type ChosenItem = { id: Service['id']; count: number; price: number; length?: Length }

export type Estimate = { price: number; minutes: number }

export const maxCount = 20

const services = serviceCategories.flatMap<Service>(({ items }) => items)

const extras = serviceCategories
    .filter(({ id }) => id === 'effects' || id === 'decorations')
    .flatMap<Service>(({ items }) => items)

export const needsLength = (styling: Selection['styling']) =>
    services.some(({ id, price }) => id === styling && price.kind === 'perLength')

export const canHaveExtras = ({ styling, pedicure }: Selection) => Boolean(styling || pedicure)

export const canHaveRemoval = ({ styling }: Selection) => !styling

const noExtras = Object.fromEntries(extras.map(({ id }) => [id, undefined]))

export const withoutImpossible = (selection: Selection): Selection => ({
    ...selection,
    ...(!needsLength(selection.styling) && { length: undefined }),
    ...(!canHaveExtras(selection) && noExtras),
    ...(!canHaveRemoval(selection) && { removal: undefined }),
})

const isOneOf = (options: readonly string[], value: unknown) =>
    typeof value === 'string' && options.includes(value)

const isCount = (value: unknown) =>
    typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= maxCount

const idsIn = (categoryId: Category['id']) =>
    serviceCategories
        .filter(({ id }) => id === categoryId)
        .flatMap(({ items }) => items.map(({ id }) => id))

function isValidEntry([key, value]: [string, unknown]) {
    if (value === undefined) return true
    if (key === 'styling' || key === 'pedicure') return isOneOf(idsIn(key), value)
    if (key === 'length') return isOneOf(lengths, value)
    const choice = services.find(({ id }) => id === key)?.choice
    return (choice === 'onOff' && value === true) || (choice === 'count' && isCount(value))
}

export function parseSelection(input: unknown): Selection | undefined {
    if (typeof input !== 'object' || input === null || Array.isArray(input)) return
    if (!Object.entries(input).every(isValidEntry)) return
    const selection: Selection = { ...input }
    if (selection.length && !needsLength(selection.styling)) return
    return selection
}

const countOf = (service: Service, selection: Selection) =>
    service.choice === 'oneInCategory'
        ? Number(selection.styling === service.id || selection.pedicure === service.id)
        : Number(selection[service.id] ?? 0)

export function findProblem(selection: Selection): SelectionProblem | undefined {
    const isChosen = (service: Service) => countOf(service, selection) > 0

    if (!canHaveExtras(selection) && extras.some(isChosen)) return 'extrasNeedBase'
    if (!services.some(isChosen)) return 'nothingChosen'
    if (selection.removal && !canHaveRemoval(selection)) return 'removalWithStyling'
    if (needsLength(selection.styling) && !selection.length) return 'lengthMissing'
}

function amountOf(price: ServicePrice, length?: Length) {
    switch (price.kind) {
        case 'included':
            return 0
        case 'perLength':
            return price.amounts[length!]
        default:
            return price.amount
    }
}

export const chosenItems = (selection: Selection): ChosenItem[] =>
    services
        .filter((service) => countOf(service, selection) > 0)
        .map((service) => ({
            id: service.id,
            count: countOf(service, selection),
            price: amountOf(service.price, selection.length),
            ...(service.price.kind === 'perLength' && { length: selection.length }),
        }))

const sum = (numbers: number[]) => numbers.reduce((total, number) => total + number, 0)

export function estimate(selection: Selection): Estimate | undefined {
    if (findProblem(selection)) return
    const chosen = services.filter((service) => countOf(service, selection) > 0)
    const base = chosen.filter(({ choice }) => choice === 'oneInCategory')
    const timed = base.length > 0 ? base : chosen

    return {
        price: sum(chosenItems(selection).map(({ price, count }) => price * count)),
        minutes: sum(timed.map(({ minutes }) => minutes)),
    }
}

export function selectionWith(category: Category, { id, choice }: Service): Selection {
    if (choice === 'oneInCategory') return { [category.id]: id }
    const chosen = { [id]: choice === 'count' ? 1 : true }
    return extras.some((extra) => extra.id === id)
        ? { styling: 'strengthening', ...chosen }
        : chosen
}

export function presetSelection(input: unknown): Selection {
    const selection = parseSelection(input)
    if (!selection) return {}
    const problem = findProblem(selection)
    return !problem || problem === 'lengthMissing' ? selection : {}
}
