import { useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Camera, CheckCircle, Loader2, User } from 'lucide-react'
import { requestPhotoUploadUrl, uploadPhotoToS3, confirmPhotoUpload } from '@/api/profile'
import { Button } from '@/components/ui/button'

interface PhotoUploaderProps {
  currentPhotoUrl?: string | null
  size?: 'sm' | 'lg'
  onUploaded?: () => void
}

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp']

export function PhotoUploader({ currentPhotoUrl, size = 'lg', onUploaded }: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const queryClient = useQueryClient()
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const dim = size === 'lg' ? 'w-28 h-28' : 'w-16 h-16'
  const iconSize = size === 'lg' ? 32 : 20

  const mutation = useMutation({
    mutationFn: async (file: File) => {
      const { presignedUrl, objectKey } = await requestPhotoUploadUrl(file.type)
      await uploadPhotoToS3(presignedUrl, file)
      await confirmPhotoUpload(objectKey)
    },
    onSuccess: () => {
      setDone(true)
      queryClient.invalidateQueries({ queryKey: ['profile', 'me'] })
      onUploaded?.()
    },
    onError: () => setError('Upload failed. Please try again.'),
  })

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!ACCEPTED.includes(file.type)) {
      setError('Only JPEG, PNG, or WebP files are accepted.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('File must be under 5 MB.')
      return
    }
    setError(null)
    setDone(false)
    setPreview(URL.createObjectURL(file))
    mutation.mutate(file)
    // reset input so same file can be re-selected
    e.target.value = ''
  }

  const displaySrc = preview ?? currentPhotoUrl

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={mutation.isPending}
        className={`relative ${dim} rounded-full overflow-hidden border-2 border-dashed border-muted-foreground/30 hover:border-primary/50 transition-colors focus:outline-none focus:ring-2 focus:ring-ring`}
        aria-label="Upload profile photo"
      >
        {displaySrc ? (
          <img src={displaySrc} alt="Profile" className="w-full h-full object-cover" />
        ) : (
          <span className="w-full h-full bg-muted flex items-center justify-center">
            <User size={iconSize} className="text-muted-foreground" />
          </span>
        )}

        {/* overlay */}
        <span className="absolute inset-0 bg-black/30 opacity-0 hover:opacity-100 flex items-center justify-center transition-opacity rounded-full">
          {mutation.isPending
            ? <Loader2 size={iconSize} className="text-white animate-spin" />
            : <Camera size={iconSize} className="text-white" />}
        </span>
      </button>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED.join(',')}
        className="hidden"
        onChange={onFileChange}
      />

      {done && (
        <span className="flex items-center gap-1.5 text-xs text-green-600">
          <CheckCircle size={12} /> Photo saved
        </span>
      )}
      {error && <p className="text-xs text-destructive text-center">{error}</p>}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => inputRef.current?.click()}
        disabled={mutation.isPending}
      >
        {mutation.isPending ? 'Uploading…' : displaySrc ? 'Change photo' : 'Upload photo'}
      </Button>
    </div>
  )
}
