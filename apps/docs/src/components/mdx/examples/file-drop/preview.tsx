import { FileDrop } from '@nelsonlaidev/ui/components/file-drop'
import { useState } from 'react'

export default function FileDropPreview() {
  const [files, setFiles] = useState<File[]>([])

  return (
    <div className='grid w-full max-w-sm gap-3'>
      <FileDrop
        label='Choose images'
        hint='Drop up to three PNG or JPEG files here.'
        accept={{ 'image/png': ['.png'], 'image/jpeg': ['.jpg', '.jpeg'] }}
        multiple
        maxFiles={3}
        onFiles={setFiles}
        rejectionMessage='Choose up to three PNG or JPEG images.'
      />
      <output className='text-center text-sm wrap-anywhere text-copy'>
        {files.length === 0 ? 'No images selected' : files.map((file) => file.name).join(', ')}
      </output>
    </div>
  )
}
