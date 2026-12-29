import { useCallback, useEffect, useRef } from 'react'

type UseCommentEditorOptions = {
  value: string
  onModEnter?: React.KeyboardEventHandler<HTMLTextAreaElement>
  onEscape?: () => void
}

type SetRangeTextOptions = {
  start?: number
  end?: number
  selectionMode?: SelectionMode
}

type Snapshot = {
  value: string
  selectionStart: number
  selectionEnd: number
}

const MAX_UNDO_STACK_SIZE = 100

const MARKER_MAP = {
  b: '**',
  i: '_',
  s: '~~',
}

function isSpace(char: string) {
  return /\s/.test(char)
}

function getWordBounds(value: string, position: number) {
  let start = position
  let end = position
  while (start > 0 && !isSpace(value[start - 1] ?? ' ')) start -= 1
  while (end < value.length && !isSpace(value[end] ?? ' ')) end += 1
  return { start, end }
}

function setRangeText(textarea: HTMLTextAreaElement, replacement: string, options: SetRangeTextOptions = {}) {
  const { start = textarea.selectionStart, end = textarea.selectionEnd, selectionMode = 'preserve' } = options

  textarea.setRangeText(replacement, start, end, selectionMode)
  // Native setRangeText does not notify the controlled input or its undo history.
  textarea.dispatchEvent(new InputEvent('input', { bubbles: true }))
}

function toggleDecoration(textarea: HTMLTextAreaElement, marker: string) {
  const { value, selectionStart, selectionEnd } = textarea
  const collapsed = selectionStart === selectionEnd
  const { start, end } = collapsed ? getWordBounds(value, selectionStart) : { start: selectionStart, end: selectionEnd }
  const width = marker.length

  if (start === end) {
    // In whitespace, insert a pair and leave the caret between the markers.
    setRangeText(textarea, marker + marker, { selectionMode: 'end' })
    textarea.setSelectionRange(start + width, start + width)
    textarea.focus()
    return
  }

  const selected = value.slice(start, end)
  const includesMarkers = selected.length >= 2 * width && selected.startsWith(marker) && selected.endsWith(marker)
  const betweenMarkers = start >= width && value.slice(start - width, start) === marker && value.startsWith(marker, end)
  let nextStart: number
  let nextEnd: number

  if (includesMarkers) {
    // A selected "**word**" becomes a selected "word". A caret stays in the same word.
    setRangeText(textarea, selected.slice(width, -width), { start, end })
    nextStart = collapsed ? selectionStart - width : start
    nextEnd = collapsed ? nextStart : end - 2 * width
  } else if (betweenMarkers) {
    setRangeText(textarea, selected, { start: start - width, end: end + width })
    nextStart = selectionStart - width
    nextEnd = selectionEnd - width
  } else {
    setRangeText(textarea, marker + selected + marker, { start, end })
    nextStart = selectionStart + width
    nextEnd = selectionEnd + width
  }

  const limit = textarea.value.length
  textarea.setSelectionRange(Math.max(0, Math.min(nextStart, limit)), Math.max(0, Math.min(nextEnd, limit)))
  textarea.focus()
}

function handleListContinuation(event: React.KeyboardEvent<HTMLTextAreaElement>) {
  const textarea = event.currentTarget
  const { selectionStart, selectionEnd, value } = textarea
  const lineStart = value.slice(0, selectionStart).lastIndexOf('\n') + 1
  const line = value.slice(lineStart, selectionStart)
  const bullet = /^(\s*)([-*+])\s(\[[x\s]\]\s)?/.exec(line)
  const ordered = /^(\s*)(\d+)\.\s/.exec(line)
  if (!bullet && !ordered) return

  event.preventDefault()

  // Enter exits an empty item only at the end of a line with no selection.
  const atLineEnd = selectionStart === value.length || value[selectionStart] === '\n'
  const empty = bullet ? line === bullet[0] : /^\s*\d+\.\s+$/.test(line)
  if (atLineEnd && selectionStart === selectionEnd && empty) {
    setRangeText(textarea, '', { start: lineStart, end: selectionStart, selectionMode: 'start' })
    return
  }

  if (bullet) {
    const [, indent, symbol, checkbox] = bullet
    const prefix = checkbox ? `${symbol} [ ] ` : `${symbol} `
    setRangeText(textarea, `\n${indent}${prefix}`, { selectionMode: 'end' })
  } else if (ordered?.[2]) {
    const next = Number.parseInt(ordered[2], 10) + 1
    setRangeText(textarea, `\n${ordered[1]}${next}. `, { selectionMode: 'end' })
  }
}

function indentSelection(textarea: HTMLTextAreaElement, outdent: boolean) {
  const indent = '  '
  const { selectionStart, selectionEnd, value } = textarea
  const lineStart = value.slice(0, selectionStart).lastIndexOf('\n') + 1
  // A selection ending at the next line's start excludes that line.
  const lastCharacter = Math.max(selectionStart, selectionEnd - 1)
  const lastLineStart = value.slice(0, lastCharacter).lastIndexOf('\n') + 1

  if (lineStart !== lastLineStart) {
    const newline = value.indexOf('\n', lastCharacter)
    const end = newline === -1 ? value.length : newline
    const lines = value.slice(lineStart, end).split('\n')
    const replacement = lines
      .map((line) => {
        if (!outdent) return indent + line
        if (line.startsWith(indent)) return line.slice(indent.length)
        if (line.startsWith('\t')) return line.slice(1)
        return line
      })
      .join('\n')
    setRangeText(textarea, replacement, { start: lineStart, end })
    return
  }

  if (!outdent) {
    setRangeText(textarea, indent, { selectionMode: 'end' })
    return
  }

  const spaceIndented = value.startsWith(indent, lineStart)
  if (!spaceIndented && value[lineStart] !== '\t') return
  const width = spaceIndented ? indent.length : 1
  setRangeText(textarea, '', { start: lineStart, end: lineStart + width })
}

