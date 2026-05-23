import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { mobileSchema, otpSchema } from '@/lib/validation'
import { sendOtp, verifyOtp } from '@/api/auth'
import { useAuthStore } from '@/store/authStore'
import { useNavigate } from 'react-router-dom'

const mobileForm = z.object({ mobile: mobileSchema })
const otpForm = z.object({ otp: otpSchema })

type MobileValues = z.infer<typeof mobileForm>
type OtpValues = z.infer<typeof otpForm>

export function OtpForm() {
  const [step, setStep] = useState<'mobile' | 'otp'>('mobile')
  const [mobile, setMobile] = useState('')
  const [apiError, setApiError] = useState<string | null>(null)

  const { pendingUserId, setTokens } = useAuthStore()
  const navigate = useNavigate()

  const mobileFormHook = useForm<MobileValues>({
    resolver: zodResolver(mobileForm),
    defaultValues: { mobile: '+91' },
  })

  const otpFormHook = useForm<OtpValues>({
    resolver: zodResolver(otpForm),
  })

  async function onSendOtp({ mobile: m }: MobileValues) {
    if (!pendingUserId) return
    setApiError(null)
    try {
      await sendOtp(pendingUserId, m)
      setMobile(m)
      setStep('otp')
    } catch (e: unknown) {
      const err = e as { response?: { data?: { detail?: string } } }
      setApiError(err.response?.data?.detail ?? 'Failed to send OTP. Try again.')
    }
  }

  async function onVerifyOtp({ otp }: OtpValues) {
    if (!pendingUserId) return
    setApiError(null)
    try {
      const { accessToken } = await verifyOtp(pendingUserId, otp)
      setTokens(accessToken, pendingUserId)
      navigate('/onboarding/step/1')
    } catch (e: unknown) {
      const err = e as { response?: { data?: { detail?: string } } }
      setApiError(err.response?.data?.detail ?? 'Invalid OTP. Please try again.')
    }
  }

  async function onResend() {
    if (!pendingUserId) return
    setApiError(null)
    try {
      await sendOtp(pendingUserId, mobile)
    } catch {
      setApiError('Could not resend OTP.')
    }
  }

  return (
    <div className="space-y-6">
      {step === 'mobile' ? (
        <form onSubmit={mobileFormHook.handleSubmit(onSendOtp)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="mobile">Indian mobile number</Label>
            <Input
              id="mobile"
              placeholder="+919876543210"
              {...mobileFormHook.register('mobile')}
            />
            {mobileFormHook.formState.errors.mobile && (
              <p className="text-sm text-destructive">
                {mobileFormHook.formState.errors.mobile.message}
              </p>
            )}
          </div>
          {apiError && <p className="text-sm text-destructive">{apiError}</p>}
          <Button
            type="submit"
            className="w-full"
            disabled={mobileFormHook.formState.isSubmitting}
          >
            {mobileFormHook.formState.isSubmitting ? 'Sending…' : 'Send OTP'}
          </Button>
        </form>
      ) : (
        <form onSubmit={otpFormHook.handleSubmit(onVerifyOtp)} className="space-y-4">
          <p className="text-sm text-muted-foreground">
            We sent a 6-digit code to <span className="font-medium text-foreground">{mobile}</span>
          </p>
          <div className="space-y-2">
            <Label htmlFor="otp">OTP</Label>
            <Input
              id="otp"
              placeholder="123456"
              maxLength={6}
              inputMode="numeric"
              autoComplete="one-time-code"
              {...otpFormHook.register('otp')}
            />
            {otpFormHook.formState.errors.otp && (
              <p className="text-sm text-destructive">
                {otpFormHook.formState.errors.otp.message}
              </p>
            )}
          </div>
          {apiError && <p className="text-sm text-destructive">{apiError}</p>}
          <Button
            type="submit"
            className="w-full"
            disabled={otpFormHook.formState.isSubmitting}
          >
            {otpFormHook.formState.isSubmitting ? 'Verifying…' : 'Verify OTP'}
          </Button>
          <button
            type="button"
            onClick={onResend}
            className="w-full text-sm text-muted-foreground hover:text-primary underline-offset-4 hover:underline"
          >
            Resend OTP
          </button>
          <button
            type="button"
            onClick={() => setStep('mobile')}
            className="w-full text-sm text-muted-foreground hover:text-foreground"
          >
            ← Change number
          </button>
        </form>
      )}
    </div>
  )
}
