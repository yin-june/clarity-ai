export type MeetingStatus = 'pending' | 'processing' | 'done' | 'failed';
export type ActionItemStatus = 'open' | 'in_progress' | 'done';

export interface User {
  id: string;
  name: string;
  email: string;
  is_active: boolean;
  created_at: string;
}

export interface Summary {
  id: string;
  summary_text: string;
  key_points: string[] | null;
}

export interface ActionItem {
  id: string;
  assignee: string | null;
  task: string;
  deadline: string | null;
  status: ActionItemStatus;
}

export interface Decision {
  id: string;
  decision_text: string;
}

export interface Meeting {
  id: string;
  title: string;
  status: MeetingStatus;
  uploaded_file_url: string | null;
  created_at: string;
  summary?: Summary | null;
  action_items?: ActionItem[];
  decisions?: Decision[];
}

export interface SearchResult {
  meeting: Meeting;
  score: number;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}