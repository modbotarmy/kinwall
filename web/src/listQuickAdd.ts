/** Separate pasted list entries, ignoring blank lines and normalizing Windows newlines. */
export function quickAddLines(value: string): string[] {
  return value.split(/\r\n?|\n/).map(line => line.trim()).filter(Boolean)
}

/** Classify Enter signals from physical/soft keyboards and beforeinput. Composition is deferred
 * until compositionend so IMEs can commit their text before a quick add is submitted. */
export function quickAddEnterAction(event: { key?: string; code?: string; keyCode?: number; inputType?: string; isComposing?: boolean }): 'submit' | 'defer' | 'ignore' {
  if (event.inputType !== undefined) {
    if (event.inputType !== 'insertLineBreak' && event.inputType !== 'insertParagraph') return 'ignore'
    return event.isComposing ? 'defer' : 'submit'
  }
  if (event.key !== 'Enter' && event.code !== 'Enter') return 'ignore'
  return event.isComposing || event.keyCode === 229 ? 'defer' : 'submit'
}

/** Names of queued creates the server refused for the list currently on screen. */
export function failedQuickAddTitles(dropped: readonly { op: { method: string; path: string; body?: unknown } }[], listId: string): string[] {
  return dropped.flatMap(({ op }) => {
    if (op.method !== 'POST' || op.path !== ['api', 'lists', listId, 'items'].join('/') || !op.body || typeof op.body !== 'object') return []
    const title = (op.body as { title?: unknown }).title
    return typeof title === 'string' ? [title] : []
  })
}

export function restoreFailedQuickAddText(current: string, failed: string[]): string {
  return [...failed, current].filter(Boolean).join('\n')
}