function createSnapshot(textarea: HTMLTextAreaElement): Snapshot {
  return {
    value: textarea.value,
    selectionStart: textarea.selectionStart,
    selectionEnd: textarea.selectionEnd,
  }
}

function snapshotsEqual(a?: Snapshot, b?: Snapshot) {
  if (!a || !b) return false

  return a.value === b.value && a.selectionStart === b.selectionStart && a.selectionEnd === b.selectionEnd
}

export function useCommentEditor(options: UseCommentEditorOptions) {
  const { onModEnter, onEscape, value: controlledValue } = options
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const undoStackRef = useRef<Snapshot[]>([])
  const redoStackRef = useRef<Snapshot[]>([])
  const isComposingRef = useRef(false)
  const isApplyingHistoryRef = useRef(false)

  const pushUndo = useCallback((snapshot: Snapshot) => {
    const stack = undoStackRef.current
    const last = stack.at(-1)
    if (snapshotsEqual(last, snapshot)) return

    stack.push(snapshot)
    if (stack.length > MAX_UNDO_STACK_SIZE) stack.shift()
  }, [])

  function applySnapshot(textarea: HTMLTextAreaElement, snapshot: Snapshot) {
    isApplyingHistoryRef.current = true
    setRangeText(textarea, snapshot.value, { start: 0, end: textarea.value.length })
    textarea.setSelectionRange(snapshot.selectionStart, snapshot.selectionEnd)
    isApplyingHistoryRef.current = false
    textarea.focus()
  }

  const undo = useCallback(() => {
    const textarea = textareaRef.current
    const stack = undoStackRef.current

    if (!textarea || stack.length <= 1) return

    const current = stack.pop()
    if (!current) return

    redoStackRef.current.push(current)

    const target = stack.at(-1)
    if (target) applySnapshot(textarea, target)
  }, [])

  const redo = useCallback(() => {
    const textarea = textareaRef.current
    const next = redoStackRef.current.pop()

    if (!textarea || !next) return

    pushUndo(next)
    applySnapshot(textarea, next)
  }, [pushUndo])

  const handleInput = useCallback(
    (event: React.InputEvent<HTMLTextAreaElement>) => {
      const textarea = event.currentTarget
      if (isApplyingHistoryRef.current || isComposingRef.current) return

      pushUndo(createSnapshot(textarea))
      redoStackRef.current = []
    },
    [pushUndo],
  )

  const handleCompositionStart = useCallback(
    (event: React.CompositionEvent<HTMLTextAreaElement>) => {
      isComposingRef.current = true
      pushUndo(createSnapshot(event.currentTarget))
    },
    [pushUndo],
  )

  const handleCompositionEnd = useCallback(
    (event: React.CompositionEvent<HTMLTextAreaElement>) => {
      isComposingRef.current = false
      pushUndo(createSnapshot(event.currentTarget))
      redoStackRef.current = []
    },
    [pushUndo],
  )

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.nativeEvent.isComposing) return

      const modified = event.metaKey || event.ctrlKey
      if (event.key === 'Escape') {
        event.preventDefault()
        onEscape?.()
        return
      }

      if (event.key === 'Enter') {
        if (modified) {
          event.preventDefault()
          onModEnter?.(event)
        } else if (!event.shiftKey) {
          handleListContinuation(event)
        }
        return
      }

      // Keep Tab available for normal focus navigation.
      if (!modified) return
      const key = event.key.toLowerCase()
      const textarea = event.currentTarget

      switch (key) {
        case 'z': {
          event.preventDefault()
          if (event.shiftKey) redo()
          else undo()
          break
        }
        case 'y': {
          event.preventDefault()
          redo()
          break
        }
        case 'b':
        case 'i':
        case 's': {
          event.preventDefault()
          toggleDecoration(textarea, MARKER_MAP[key])
          break
        }
        case '[':
        case ']': {
          const outdent = key === '['
          if (outdent && !textarea.value) return

          event.preventDefault()
          pushUndo(createSnapshot(textarea))
          indentSelection(textarea, outdent)
          break
        }
        default: {
          break
        }
      }
    },
    [onEscape, onModEnter, pushUndo, redo, undo],
  )

  useEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) return

    // An external reset (such as a successful submission) starts a new draft.
    const history = undoStackRef.current
    if (history.length > 0 && (controlledValue || history.at(-1)?.value === '')) return

    undoStackRef.current = [createSnapshot(textarea)]
    redoStackRef.current = []
  }, [controlledValue])

  return {
    textareaRef,
    handleKeyDown,
    handleInput,
    handleCompositionStart,
    handleCompositionEnd,
  }
}
