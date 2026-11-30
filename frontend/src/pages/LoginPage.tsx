import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Check, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { z } from 'zod';
import { ErrorBanner } from '@/components/common/ErrorBanner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { parseApiError } from '@/lib/error';
import { cn } from '@/lib/utils';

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
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);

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
    <div className="space-y-3.5">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#1766DF]">
          WELCOME BACK
        </p>
        <h2 className="mt-1 text-[26px] xl:text-[29px] font-semibold leading-[1.16] tracking-tight text-[#17283F]">
          Your next opportunity
          <br />
          starts with hello.
        </h2>
        <p className="mt-1 text-[13px] text-[#6B788B]">
          Sign in to stay connected to your professional world.
        </p>
      </div>

      {state?.justSignedUp && (
        <div className="flex items-start gap-2 rounded-[10px] border border-[#237A50]/20 bg-[#E8F6EF] p-2.5 text-xs text-[#237A50]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Registration successful! Sign in with your new credentials below.</span>
        </div>
      )}

      {loginMutation.isError && (
        <ErrorBanner
          title="Authentication failed"
          message={parseApiError(loginMutation.error).message}
        />
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
        <div className="space-y-1">
          <Label htmlFor="login-email" className="text-[12px] font-semibold text-[#17283F]">
            Email address
          </Label>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="alex@company.com"
            className="h-10 px-3.5 text-[13.5px]"
            {...register('email')}
          />
          {errors.email && (
            <p className="text-xs font-medium text-[#B8443D]">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <Label htmlFor="login-password" className="text-[12px] font-semibold text-[#17283F]">
            Password
          </Label>
          <div className="relative">
            <Input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              className="h-10 pl-3.5 pr-10 text-[13.5px]"
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B788B] hover:text-[#17283F] transition-colors"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs font-medium text-[#B8443D]">{errors.password.message}</p>
          )}
        </div>

        <label className="flex items-center gap-2 cursor-pointer select-none pt-0.5">
          <button
            type="button"
            role="checkbox"
            aria-checked={keepSignedIn}
            onClick={() => setKeepSignedIn((v) => !v)}
            className={cn(
              'flex h-4 w-4 items-center justify-center rounded-[4px] transition-colors',
              keepSignedIn
                ? 'bg-[#1766DF] text-white'
                : 'border border-[#CAD3DF] bg-white text-transparent'
            )}
          >
            <Check className="h-2.5 w-2.5 stroke-[3]" />
          </button>
          <span className="text-[12.5px] text-[#6B788B]">Keep me signed in</span>
        </label>

        <Button
          type="submit"
          size="lg"
          className="w-full h-10 rounded-[10px] text-[13.5px] font-semibold"
          disabled={loginMutation.isPending}
        >
          {loginMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              Sign in
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      <div className="space-y-1.5 pt-0.5 text-center">
        <p className="text-[12.5px] text-[#6B788B]">
          New to LinkSphere?{' '}
          <Link to="/signup" className="font-semibold text-[#1766DF] hover:underline">
            Join now
          </Link>
        </p>
        <p className="text-[11px] font-medium text-[#6B788B]">
          A little connection can go a long way.
        </p>
      </div>
    </div>
  );
}
