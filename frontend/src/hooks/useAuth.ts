import { useMutation } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { parseApiError } from '@/lib/error';
import { queryClient } from '@/lib/queryClient';
import { authService } from '@/services/auth.service';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  cacheUserIdentity,
  clearSession,
  setSession,
} from '@/store/slices/authSlice';
import type { LoginRequestDto, SignupRequestDto } from '@/types/auth.types';

export function useAuth() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const auth = useAppSelector((state) => state.auth);

  const likedPostIds = auth.user
    ? auth.likedPostIdsByUser[String(auth.user.id)] || []
    : [];

  const loginMutation = useMutation({
    mutationFn: (payload: LoginRequestDto) => authService.login(payload),
    onSuccess: (token) => {
      dispatch(setSession({ token }));
      queryClient.clear();
      toast.success('Welcome back!');
      navigate('/', { replace: true });
    },
    onError: (error) => {
      toast.error(parseApiError(error).message);
    },
  });

  const signupMutation = useMutation({
    mutationFn: (payload: SignupRequestDto) => authService.signup(payload),
    onSuccess: (userDto) => {
      dispatch(
        cacheUserIdentity({
          userId: userDto.id,
          email: userDto.email,
          name: userDto.name,
        })
      );
      toast.success(`Account created for ${userDto.name}. Please sign in.`);
      navigate('/login', {
        replace: true,
        state: { email: userDto.email, justSignedUp: true },
      });
    },
    onError: (error) => {
      toast.error(parseApiError(error).message);
    },
  });

  const logout = useCallback(() => {
    dispatch(clearSession());
    queryClient.clear();
    toast.success('Signed out cleanly');
    navigate('/login', { replace: true });
  }, [dispatch, navigate]);

  return {
    token: auth.token,
    user: auth.user,
    isAuthenticated: auth.isAuthenticated,
    namesById: auth.namesById,
    likedPostIds,
    loginMutation,
    signupMutation,
    logout,
  };
}

