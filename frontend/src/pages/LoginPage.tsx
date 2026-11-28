import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, Loader2, LogIn } from 'lucide-react';
import { z } from 'zod';
import { ErrorBanner } from '@/components/common/ErrorBanner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { parseApiError } from '@/lib/error';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

interface LoginLocationState {
  email?: string;
  justSignedUp?: boolean;
}

export function LoginPage() {
  const { loginMutation } = useAuth();
  const location = useLocation();
  const state = (location.state as LoginLocationState | null) || null;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: state?.email || '',
      password: '',
    },
  });

  useEffect(() => {
    if (state?.email) {
      setValue('email', state.email);
    }
  }, [setValue, state?.email]);

  const onSubmit = (values: LoginFormValues) => {
    loginMutation.mutate(values);
  };

  return (
    <Card className="shadow-md border-black/[0.08]">
      <CardHeader className="space-y-1.5 pb-4">
        <CardTitle className="text-2xl font-bold tracking-tight">Sign in</CardTitle>
        <CardDescription>
          Stay connected with your professional network.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {state?.justSignedUp && (
          <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#057642]" />
            <span>Registration successful! Sign in with your new credentials below.</span>
          </div>
        )}

        {loginMutation.isError && (
          <ErrorBanner
            title="Authentication failed"
            message={parseApiError(loginMutation.error).message}
          />
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="login-email">Email</Label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="alex@company.com"
              {...register('email')}
            />
            {errors.email && (
              <p className="text-xs font-medium text-[#CC1016]">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="login-password">Password</Label>
            <Input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              {...register('password')}
            />
            {errors.password && (
              <p className="text-xs font-medium text-[#CC1016]">{errors.password.message}</p>
            )}
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full rounded-full font-semibold"
            disabled={loginMutation.isPending}
          >
            {loginMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                Sign in
              </>
            )}
          </Button>
        </form>

        <div className="pt-2 text-center text-sm text-[#5E5E5E]">
          New to LinkSphere?{' '}
          <Link
            to="/signup"
            className="font-semibold text-[#0A66C2] hover:text-[#004182] hover:underline"
          >
            Join now
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

