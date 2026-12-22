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
  bold: '**',
  italic: '_',
  strikethrough: '~~',
}

function isSpace(char: string) {
  return /\s/.test(char)
}

function getWordBounds(value: string, position: number) {
  let left = position
  let right = position
  while (left > 0 && !isSpace(value[left - 1] ?? ' ')) left -= 1
  while (right < value.length && !isSpace(value[right] ?? ' ')) right += 1
  return { left, right }
}

type DecorationPosition = 'inside' | 'outside' | 'none'

function getDecorationPosition(value: string, start: number, end: number, marker: string): DecorationPosition {
  const selected = value.slice(start, end)
  const inside = selected.length >= 2 * marker.length && selected.startsWith(marker) && selected.endsWith(marker)
  const outside =
    start >= marker.length &&
    value.slice(start - marker.length, start) === marker &&
    value.slice(end, end + marker.length) === marker
  if (inside) return 'inside'
  if (outside) return 'outside'
  return 'none'
}

function applyPairAtCaret(textarea: HTMLTextAreaElement, position: number, marker: string) {
  const insert = marker + marker
  setRangeText(textarea, insert, { start: position, end: position, selectionMode: 'end' })
  const caretPosition = position + marker.length
  textarea.setSelectionRange(caretPosition, caretPosition)
  textarea.focus()
}

type ToggleAction = 'add' | 'remove'

type DecorationChange = {
  rangeStart: number
  rangeEnd: number
  replacement: string
  action: ToggleAction
  position: DecorationPosition
}

function getReplacementAndRange(value: string, start: number, end: number, marker: string): DecorationChange {
  const selected = value.slice(start, end)
  const position = getDecorationPosition(value, start, end, marker)

  if (position === 'inside') {
    return {
      rangeStart: start,
      rangeEnd: end,
      replacement: selected.slice(marker.length, selected.length - marker.length),
      action: 'remove',
      position: 'inside',
    }
  }

  if (position === 'outside') {
    return {
      rangeStart: start - marker.length,
      rangeEnd: end + marker.length,
      replacement: selected,
      action: 'remove',
      position: 'outside',
    }
  }

  return {
    rangeStart: start,
    rangeEnd: end,
    replacement: marker + selected + marker,
    action: 'add',
    position: 'none',
  }
}

function computeNewSelection(
  textarea: HTMLTextAreaElement,
  action: ToggleAction,
  markerLength: number,
  position: DecorationPosition,
  preserveCaretPosition: boolean,
) {
  let { selectionStart, selectionEnd } = textarea

  function shift(delta: number) {
    selectionStart += delta
    selectionEnd += delta
  }

  if (action === 'add' && position === 'none') {
    shift(markerLength)
  }

  if (action === 'remove') {
    if (preserveCaretPosition || position === 'outside') {
      shift(-markerLength)
    } else if (position === 'inside') {
      selectionEnd -= markerLength * 2
    }
  }

  return { selectionStart, selectionEnd }
}

