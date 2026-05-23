import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { profileSchema, type ProfileFormValues } from '@/lib/validation'
import { updateMyProfile } from '@/api/profile'
import type { ProfileResponse } from '@/types'

const GENDERS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'non_binary', label: 'Non-binary' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
]

interface ProfileFormProps {
  profile: ProfileResponse
  onSaved?: () => void
  submitLabel?: string
  /** When true, submit is enabled even if no fields have been changed (first-time setup) */
  alwaysSubmittable?: boolean
}

export function ProfileForm({ profile, onSaved, submitLabel = 'Save changes', alwaysSubmittable = false }: ProfileFormProps) {
  const queryClient = useQueryClient()

  const { register, handleSubmit, formState: { errors, isDirty }, watch, setValue } =
    useForm<ProfileFormValues>({
      resolver: zodResolver(profileSchema),
      defaultValues: {
        displayName: profile.displayName ?? '',
        dateOfBirth: profile.dateOfBirth ?? '',
        gender: (profile.gender as ProfileFormValues['gender']) ?? 'prefer_not_to_say',
        religion: profile.religion ?? '',
        caste: profile.caste ?? '',
        city: profile.city ?? '',
        state: profile.state ?? '',
        country: profile.country ?? '',
        bio: profile.bio ?? '',
      },
    })

  const mutation = useMutation({
    mutationFn: (values: ProfileFormValues) =>
      updateMyProfile({
        ...values,
        conditions: profile.conditions?.map((c) => ({ conditionType: c.conditionType })),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', 'me'] })
      onSaved?.()
    },
  })

  const selectedGender = watch('gender')

  return (
    <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="displayName">Display name *</Label>
        <Input id="displayName" placeholder="How you'd like to appear" {...register('displayName')} />
        {errors.displayName && <p className="text-sm text-destructive">{errors.displayName.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="dateOfBirth">Date of birth *</Label>
        <Input id="dateOfBirth" type="date" {...register('dateOfBirth')} />
        {errors.dateOfBirth && <p className="text-sm text-destructive">{errors.dateOfBirth.message}</p>}
      </div>

      <div className="space-y-2">
        <Label>Gender *</Label>
        <div className="grid grid-cols-2 gap-2">
          {GENDERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => setValue('gender', value as ProfileFormValues['gender'], { shouldDirty: true })}
              className={`px-3 py-2 rounded-md border text-sm font-medium transition-colors ${
                selectedGender === value
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-input text-muted-foreground hover:bg-accent'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {errors.gender && <p className="text-sm text-destructive">{errors.gender.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="religion">Religion</Label>
          <Input id="religion" placeholder="e.g. Hindu" {...register('religion')} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="caste">Caste / community</Label>
          <Input id="caste" placeholder="Optional" {...register('caste')} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="city">City *</Label>
          <Input id="city" placeholder="Mumbai" {...register('city')} />
          {errors.city && <p className="text-sm text-destructive">{errors.city.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="state">State *</Label>
          <Input id="state" placeholder="Maharashtra" {...register('state')} />
          {errors.state && <p className="text-sm text-destructive">{errors.state.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="bio">About you</Label>
        <textarea
          id="bio"
          rows={4}
          placeholder="A little about yourself…"
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
          {...register('bio')}
        />
        {errors.bio && <p className="text-sm text-destructive">{errors.bio.message}</p>}
      </div>

      {mutation.isError && (
        <p className="text-sm text-destructive">
          {(mutation.error as { response?: { data?: { detail?: string } } })?.response?.data?.detail ?? 'Something went wrong.'}
        </p>
      )}

      {mutation.isSuccess && (
        <p className="text-sm text-green-600">Profile saved.</p>
      )}

      <Button
        type="submit"
        className="w-full"
        disabled={(!isDirty && !alwaysSubmittable) || mutation.isPending}
      >
        {mutation.isPending ? 'Saving…' : submitLabel}
      </Button>
    </form>
  )
}
