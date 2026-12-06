import { CompanionFilters, CompanionInput } from './validations';

export type FieldErrors = Record<string, string[]>;

export type ActionState =
  | {
      error?: string;
      code?: string;
      message?: string;
      fieldErrors?: FieldErrors;
    }
  | undefined;

export type CompanionScope = 'all' | 'mine' | 'bookmarked';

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
