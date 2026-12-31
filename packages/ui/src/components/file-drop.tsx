import type { DropzoneOptions } from 'react-dropzone'

import { cn } from '@nelsonlaidev/ui/cn'
import { UploadIcon } from 'lucide-react'
import { useId } from 'react'
import { useDropzone } from 'react-dropzone'

type FileDropProps = Pick<
  DropzoneOptions,
  'accept' | 'disabled' | 'multiple' | 'maxFiles' | 'maxSize' | 'onDropRejected'
> & {
  label: string
  hint?: string
  rejectionMessage?: string
  className?: string
  onFiles: (files: File[]) => void
}

export function FileDrop(props: FileDropProps) {
  const {
    label,
    hint = 'Drop a file here or click to browse.',
    className,
    multiple = false,
    disabled,
    onFiles,
    rejectionMessage = multiple ? 'Choose supported files.' : 'Choose one supported file.',
    ...options
  } = props
  const id = useId()
  const { getInputProps, getRootProps, isDragActive, isDragReject, fileRejections } = useDropzone({
    ...options,
    multiple,
    disabled,
    // The native button already handles Enter and Space.
    noKeyboard: true,
    // Dropzone also passes the event. Consumers such as state setters expect only files.
    onDropAccepted: (files) => {
      onFiles(files)
    },
  })

  return (
    <div data-slot='file-drop' className={cn('grid w-full min-w-0 gap-2', className)}>
      <input {...getInputProps()} hidden disabled={disabled} aria-label={label} />
      <button
        {...getRootProps({ role: 'button' })}
        type='button'
        disabled={disabled}
        aria-describedby={id}
        className={cn(
          'detent-control flex min-w-0 flex-col items-center gap-2 rounded-panel border border-dashed border-input bg-panel px-5 py-9 text-center enabled:hover:border-edge-hover disabled:cursor-not-allowed disabled:opacity-50',
          isDragActive && 'border-signal bg-surface',
          isDragReject && 'border-destructive',
        )}
      >
        <UploadIcon aria-hidden='true' className='size-6 text-signal-ink' />
        <span className='font-medium tracking-label wrap-anywhere'>{label}</span>
        <span id={id} aria-hidden='true' className='text-sm wrap-anywhere text-copy'>
          {hint}
        </span>
      </button>
      {fileRejections.length > 0 && (
        <p role='alert' className='text-sm text-destructive'>
          {rejectionMessage}
        </p>
      )}
    </div>
  )
}
