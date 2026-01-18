export interface User {
  id: number;
  email: string;
  username: string;
  created_at: string;
}

export interface Project {
  id: number;
  name: string;
  key: string;
  description: string | null;
  owner_id: number;
  owner: User;
  created_at: string;
  updated_at: string | null;
}

export type IssueStatus = 'open' | 'in_progress' | 'resolved' | 'closed';
export type IssueType = 'bug' | 'task' | 'feature' | 'request';
export type IssuePriority = 'low' | 'medium' | 'high' | 'critical';

export interface Issue {
  id: number;
  title: string;
  description: string | null;
  status: IssueStatus;
  issue_type: IssueType;
  priority: IssuePriority;
  project_id: number;
  assignee_id: number | null;
  assignee: User | null;
  creator_id: number;
  creator: User;
  created_at: string;
  updated_at: string | null;
}

export interface Comment {
  id: number;
  content: string;
  issue_id: number;
  author_id: number;
  author: User;
  created_at: string;
  updated_at: string | null;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
}
