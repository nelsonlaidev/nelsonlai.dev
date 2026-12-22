import { COMMENT_MAX_LENGTH } from '@detent/api/schema/comments'
import { InputGroupTextarea } from '@detent/ui/components/input-group'
import { cn } from 'cn'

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
      className={cn(
        'block field-sizing-fixed min-h-20 flex-none resize-y rounded-none border-0 bg-transparent! px-[1.05rem] py-[.9rem] font-sans text-base! leading-[1.55] font-normal tracking-[-.012em] text-foreground shadow-none outline-none! disabled:opacity-100 aria-invalid:ring-0 max-[561px]:p-3',
        isReply && 'pt-[.52rem]!',
      )}
    />
  )
}
