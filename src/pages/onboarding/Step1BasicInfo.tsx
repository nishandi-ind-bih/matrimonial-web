import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getMyProfile } from '@/api/profile'
import { ProfileForm } from '@/components/profile/ProfileForm'

export function Step1BasicInfo() {
  const navigate = useNavigate()

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile', 'me'],
    queryFn: getMyProfile,
    retry: false,
  })

  if (isLoading) {
    return <div className="space-y-4 animate-pulse">{[...Array(4)].map((_, i) => <div key={i} className="h-10 bg-muted rounded" />)}</div>
  }

  // Provide a minimal stub if the profile doesn't exist yet on first onboarding
  const stub = profile ?? {
    id: '', userId: '', displayName: '', dateOfBirth: '', age: 0,
    gender: 'prefer_not_to_say', religion: null, caste: null, city: '', state: '',
    country: null, latitude: null, longitude: null, bio: null,
    profileComplete: false, verified: false, privateDataVisible: false,
    photoUrl: null, conditions: [], createdAt: '', updatedAt: '',
  }

  return (
    <ProfileForm
      profile={stub}
      onSaved={() => navigate('/onboarding/step/2')}
      submitLabel="Continue →"
      alwaysSubmittable={!profile?.profileComplete}
    />
  )
}
