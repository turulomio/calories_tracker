import { expect, test } from 'vitest'
import { listobjects_sum } from '../../src/functions.js'

test('adds 1 + 2 to equal 3', () => {
  expect(1+2).toBe(3)
})

test('listobjects_sum sums numbers and numeric strings without concatenating', () => {
  expect(listobjects_sum([], 'amount')).toBe(0)
  expect(listobjects_sum([{ amount: 10 }, { amount: 25.5 }], 'amount')).toBe(35.5)
  expect(listobjects_sum([
    { amount: '500.000' },
    { amount: '5.000' },
    { amount: '0.000' },
    { amount: '0.000' },
  ], 'amount')).toBe(505)
  expect(listobjects_sum([{ amount: null }, { amount: '' }, { amount: '12.5' }], 'amount')).toBe(12.5)
})

