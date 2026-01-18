import client from './client';
import type { User, AuthResponse } from '../types';

export const login = async (email: string, password: string): Promise<AuthResponse> => {
  const formData = new URLSearchParams();
  formData.append('username', email);
  formData.append('password', password);
  
  const response = await client.post<AuthResponse>('/api/auth/login', formData, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });
  return response.data;
};

export const register = async (email: string, username: string, password: string): Promise<User> => {
  const response = await client.post<User>('/api/auth/register', {
    email,
    username,
    password,
  });
  return response.data;
};

export const getCurrentUser = async (): Promise<User> => {
  const response = await client.get<User>('/api/auth/me');
  return response.data;
};
