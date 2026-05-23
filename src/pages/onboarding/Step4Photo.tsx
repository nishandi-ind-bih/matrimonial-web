import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import {
  requestPhotoUploadUrl,
  uploadPhotoToS3,
  confirmPhotoUpload,
} from '@/api/profile'
import { Camera, CheckCircle } from 'lucide-react'

export function Step4Photo() {
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [uploaded, setUploaded] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const uploadMutation = useMutation({
    mutationFn: async (f: File) => {
      const { presignedUrl, objectKey } = await requestPhotoUploadUrl(f.type)
      await uploadPhotoToS3(presignedUrl, f)
      await confirmPhotoUpload(objectKey)
    },
    onSuccess: () => setUploaded(true),
    onError: () => setError('Upload failed. Please try again.'),
  })

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) {
      setError('Only JPEG, PNG, or WebP files are accepted.')
      return
    }
    setError(null)
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setUploaded(false)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Profile photo</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Your photo is private by default. Other users see it only when you accept their request and enable privacy visibility.
        </p>
      </div>

      <div
        onClick={() => inputRef.current?.click()}
        className="flex flex-col items-center gap-4 py-8 border-2 border-dashed rounded-lg cursor-pointer hover:bg-accent/30 transition-colors"
      >
        {preview ? (
          <img
            src={preview}
            alt="Preview"
            className="w-28 h-28 rounded-full object-cover border-4 border-primary/30"
          />
        ) : (
          <div className="w-28 h-28 rounded-full bg-muted flex items-center justify-center">
            <Camera size={32} className="text-muted-foreground" />
          </div>
        )}
        <p className="text-sm text-muted-foreground">
          {preview ? 'Click to change photo' : 'Click to upload a photo'}
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={onFileChange}
        />
      </div>

      {uploaded && (
        <div className="flex items-center gap-2 text-sm text-green-600">
          <CheckCircle size={16} />
          Photo uploaded successfully
        </div>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-3">
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => navigate('/onboarding/step/3')}
        >
          ← Back
        </Button>
        {file && !uploaded && (
          <Button
            className="flex-1"
            onClick={() => file && uploadMutation.mutate(file)}
            disabled={uploadMutation.isPending}
          >
            {uploadMutation.isPending ? 'Uploading…' : 'Upload photo'}
          </Button>
        )}
        {(uploaded || !file) && (
          <Button
            className="flex-1"
            onClick={() => navigate('/app/discover')}
          >
            {uploaded ? 'Continue →' : 'Skip & finish →'}
          </Button>
        )}
      </div>
    </div>
  )
}
