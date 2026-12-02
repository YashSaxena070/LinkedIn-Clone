import { apiClient } from '@/lib/axios';
import type { Person } from '@/types/connection.types';

export const usersService = {
  /**
   * Gateway route: /api/v1/users/core/search -> StripPrefix=2 + AuthenticationFilter -> user-service (/users/core/search)
   */
  async searchMembers(query: string): Promise<Person[]> {
    const { data } = await apiClient.get<Person[]>('/users/core/search', {
      params: { q: query.trim() },
    });
    return Array.isArray(data) ? data : [];
  },

  /**
   * Gateway route: /api/v1/users/core/{userId} -> StripPrefix=2 + AuthenticationFilter -> user-service (/users/core/{userId})
   */
  async getMemberById(userId: number): Promise<Person> {
    const { data } = await apiClient.get<Person>(`/users/core/${userId}`);
    return data;
  },
};

