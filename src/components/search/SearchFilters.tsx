import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { SlidersHorizontal, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { SearchFilters } from '@/types'

const GENDERS = [
  { value: '', label: 'Any' },
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'non_binary', label: 'Non-binary' },
]

const CONDITIONS = [
  { value: '', label: 'Any' },
  { value: 'hiv_positive', label: 'HIV Positive' },
  { value: 'disability', label: 'Disability' },
  { value: 'other', label: 'Other' },
]

interface SearchFiltersProps {
  filters: SearchFilters
  onChange: (filters: SearchFilters) => void
}

type FilterForm = {
  gender: string
  minAge: string
  maxAge: string
  religion: string
  caste: string
  state: string
  city: string
  conditionType: string
  radiusKm: string
}

function toForm(f: SearchFilters): FilterForm {
  return {
    gender: f.gender ?? '',
    minAge: f.minAge != null ? String(f.minAge) : '',
    maxAge: f.maxAge != null ? String(f.maxAge) : '',
    religion: f.religion ?? '',
    caste: f.caste ?? '',
    state: f.state ?? '',
    city: f.city ?? '',
    conditionType: f.conditionType ?? '',
    radiusKm: f.radiusKm != null ? String(f.radiusKm) : '',
  }
}

function fromForm(f: FilterForm): SearchFilters {
  const out: SearchFilters = {}
  if (f.gender) out.gender = f.gender
  if (f.minAge) out.minAge = Number(f.minAge)
  if (f.maxAge) out.maxAge = Number(f.maxAge)
  if (f.religion) out.religion = f.religion
  if (f.caste) out.caste = f.caste
  if (f.state) out.state = f.state
  if (f.city) out.city = f.city
  if (f.conditionType) out.conditionType = f.conditionType
  if (f.radiusKm) out.radiusKm = Number(f.radiusKm)
  return out
}

export function SearchFiltersPanel({ filters, onChange }: SearchFiltersProps) {
  const { register, handleSubmit, reset, watch, setValue } = useForm<FilterForm>({
    defaultValues: toForm(filters),
  })

  // Keep form in sync when filters change from URL
  useEffect(() => {
    reset(toForm(filters))
  }, [filters, reset])

  const selectedGender = watch('gender')
  const selectedCondition = watch('conditionType')

  function onSubmit(values: FilterForm) {
    onChange(fromForm(values))
  }

  function onClear() {
    reset(toForm({}))
    onChange({})
  }

  const hasFilters = Object.values(toForm(filters)).some(Boolean)

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium">
          <SlidersHorizontal size={15} />
          Filters
        </div>
        {hasFilters && (
          <button
            type="button"
            onClick={onClear}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors"
          >
            <X size={12} /> Clear all
          </button>
        )}
      </div>

      {/* Gender */}
      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground uppercase tracking-wide">Gender</Label>
        <div className="grid grid-cols-2 gap-1.5">
          {GENDERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => setValue('gender', value)}
              className={`px-2 py-1.5 rounded-md border text-xs font-medium transition-colors ${
                selectedGender === value
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-input text-muted-foreground hover:bg-accent'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Age range */}
      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground uppercase tracking-wide">Age range</Label>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min={18}
            max={80}
            placeholder="18"
            className="h-8 text-sm"
            {...register('minAge')}
          />
          <span className="text-muted-foreground text-sm">–</span>
          <Input
            type="number"
            min={18}
            max={80}
            placeholder="60"
            className="h-8 text-sm"
            {...register('maxAge')}
          />
        </div>
      </div>

      {/* Location */}
      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground uppercase tracking-wide">Location</Label>
        <Input placeholder="State" className="h-8 text-sm" {...register('state')} />
        <Input placeholder="City" className="h-8 text-sm" {...register('city')} />
      </div>

      {/* Religion / Caste */}
      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground uppercase tracking-wide">Religion</Label>
        <Input placeholder="e.g. Hindu" className="h-8 text-sm" {...register('religion')} />
      </div>

      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground uppercase tracking-wide">Community</Label>
        <Input placeholder="Optional" className="h-8 text-sm" {...register('caste')} />
      </div>

      {/* Condition */}
      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground uppercase tracking-wide">Condition</Label>
        <div className="flex flex-col gap-1.5">
          {CONDITIONS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => setValue('conditionType', value)}
              className={`px-2 py-1.5 rounded-md border text-xs font-medium text-left transition-colors ${
                selectedCondition === value
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-input text-muted-foreground hover:bg-accent'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Radius */}
      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground uppercase tracking-wide">
          Radius (km)
        </Label>
        <Input
          type="number"
          min={1}
          max={500}
          placeholder="e.g. 50"
          className="h-8 text-sm"
          {...register('radiusKm')}
        />
        <p className="text-xs text-muted-foreground">Requires your location to be set on your profile.</p>
      </div>

      <Button type="submit" className="w-full" size="sm">
        Apply filters
      </Button>
    </form>
  )
}
