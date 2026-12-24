import { COMMENT_MAX_LENGTH } from '@detent/api/schema/comments'
import { InputGroupTextarea } from '@detent/ui/components/input-group'
import { css } from '@detent/ui/css'

import { useCommentEditor } from '@/hooks/use-comment-editor'
import { m } from '@/paraglide/messages'

type CommentEditorProps = Pick<
  React.ComponentProps<'textarea'>,
  'id' | 'name' | 'onBlur' | 'aria-invalid' | 'aria-describedby' | 'placeholder'
> & {
  value: string
  onChange: (value: string) => void
  onSubmit: React.KeyboardEventHandler<HTMLTextAreaElement>
  onCancel?: () => void
  disabled: boolean
  isReply?: boolean
}

export function CommentEditor(props: CommentEditorProps) {
  const { onChange, onSubmit, onCancel, isReply, placeholder, ...rest } = props
  const editor = useCommentEditor({ value: props.value, onModEnter: onSubmit, onEscape: onCancel })
  const label = isReply ? m.blog_comments_reply_to_comment() : m.blog_comments_placeholder()

  return (
    <InputGroupTextarea
      {...rest}
      ref={editor.textareaRef}
      rows={isReply ? 2 : 3}
      required
      maxLength={COMMENT_MAX_LENGTH}
      placeholder={placeholder ?? label}
      // Reply editors open after an explicit user action.
      // oxlint-disable-next-line jsx-a11y/no-autofocus
      autoFocus={isReply}
      onInput={editor.handleInput}
      onChange={(event) => {
        onChange(event.target.value)
      }}
      onKeyDown={editor.handleKeyDown}
      onCompositionStart={editor.handleCompositionStart}
      onCompositionEnd={editor.handleCompositionEnd}
      className={css(
        {
          display: 'block',
          flex: 'none',
          borderRadius: 'none',
          borderWidth: '0px',
          minHeight: '20',
          paddingInline: '[1.05rem]',
          paddingBottom: '[.9rem]',
          color: 'foreground',
          fontFamily: 'sans',
          fontSize: 'md',
          fontWeight: 'normal',
          letterSpacing: 'control',
          lineHeight: 'copy',
          backgroundColor: 'transparent',
          boxShadow: 'none',
          fieldSizing: 'fixed',
          resize: 'vertical',
          outlineStyle: 'none',
          _disabled: { color: 'copy', opacity: 1 },
          _ariaInvalid: { boxShadow: 'none' },
          '@media (width < 561px)': { paddingInline: '3', paddingBottom: '3' },
        },
        isReply ? { paddingTop: '[.52rem]' } : { paddingTop: '[.9rem]', '@media (width < 561px)': { paddingTop: '3' } },
      )}
    />
  )
}
