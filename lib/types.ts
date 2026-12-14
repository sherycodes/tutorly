import { ReactNode } from 'react';
import { Enums, Tables } from './database.types';
import { CompanionFilters, CompanionInput } from './validations';

export type FieldErrors = Record<string, string[]>;

export type ActionState =
  | {
      error?: string;
      code?: string;
      message?: string;
      fieldErrors?: FieldErrors;
      upgrade?: boolean;
    }
  | undefined;

export type CompanionScope = 'all' | 'mine' | 'bookmarked';

export type Companion = Tables<'companions'>;

export type CallStatus = 'idle' | 'connecting' | 'active' | 'ended';

export type Plan = 'free' | 'pro';

export type UsagePeriod = {
  plan: Plan;
  start: string;
  resetsAt: string;
};

export type TranscriptLine = {
  role: 'user' | 'assistant';
  text: string;
};

export interface VapiMessage {
  type?: string;
  transcriptType?: string;
  role?: TranscriptLine['role'];
  transcript?: string;
}

export interface LogoProps {
  showText?: boolean;
  className?: string;
}

export interface AuthHeaderProps {
  title: string;
  description?: React.ReactNode;
  icon?: React.ReactNode;
}

export interface CheckEmailProps {
  email: string;
  onUseDifferentEmail: () => void;
}

export interface CompanionFormProps {
  action: (values: CompanionInput) => Promise<ActionState>;
  defaultValues?: CompanionInput;
  submitLabel: string;
  submittingLabel: string;
}

export interface CompanionsViewProps {
  title: string;
  description: string;
  scope: CompanionScope;
  basePath: string;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export interface CompanionsListProps {
  filters: CompanionFilters;
  scope: CompanionScope;
  basePath: string;
}

export interface SessionRoomProps {
  companionId: string;
  companionName: string;
  subject: Tables<'companions'>['subject'];
  topic: string;
  remainingMinutes: number;
  plan: Plan;
  resetDate: string;
}

export interface DocumentRow {
  id: string;
  name: string;
  created_at: string;
  storage_path: string | null;
  file_size: number | null;
  sectionCount: number;
}

export interface ConfirmDeleteButtonProps {
  action: () => Promise<ActionState>;
  title: string;
  description: string;
  label: string;
  variant?: 'destructive' | 'ghost';
}

export interface FileDropzoneProps {
  accept: string;
  hint: string;
  file?: File;
  disabled?: boolean;
  onFileSelect: (file: File) => void;
  onClear: () => void;
}

export interface ToolCall {
  id: string;
  function?: {
    name?: string;
    arguments?: string | Record<string, unknown>;
  };
}

export interface ToolResult {
  toolCallId: string;
  result: string;
}

export interface SummarizeSessionProps {
  companionName: string;
  subject: string;
  lines: TranscriptLine[];
}

export interface Session {
  endedAt: string | null;
  durationSeconds: number;
  status: Enums<'session_status'>;
  summary: string | null;
  transcript: TranscriptLine[];
}

export interface PlanCardProps {
  plan: Plan;
  isCurrent: boolean;
  children?: ReactNode;
}

export interface SavedDocumentProps {
  companionId: string;
  name: string;
  text: string;
  storagePath?: string;
  fileSize?: number;
}

export interface UserMenuProps {
  name: string;
  email?: string;
  avatarUrl?: string;
}
