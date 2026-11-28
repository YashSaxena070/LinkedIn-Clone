/**
 * Matches postsService PostCreateRequestDto
 */
export interface PostCreateRequestDto {
  content: string;
}

/**
 * Matches postsService PostDto
 * Note: Post entity has `imageUrl` stored via uploader-service,
 * while backend PostDto currently exposes id, content, userId, createdAt.
 * imageUrl is typed optionally so UI renders it cleanly whenever returned.
 */
export interface PostDto {
  id: number;
  content: string;
  userId: number;
  createdAt: string;
  imageUrl?: string | null;
}

export interface CreatePostPayload {
  content: string;
  file: File;
}

