/** Separate pasted list entries, ignoring blank lines and normalizing Windows newlines. */
export function quickAddLines(value: string): string[] {
  return value.split(/\r\n?|\n/).map(line => line.trim()).filter(Boolean)
}

/** A form submission is safe once the input method editor has finished composing text. */
export function quickAddSubmitAction(isComposing: boolean): 'submit' | 'defer' {
  return isComposing ? 'defer' : 'submit'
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
