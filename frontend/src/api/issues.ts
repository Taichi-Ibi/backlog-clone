import client from './client';
import type { Issue, IssueStatus, IssueType, IssuePriority } from '../types';

export interface IssueFilters {
  status?: IssueStatus;
  issue_type?: IssueType;
  priority?: IssuePriority;
  assignee_id?: number;
}

export interface CreateIssueData {
  title: string;
  description?: string;
  status?: IssueStatus;
  issue_type?: IssueType;
  priority?: IssuePriority;
  assignee_id?: number;
}

export interface UpdateIssueData {
  title?: string;
  description?: string;
  status?: IssueStatus;
  issue_type?: IssueType;
  priority?: IssuePriority;
  assignee_id?: number;
}

export const getIssues = async (projectId: number, filters?: IssueFilters): Promise<Issue[]> => {
  const params = new URLSearchParams();
  if (filters?.status) params.append('status', filters.status);
  if (filters?.issue_type) params.append('issue_type', filters.issue_type);
  if (filters?.priority) params.append('priority', filters.priority);
  if (filters?.assignee_id) params.append('assignee_id', filters.assignee_id.toString());
  
  const response = await client.get<Issue[]>(`/api/projects/${projectId}/issues?${params.toString()}`);
  return response.data;
};

export const getIssue = async (id: number): Promise<Issue> => {
  const response = await client.get<Issue>(`/api/issues/${id}`);
  return response.data;
};

export const createIssue = async (projectId: number, data: CreateIssueData): Promise<Issue> => {
  const response = await client.post<Issue>(`/api/projects/${projectId}/issues`, data);
  return response.data;
};

export const updateIssue = async (id: number, data: UpdateIssueData): Promise<Issue> => {
  const response = await client.put<Issue>(`/api/issues/${id}`, data);
  return response.data;
};

export const deleteIssue = async (id: number): Promise<void> => {
  await client.delete(`/api/issues/${id}`);
};
