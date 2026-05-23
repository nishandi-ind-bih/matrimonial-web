import { z } from 'zod'

export const mobileSchema = z
  .string()
  .regex(/^\+91[6-9]\d{9}$/, 'Enter a valid Indian mobile number (+91XXXXXXXXXX)')

export const otpSchema = z
  .string()
  .length(6, 'OTP must be 6 digits')
  .regex(/^\d{6}$/, 'OTP must be numeric')

export const profileSchema = z.object({
  displayName: z.string().min(2, 'At least 2 characters').max(100),
  dateOfBirth: z
    .string()
    .refine((d) => {
      const dob = new Date(d)
      const today = new Date()
      let age = today.getFullYear() - dob.getFullYear()
      const m = today.getMonth() - dob.getMonth()
      if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--
      return age >= 18
    }, 'Must be at least 18 years old'),
  gender: z.enum(['male', 'female', 'non_binary', 'prefer_not_to_say']),
  religion: z.string().max(50).optional(),
  caste: z.string().max(100).optional(),
  city: z.string().min(1, 'City is required').max(100),
  state: z.string().min(1, 'State is required').max(100),
  country: z.string().max(100).optional(),
  bio: z.string().max(1000).optional(),
})

export type ProfileFormValues = z.infer<typeof profileSchema>

export const sendOtpSchema = z.object({
  mobile: mobileSchema,
})

export const verifyOtpSchema = z.object({
  otp: otpSchema,
})
