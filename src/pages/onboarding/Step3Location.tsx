import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { getMyProfile, updateMyProfile } from '@/api/profile'
import { MapPin } from 'lucide-react'

export function Step3Location() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [locating, setLocating] = useState(false)
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [locError, setLocError] = useState<string | null>(null)

  const { data: profile } = useQuery({
    queryKey: ['profile', 'me'],
    queryFn: getMyProfile,
    retry: false,
  })

  const mutation = useMutation({
    mutationFn: () =>
      updateMyProfile({
        displayName: profile!.displayName,
        dateOfBirth: profile!.dateOfBirth,
        gender: profile!.gender,
        city: profile!.city,
        state: profile!.state,
        conditions: profile!.conditions?.map((c) => ({ conditionType: c.conditionType })),
        latitude: coords?.lat,
        longitude: coords?.lng,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', 'me'] })
      navigate('/onboarding/step/4')
    },
  })

  function detectLocation() {
    if (!navigator.geolocation) {
      setLocError('Geolocation is not supported by your browser.')
      return
    }
    setLocating(true)
    setLocError(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setLocating(false)
      },
      () => {
        setLocError('Could not get your location. You can skip this step.')
        setLocating(false)
      }
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Your location</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Used for distance-based search. Your exact coordinates are never shown to other users.
        </p>
      </div>

      <div className="flex flex-col items-center gap-4 py-6 border rounded-lg bg-muted/30">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <MapPin size={28} className="text-primary" />
        </div>
        {coords ? (
          <div className="text-center">
            <p className="text-sm font-medium text-green-600">Location captured</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
            </p>
            <button
              type="button"
              onClick={() => setCoords(null)}
              className="text-xs text-muted-foreground underline mt-2 hover:text-foreground"
            >
              Clear
            </button>
          </div>
        ) : (
          <div className="text-center">
            <Button
              type="button"
              variant="outline"
              onClick={detectLocation}
              disabled={locating}
            >
              {locating ? 'Detecting…' : 'Use my current location'}
            </Button>
            {locError && <p className="text-xs text-destructive mt-2">{locError}</p>}
          </div>
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        Location is optional. You can still discover profiles by city/state filters without it.
      </p>

      <div className="flex gap-3">
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => navigate('/onboarding/step/2')}
        >
          ← Back
        </Button>
        <Button
          className="flex-1"
          onClick={() => mutation.mutate()}
          disabled={mutation.isPending || !profile}
        >
          {mutation.isPending ? 'Saving…' : 'Continue →'}
        </Button>
      </div>

      <button
        type="button"
        onClick={() => navigate('/onboarding/step/4')}
        className="w-full text-sm text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
      >
        Skip for now
      </button>
    </div>
  )
}
