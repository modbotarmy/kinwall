import { test } from 'node:test'
import assert from 'node:assert/strict'
import { failedQuickAddTitles, quickAddLines, restoreFailedQuickAddText } from '../src/listQuickAdd.ts'

test('quickAddLines splits pasted entries, trims whitespace and skips blank lines', () => {
  assert.deepEqual(quickAddLines('  Milk\r\n\n Eggs \nBread  '), ['Milk', 'Eggs', 'Bread'])
  assert.deepEqual(quickAddLines('  \n\r\n  '), [])
})

test('failed quick adds restore their titles while keeping text typed afterward', () => {
  const dropped = [
    { op: { method: 'POST', path: 'api/lists/groceries/items', body: { title: 'Milk' } } },
    { op: { method: 'POST', path: 'api/lists/other/items', body: { title: 'Bread' } } },
    { op: { method: 'PATCH', path: 'api/lists/groceries/items/old', body: { title: 'Cheese' } } },
  ]
  const failed = failedQuickAddTitles(dropped, 'groceries')
  assert.deepEqual(failed, ['Milk'])
  assert.equal(restoreFailedQuickAddText('Eggs', failed), 'Milk\nEggs')
})
