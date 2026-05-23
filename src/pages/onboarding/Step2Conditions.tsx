import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { getMyProfile, updateMyProfile } from '@/api/profile'

const CONDITION_OPTIONS = [
  { value: 'hiv_positive', label: 'HIV Positive', desc: 'Living with HIV' },
  { value: 'disability', label: 'Disability', desc: 'Physical or sensory disability' },
  { value: 'other', label: 'Other', desc: 'Other health condition' },
]

export function Step2Conditions() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: profile } = useQuery({
    queryKey: ['profile', 'me'],
    queryFn: getMyProfile,
    retry: false,
  })

  const existing = profile?.conditions?.map((c) => c.conditionType) ?? []
  const [selected, setSelected] = useState<string[]>(existing)

  const mutation = useMutation({
    mutationFn: () =>
      updateMyProfile({
        displayName: profile!.displayName,
        dateOfBirth: profile!.dateOfBirth,
        gender: profile!.gender,
        city: profile!.city,
        state: profile!.state,
        conditions: selected.map((conditionType) => ({ conditionType })),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', 'me'] })
      navigate('/onboarding/step/3')
    },
  })

  function toggle(value: string) {
    setSelected((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Your conditions</h2>
        <p className="text-sm text-muted-foreground mt-1">
          This is self-declared and shown only as a label to potential matches. Details are never revealed.
        </p>
      </div>

      <div className="space-y-3">
        {CONDITION_OPTIONS.map(({ value, label, desc }) => {
          const active = selected.includes(value)
          return (
            <button
              key={value}
              type="button"
              onClick={() => toggle(value)}
              className={`w-full flex items-start gap-3 p-4 rounded-lg border text-left transition-colors ${
                active
                  ? 'border-primary bg-primary/5'
                  : 'border-input hover:bg-accent'
              }`}
            >
              <div
                className={`mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
                  active ? 'border-primary bg-primary' : 'border-muted-foreground'
                }`}
              >
                {active && (
                  <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                    <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </div>
              <div>
                <p className="text-sm font-medium">{label}</p>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
            </button>
          )
        })}
      </div>

      <p className="text-xs text-muted-foreground">
        You can also choose not to declare any condition. This step is optional.
      </p>

      <div className="flex gap-3">
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => navigate('/onboarding/step/1')}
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
    </div>
  )
}
