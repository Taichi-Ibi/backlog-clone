import client from './client';
import type { Comment } from '../types';

export const getComments = async (issueId: number): Promise<Comment[]> => {
  const response = await client.get<Comment[]>(`/api/issues/${issueId}/comments`);
  return response.data;
};

export const createComment = async (issueId: number, content: string): Promise<Comment> => {
  const response = await client.post<Comment>(`/api/issues/${issueId}/comments`, { content });
  return response.data;
};

export const deleteComment = async (id: number): Promise<void> => {
  await client.delete(`/api/comments/${id}`);
};
