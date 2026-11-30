import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { ErrorBanner } from '@/components/common/ErrorBanner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { parseApiError } from '@/lib/error';

const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters.')
    .max(80, 'Name cannot exceed 80 characters.'),
  email: z.string().trim().email('Enter a valid email address.'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters.')
    .max(100, 'Password cannot exceed 100 characters.'),
});

type SignupFormValues = z.infer<typeof signupSchema>;

export function SignupPage() {
  const { signupMutation } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  });

  const onSubmit = (values: SignupFormValues) => {
    signupMutation.mutate(values);
  };

  return (
    <div className="space-y-3">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#1766DF]">
          GET STARTED
        </p>
        <h2 className="mt-0.5 text-[24px] xl:text-[28px] font-semibold leading-[1.15] tracking-tight text-[#17283F]">
          Create your
          <br />
          LinkSphere account.
        </h2>
        <p className="mt-1 text-[12.5px] text-[#6B788B]">
          Build your network and share moments with colleagues.
        </p>
      </div>

      {signupMutation.isError && (
        <ErrorBanner
          title="Registration failed"
          message={parseApiError(signupMutation.error).message}
        />
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-2.5" noValidate>
        <div className="space-y-1">
          <Label htmlFor="signup-name" className="text-[12px] font-semibold text-[#17283F]">
            Full name
          </Label>
          <Input
            id="signup-name"
            type="text"
            autoComplete="name"
            placeholder="Alex Rivera"
            className="h-10 px-3.5 text-[13.5px]"
            {...register('name')}
          />
          {errors.name && (
            <p className="text-xs font-medium text-[#B8443D]">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <Label htmlFor="signup-email" className="text-[12px] font-semibold text-[#17283F]">
            Email address
          </Label>
          <Input
            id="signup-email"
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
          <Label htmlFor="signup-password" className="text-[12px] font-semibold text-[#17283F]">
            Password (6+ characters)
          </Label>
          <div className="relative">
            <Input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Create a secure password"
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

        <Button
          type="submit"
          size="lg"
          className="w-full h-10 rounded-[10px] text-[13.5px] font-semibold mt-0.5"
          disabled={signupMutation.isPending}
        >
          {signupMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating account...
            </>
          ) : (
            <>
              Agree &amp; Join
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      <div className="space-y-1 pt-0.5 text-center">
        <p className="text-[12.5px] text-[#6B788B]">
          Already on LinkSphere?{' '}
          <Link to="/login" className="font-semibold text-[#1766DF] hover:underline">
            Sign in
          </Link>
        </p>
        <p className="text-[11px] font-medium text-[#6B788B]">
          A little connection can go a long way.
        </p>
      </div>
    </div>
  );
}
