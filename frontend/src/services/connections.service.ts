import { apiClient } from '@/lib/axios';
import type { Person } from '@/types/connection.types';

export const connectionsService = {
  /**
   * GET /api/v1/connections/core/{userId}/first-degree
   */
  async getFirstDegreeConnections(userId: number): Promise<Person[]> {
    const { data } = await apiClient.get<Person[]>(
      `/connections/core/${userId}/first-degree`
    );
    return Array.isArray(data) ? data : [];
  },

  /**
   * POST /api/v1/connections/core/request/{userId}
   * Sends a connection request from authenticated user (X-User-Id) to target userId.
   */
  async sendConnectionRequest(userId: number): Promise<void> {
    await apiClient.post(`/connections/core/request/${userId}`);
  },

  /**
   * POST /api/v1/connections/core/accept/{userId}
   * Accepts an incoming connection request where path {userId} is the sender's userId.
   */
  async acceptConnectionRequest(senderUserId: number): Promise<void> {
    await apiClient.post(`/connections/core/accept/${senderUserId}`);
  },

  /**
   * POST /api/v1/connections/core/reject/{userId}
   * Rejects an incoming connection request where path {userId} is the sender's userId.
   */
  async rejectConnectionRequest(senderUserId: number): Promise<void> {
    await apiClient.post(`/connections/core/reject/${senderUserId}`);
  },
};

