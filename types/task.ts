export interface TaskCard {
  id: string;
  content: string;
  status_column: "tasks" | "waiting" | "doing" | "done";
  tag: string | null;
  parentId?: string | null;
  isCollapsed?: boolean;
  position?: number;
  archived?: boolean;
  client_visible?: boolean;
  waiting_on_client?: boolean;
  needs_client_input?: boolean;
  client_request_type?: ClientRequestType | string | null;
  client_request_instructions?: string | null;
  client_response?: string | null;
  client_response_status?: string | null;
  client_responded_at?: string | null;
  client_requested_at?: string | null;
  google_drive_links?: string[];
  due_date?: string | null;
  is_milestone?: boolean;
  user_id?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Column {
  id: "tasks" | "waiting" | "doing" | "done";
  title: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

export interface TagConfig {
  label: string;
  color: string;
  textColor: string;
  bgColor: string;
}

export type TagConfigMap = {
  [key: string]: TagConfig;
};

export const CLIENT_REQUEST_TYPES = [
  { value: "approval", label: "Approval" },
  { value: "file_upload", label: "File upload" },
  { value: "text_content", label: "Text/content" },
  { value: "decision", label: "Decision" },
  { value: "payment_confirmation", label: "Payment confirmation" },
  { value: "general_feedback", label: "General feedback" },
] as const;

export type ClientRequestType = (typeof CLIENT_REQUEST_TYPES)[number]["value"];

export const DEFAULT_CLIENT_REQUEST_TYPE: ClientRequestType = "general_feedback";

export function getClientRequestTypeLabel(type?: string | null) {
  return (
    CLIENT_REQUEST_TYPES.find((requestType) => requestType.value === type)
      ?.label || "General feedback"
  );
}
