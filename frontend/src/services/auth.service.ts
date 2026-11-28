import { apiClient } from '@/lib/axios';
import type { LoginRequestDto, SignupRequestDto, UserDto } from '@/types/auth.types';

export const authService = {
  /**
   * Gateway route: /api/v1/users/** -> StripPrefix=2 -> user-service (/users/auth/signup)
   */
  async signup(payload: SignupRequestDto): Promise<UserDto> {
    const { data } = await apiClient.post<UserDto>('/users/auth/signup', payload);
    return data;
  },

  /**
   * Gateway route: /api/v1/users/** -> StripPrefix=2 -> user-service (/users/auth/login)
   * Note: Backend UserController returns ResponseEntity<String> (plain text JWT token).
   */
  async login(payload: LoginRequestDto): Promise<string> {
    const { data } = await apiClient.post<string>('/users/auth/login', payload, {
      responseType: 'text',
    });
    return typeof data === 'string' ? data.trim() : String(data);
  },
};

