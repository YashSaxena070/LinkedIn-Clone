import { apiClient } from '@/lib/axios';
import type { CreatePostPayload, PostCreateRequestDto, PostDto } from '@/types/post.types';

export const postsService = {
  /**
   * Gateway route: /api/v1/posts/** -> StripPrefix=2 + AuthenticationFilter -> posts-service (/posts/core)
   * Backend PostController expects multipart/form-data with:
   * - @RequestPart("post") PostCreateRequestDto (application/json)
   * - @RequestPart("file") MultipartFile
   */
  async createPost(payload: CreatePostPayload): Promise<PostDto> {
    const formData = new FormData();
    const postPayload: PostCreateRequestDto = { content: payload.content };
    formData.append(
      'post',
      new Blob([JSON.stringify(postPayload)], { type: 'application/json' })
    );
    formData.append('file', payload.file);

    const { data } = await apiClient.post<PostDto>('/posts/core', formData);
    return data;
  },

  /**
   * GET /api/v1/posts/core/{postId}
   */
  async getPostById(postId: number): Promise<PostDto> {
    const { data } = await apiClient.get<PostDto>(`/posts/core/${postId}`);
    return data;
  },

  /**
   * GET /api/v1/posts/core/users/{userId}/allPosts
   */
  async getAllPostsOfUser(userId: number): Promise<PostDto[]> {
    const { data } = await apiClient.get<PostDto[]>(`/posts/core/users/${userId}/allPosts`);
    return Array.isArray(data) ? data : [];
  },

  /**
   * GET /api/v1/posts/core/search?q=
   */
  async searchPosts(query: string): Promise<PostDto[]> {
    const { data } = await apiClient.get<PostDto[]>('/posts/core/search', {
      params: { q: query.trim() },
    });
    return Array.isArray(data) ? data : [];
  },

  /**
   * POST /api/v1/posts/likes/{postId} -> 204 No Content
   */
  async likePost(postId: number): Promise<void> {
    await apiClient.post(`/posts/likes/${postId}`);
  },

  /**
   * DELETE /api/v1/posts/likes/{postId} -> 204 No Content
   */
  async unlikePost(postId: number): Promise<void> {
    await apiClient.delete(`/posts/likes/${postId}`);
  },
};

