import client from './client';
import type { User } from '../types';

export const getUsers = async (): Promise<User[]> => {
  const response = await client.get<User[]>('/api/users');
  return response.data;
};
