import { test } from 'node:test'
import assert from 'node:assert/strict'
import { failedQuickAddTitles, quickAddEnterAction, quickAddLines, restoreFailedQuickAddText } from '../src/listQuickAdd.ts'

test('quick-add submits a normal Enter and a non-composing IME line break', () => {
  assert.equal(quickAddEnterAction({ key: 'Enter', keyCode: 13 }), 'submit')
  assert.equal(quickAddEnterAction({ inputType: 'insertLineBreak' }), 'submit')
  assert.equal(quickAddEnterAction({ inputType: 'insertParagraph' }), 'submit')
})

test('quick-add defers composing Enter until composition ends and ignores ordinary input', () => {
  assert.equal(quickAddEnterAction({ key: 'Enter', keyCode: 229, isComposing: true }), 'defer')
  assert.equal(quickAddEnterAction({ key: 'Unidentified', code: 'Enter', keyCode: 229, isComposing: true }), 'defer')
  assert.equal(quickAddEnterAction({ key: 'Enter', isComposing: true }), 'defer')
  assert.equal(quickAddEnterAction({ inputType: 'insertLineBreak', isComposing: true }), 'defer')
  assert.equal(quickAddEnterAction({ inputType: 'insertText', isComposing: false }), 'ignore')
  assert.equal(quickAddEnterAction({ key: 'a', isComposing: false }), 'ignore')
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
