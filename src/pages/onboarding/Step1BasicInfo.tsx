import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { profileSchema, type ProfileFormValues } from '@/lib/validation'
import { getMyProfile, updateMyProfile } from '@/api/profile'

const GENDERS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'non_binary', label: 'Non-binary' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
]

export function Step1BasicInfo() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: profile } = useQuery({
    queryKey: ['profile', 'me'],
    queryFn: getMyProfile,
    retry: false,
  })

  const { register, handleSubmit, formState: { errors, isSubmitting }, watch, setValue } =
    useForm<ProfileFormValues>({
      resolver: zodResolver(profileSchema),
      values: profile
        ? {
            displayName: profile.displayName ?? '',
            dateOfBirth: profile.dateOfBirth ?? '',
            gender: (profile.gender as ProfileFormValues['gender']) ?? 'prefer_not_to_say',
            religion: profile.religion ?? '',
            caste: profile.caste ?? '',
            city: profile.city ?? '',
            state: profile.state ?? '',
            bio: profile.bio ?? '',
          }
        : undefined,
    })

  const mutation = useMutation({
    mutationFn: updateMyProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', 'me'] })
      navigate('/onboarding/step/2')
    },
  })

  const selectedGender = watch('gender')

  function onSubmit(values: ProfileFormValues) {
    mutation.mutate(values)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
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
              onClick={() => setValue('gender', value as ProfileFormValues['gender'])}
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
          rows={3}
          placeholder="A little about yourself…"
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
          {...register('bio')}
        />
        {errors.bio && <p className="text-sm text-destructive">{errors.bio.message}</p>}
      </div>

      {mutation.isError && (
        <p className="text-sm text-destructive">
          {(mutation.error as { response?: { data?: { detail?: string } } })?.response?.data?.detail ?? 'Something went wrong. Try again.'}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={isSubmitting || mutation.isPending}>
        {mutation.isPending ? 'Saving…' : 'Continue →'}
      </Button>
    </form>
  )
}
