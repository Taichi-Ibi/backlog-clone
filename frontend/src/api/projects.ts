import client from './client';
import type { Project } from '../types';

export const getProjects = async (): Promise<Project[]> => {
  const response = await client.get<Project[]>('/api/projects');
  return response.data;
};

export const getProject = async (id: number): Promise<Project> => {
  const response = await client.get<Project>(`/api/projects/${id}`);
  return response.data;
};

export const createProject = async (data: { name: string; key: string; description?: string }): Promise<Project> => {
  const response = await client.post<Project>('/api/projects', data);
  return response.data;
};

export const updateProject = async (id: number, data: { name?: string; description?: string }): Promise<Project> => {
  const response = await client.put<Project>(`/api/projects/${id}`, data);
  return response.data;
};

export const deleteProject = async (id: number): Promise<void> => {
  await client.delete(`/api/projects/${id}`);
};
