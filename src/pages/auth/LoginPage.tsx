import { OAuthButton } from '@/components/auth/OAuthButton'
import { Separator } from '@/components/ui/separator'

export function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 to-pink-100 dark:from-zinc-900 dark:to-zinc-800 p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary">Saathi</h1>
          <p className="text-muted-foreground mt-2">
            A safe space to find your person
          </p>
        </div>

        <div className="bg-card rounded-xl shadow-sm border p-6 space-y-4">
          <p className="text-sm text-center text-muted-foreground">Sign in to continue</p>

          <OAuthButton provider="google" />

          <div className="flex items-center gap-3">
            <Separator className="flex-1" />
            <span className="text-xs text-muted-foreground">or</span>
            <Separator className="flex-1" />
          </div>

          <OAuthButton provider="facebook" />

          <p className="text-xs text-center text-muted-foreground pt-2">
            By signing in you agree to our Terms of Service and Privacy Policy.
            <br />
            This platform is for adults 18+ only.
          </p>
        </div>
      </div>
    </div>
  )
}
