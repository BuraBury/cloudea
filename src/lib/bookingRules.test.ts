import { describe, expect, it } from 'vitest'
import {
    estimate,
    findProblem,
    parseSelection,
    presetSelection,
    withoutImpossible,
    type Selection,
} from './bookingRules.ts'

describe('estimate', () => {
    it.each<[string, Selection, number, number]>([
        ['a styling priced by length', { styling: 'refill', length: 'L' }, 160, 150],
        ['a styling with one price', { styling: 'strengthening' }, 130, 150],
        ['a pedicure', { pedicure: 'soles' }, 120, 150],
        ['a removal', { removal: true }, 50, 30],
        ['a repair of several nails', { repair: 3 }, 60, 30],
        ['a removal with a repair', { removal: true, repair: 1 }, 70, 60],
        ['a styling with a repair', { styling: 'reconstruction', repair: 2 }, 220, 150],
        ['a pedicure with a removal', { pedicure: 'soles', removal: true }, 170, 150],
        ['a pedicure with an included effect', { pedicure: 'hybrid', french: true }, 130, 150],
        [
            'a styling with a pedicure, effects and decorations',
            {
                styling: 'extension',
                length: 'M',
                pedicure: 'solesHybrid',
                french: true,
                princess: true,
                aura: true,
                simple: 3,
                intermediate: 2,
                advanced: 20,
            },
            170 + 170 + 0 + 20 + 20 + 7.5 + 10 + 200,
            300,
        ],
    ])('adds up %s', (_, selection, price, minutes) => {
        expect(estimate(selection)).toEqual({ price, minutes })
    })
})

describe('findProblem', () => {
    it.each<[string, Selection, string]>([
        ['an empty selection', {}, 'nothingChosen'],
        ['an effect alone', { aura: true }, 'extrasNeedBase'],
        ['a decoration with only a removal', { simple: 1, removal: true }, 'extrasNeedBase'],
        [
            'a removal with a new styling',
            { styling: 'strengthening', removal: true },
            'removalWithStyling',
        ],
        ['a missing length', { styling: 'refill', pedicure: 'soles' }, 'lengthMissing'],
    ])('stops %s', (_, selection, problem) => {
        expect(findProblem(selection)).toBe(problem)
        expect(estimate(selection)).toBeUndefined()
    })
})

describe('parseSelection', () => {
    it('accepts what the form can produce', () => {
        const selection = { styling: 'refill', length: 'S', princess: true, simple: 20, repair: 1 }
        expect(parseSelection(selection)).toEqual(selection)
    })

    it('accepts a selection after its impossible parts are taken away', () => {
        const selection = withoutImpossible({ length: 'L', removal: true, aura: true, simple: 3 })
        expect(parseSelection(selection)).toEqual({ removal: true })
    })

    it.each<[string, unknown]>([
        ['nothing', undefined],
        ['null', null],
        ['a text', 'refill'],
        ['a list', []],
        ['an unknown service', { styling: 'refill', hologram: true }],
        ['an unknown styling', { styling: 'acrylic' }],
        ['a pedicure as a styling', { styling: 'soles' }],
        ['a styling as an extra', { refill: true }],
        ['two stylings', { styling: ['refill', 'extension'] }],
        ['an unknown length', { styling: 'refill', length: 'XL' }],
        ['a length for a styling without one', { styling: 'strengthening', length: 'S' }],
        ['a length without a styling', { length: 'S' }],
        ['a count of 0', { repair: 0 }],
        ['a negative count', { repair: -1 }],
        ['a count above 20', { repair: 21 }],
        ['a fractional count', { repair: 1.5 }],
        ['a count that is not a number', { repair: NaN }],
        ['a count written as text', { repair: '2' }],
        ['a repeated count', { repair: [1, 2] }],
        ['an effect with a count', { styling: 'strengthening', aura: 2 }],
        ['a name every object has', { constructor: true }],
        ['a prototype', JSON.parse('{"__proto__": {"removal": true}}')],
    ])('refuses %s', (_, input) => {
        expect(parseSelection(input)).toBeUndefined()
    })
})

describe('presetSelection', () => {
    it('leaves a missing length for the client to choose', () => {
        expect(presetSelection({ styling: 'refill' })).toEqual({ styling: 'refill' })
    })

    it.each([
        [{ aura: true }],
        [{ styling: 'strengthening', removal: true }],
        [{ styling: 'strengthening', aura: 'yes' }],
    ])('starts empty for %j', (input) => {
        expect(presetSelection(input)).toEqual({})
    })
})
