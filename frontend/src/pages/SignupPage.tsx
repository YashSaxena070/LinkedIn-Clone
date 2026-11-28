import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { Loader2, UserPlus } from 'lucide-react';
import { z } from 'zod';
import { ErrorBanner } from '@/components/common/ErrorBanner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
    <Card className="shadow-md border-black/[0.08]">
      <CardHeader className="space-y-1.5 pb-4">
        <CardTitle className="text-2xl font-bold tracking-tight">Create your account</CardTitle>
        <CardDescription>
          Make the most of your professional network.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {signupMutation.isError && (
          <ErrorBanner
            title="Registration failed"
            message={parseApiError(signupMutation.error).message}
          />
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="signup-name">Full name</Label>
            <Input
              id="signup-name"
              type="text"
              autoComplete="name"
              placeholder="Alex Rivera"
              {...register('name')}
            />
            {errors.name && (
              <p className="text-xs font-medium text-[#CC1016]">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="signup-email">Email</Label>
            <Input
              id="signup-email"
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
            <Label htmlFor="signup-password">Password (6+ characters)</Label>
            <Input
              id="signup-password"
              type="password"
              autoComplete="new-password"
              placeholder="Create a secure password"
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
            disabled={signupMutation.isPending}
          >
            {signupMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating account...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                Agree &amp; Join
              </>
            )}
          </Button>
        </form>

        <div className="pt-2 text-center text-sm text-[#5E5E5E]">
          Already on LinkSphere?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#0A66C2] hover:text-[#004182] hover:underline"
          >
            Sign in
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

