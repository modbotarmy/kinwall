import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { failedQuickAddTitles, quickAddLines, quickAddSubmitAction, restoreFailedQuickAddText } from '../src/listQuickAdd.ts'

test('quick-add form submits the first Enter instead of retaining a textarea line break', () => {
  const source = readFileSync(new URL('../src/Lists.tsx', import.meta.url), 'utf8')
  const start = source.indexOf('function ItemAddField')
  const end = source.indexOf('\nfunction ListDetailPane', start)
  const field = source.slice(start, end)
  // A single-line input inside a form means a soft-keyboard Enter submits; it cannot insert the
  // unsent newline that made the first Enter appear to do nothing in the Android textarea.
  assert.match(field, /<form className="item-add" onSubmit=\{onSubmit\}>/)
  assert.match(field, /<input[^>]*type="text"[^>]*enterKeyHint="done"/)
  assert.doesNotMatch(field, /<textarea/)
  assert.equal(quickAddSubmitAction(false), 'submit')
})

test('quick-add form defers submission while an IME is composing', () => {
  assert.equal(quickAddSubmitAction(true), 'defer')
})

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