function setRangeText(textarea: HTMLTextAreaElement, replacement: string, options: SetRangeTextOptions = {}) {
  const { start = textarea.selectionStart, end = textarea.selectionEnd, selectionMode = 'preserve' } = options

  textarea.setRangeText(replacement, start, end, selectionMode)
  // Trigger input event to update the value
  textarea.dispatchEvent(new InputEvent('input', { bubbles: true }))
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
    if (!snapshotsEqual(last, snapshot)) {
      stack.push(snapshot)
      if (stack.length > MAX_UNDO_STACK_SIZE) stack.shift()
    }
  }, [])

  function clearRedo() {
    redoStackRef.current = []
  }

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

    if (target) {
      applySnapshot(textarea, target)
    }
  }, [])

  const redo = useCallback(() => {
    const textarea = textareaRef.current

    const next = redoStackRef.current.pop()

    if (!textarea || !next) return

    pushUndo(next)
    applySnapshot(textarea, next)
  }, [pushUndo])

  const decorateText = useCallback((type: keyof typeof MARKER_MAP) => {
    const textarea = textareaRef.current
    if (!textarea) return

    const marker = MARKER_MAP[type]
    const { value } = textarea
    let { selectionStart: start, selectionEnd: end } = textarea
    let preserveCaretPosition = false

    // When no text is selected, operate on the word under the caret.
    if (start === end) {
      const { left, right } = getWordBounds(value, start)

      const noWordUnderCaret = left === right
      if (noWordUnderCaret) {
        // If no word under caret → insert a pair of markers
        applyPairAtCaret(textarea, start, marker)
        return
      }

      // If there is a word under the caret → select the whole word and keep the caret relative position
      start = left
      end = right
      preserveCaretPosition = true
    }

    // Calculate replacement text and range
    const { rangeStart, rangeEnd, replacement, action, position } = getReplacementAndRange(value, start, end, marker)

    // Calculate new selection range
    const { selectionStart, selectionEnd } = computeNewSelection(
      textarea,
      action,
      marker.length,
      position,
      preserveCaretPosition,
    )

    // Apply replacement and update caret
    setRangeText(textarea, replacement, {
      start: rangeStart,
      end: rangeEnd,
      selectionMode: 'preserve',
    })
    const limit = textarea.value.length
    textarea.setSelectionRange(Math.max(0, Math.min(selectionStart, limit)), Math.max(0, Math.min(selectionEnd, limit)))
    textarea.focus()
  }, [])

  const handleInput = useCallback(
    (event: React.InputEvent<HTMLTextAreaElement>) => {
      const textarea = event.currentTarget
      if (isApplyingHistoryRef.current) return
      if (isComposingRef.current) return
      pushUndo(createSnapshot(textarea))
      clearRedo()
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
      clearRedo()
    },
    [pushUndo],
  )

  function handleEmptyListItem(event: React.KeyboardEvent<HTMLTextAreaElement>, currentLine: string) {
    if (!textareaRef.current) return

    const patterns = [
      /^\s*[-*+]\s\[[x\s]\]\s$/, // Task list item
      /^\s*\d+\.\s+$/, // Ordered list item
      /^\s*[-*+]\s$/, // Unordered list item
    ]

    if (patterns.some((pattern) => pattern.test(currentLine))) {
      event.preventDefault()
      const { selectionStart, value } = textareaRef.current

      const lineStart = value.slice(0, selectionStart).lastIndexOf('\n') + 1
      const lineEnd = selectionStart

      setRangeText(textareaRef.current, '', { start: lineStart, end: lineEnd, selectionMode: 'start' })

      return true
    }

    return false
  }

  const handleShortcut = useCallback(
    (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.metaKey || event.ctrlKey) {
        switch (event.key.toLowerCase()) {
          case 'z': {
            event.preventDefault()
            if (event.shiftKey) {
              redo()
            } else {
              undo()
            }
            break
          }
          case 'y': {
            event.preventDefault()
            redo()
            break
          }
          case 'b': {
            event.preventDefault()
            decorateText('bold')
            break
          }
          case 'i': {
            event.preventDefault()
            decorateText('italic')
            break
          }
          case 's': {
            event.preventDefault()
            decorateText('strikethrough')
            break
          }
          default: {
            break
          }
        }
      }
    },
    [decorateText, redo, undo],
  )

  const handleIndent = useCallback(
    (event: React.KeyboardEvent<HTMLTextAreaElement>, target: HTMLTextAreaElement) => {
      // Preserve native Tab navigation. Use editor shortcuts to indent or outdent.
      if ((!event.metaKey && !event.ctrlKey) || !['[', ']'].includes(event.key)) return
      const outdent = event.key === '['

      if (outdent && !target.value) return

      event.preventDefault()
      const indentation = '  '
      const { selectionStart, selectionEnd, value } = target

      pushUndo(createSnapshot(target))

      if (!value) {
        setRangeText(target, indentation, { selectionMode: 'end' })
        clearRedo()
        return
      }

      const lineStart = value.slice(0, selectionStart).lastIndexOf('\n') + 1
      const endWithinIndex = Math.max(selectionStart, selectionEnd - 1)
      const lastLineStart = value.slice(0, endWithinIndex).lastIndexOf('\n') + 1
      const nextNewline = value.indexOf('\n', endWithinIndex)
      const lineBlockEnd = nextNewline === -1 ? value.length : nextNewline

      const isMultiLineSelection = lastLineStart !== lineStart

      if (isMultiLineSelection) {
        const block = value.slice(lineStart, lineBlockEnd)
        const lines = block.split('\n')

        if (outdent) {
          const transformed = lines
            .map((line) => {
              if (line.startsWith(indentation)) return line.slice(indentation.length)
              if (line.startsWith('\t')) return line.slice(1)
              return line
            })
            .join('\n')
          setRangeText(target, transformed, { start: lineStart, end: lineBlockEnd, selectionMode: 'preserve' })
        } else {
          const transformed = lines.map((line) => indentation + line).join('\n')
          setRangeText(target, transformed, { start: lineStart, end: lineBlockEnd, selectionMode: 'preserve' })
        }
        clearRedo()
        return
      }

      if (outdent) {
        if (value.startsWith(indentation, lineStart) || value[lineStart] === '\t') {
          const indentLength = value.startsWith(indentation, lineStart) ? indentation.length : 1
          setRangeText(target, '', { start: lineStart, end: lineStart + indentLength, selectionMode: 'preserve' })
          clearRedo()
        }
        return
      }

      setRangeText(target, indentation, { selectionMode: 'end' })
      clearRedo()
    },
    [pushUndo],
  )

  const handleEscape = useCallback(
    (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onEscape?.()

        return true
      }

      return false
    },
    [onEscape],
  )

  const handleModEnter = useCallback(
    (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        onModEnter?.(event)

        return true
      }

      return false
    },
    [onModEnter],
  )

  const handleListContinuation = useCallback(
    (event: React.KeyboardEvent<HTMLTextAreaElement>, target: HTMLTextAreaElement) => {
      const { selectionStart, value } = target

      if (event.key === 'Enter' && !event.shiftKey && !event.metaKey && !event.ctrlKey) {
        const currentLine = value.slice(0, Math.max(0, selectionStart)).split('\n').pop()

        if (!currentLine) return

        const atLineEnd = selectionStart === value.length || value[selectionStart] === '\n'
        if (atLineEnd && selectionStart === target.selectionEnd && handleEmptyListItem(event, currentLine)) return

        const taskList = /^(\s*)([-*+])\s\[[x\s]\]\s/.exec(currentLine)

        if (taskList) {
          event.preventDefault()
          const text = `\n${taskList[1]}${taskList[2]} [ ] `

          setRangeText(target, text, { selectionMode: 'end' })
          return
        }

        const orderedList = /^(\s*)(\d+)\.\s/.exec(currentLine)

        if (orderedList?.[2]) {
          event.preventDefault()
          const number = Number.parseInt(orderedList[2], 10) + 1
          const text = `\n${orderedList[1]}${number}. `

          setRangeText(target, text, { selectionMode: 'end' })
          return
        }

        const unorderedList = /^(\s*)([-*+])\s/.exec(currentLine)

        if (unorderedList) {
          event.preventDefault()
          const text = `\n${unorderedList[1]}${unorderedList[2]} `

          setRangeText(target, text, { selectionMode: 'end' })
        }
      }
    },
    [],
  )

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (!textareaRef.current) return
      if (event.nativeEvent.isComposing) return

      handleShortcut(event)
      handleIndent(event, textareaRef.current)

      if (handleEscape(event)) return
      if (handleModEnter(event)) return

      handleListContinuation(event, textareaRef.current)
    },
    [handleEscape, handleListContinuation, handleModEnter, handleShortcut, handleIndent],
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
