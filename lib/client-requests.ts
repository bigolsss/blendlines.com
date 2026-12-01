import {
  DEFAULT_CLIENT_REQUEST_TYPE,
  type ClientRequestType,
  type TaskCard,
} from "@/types/task";

export type ClientRequestState = "none" | "waiting" | "responded" | "cleared";

export function taskNeedsClientInput(task: Pick<TaskCard, "needs_client_input" | "waiting_on_client">) {
  return Boolean(task.needs_client_input || task.waiting_on_client);
}

export function taskHasClientResponse(
  task: Pick<TaskCard, "client_responded_at" | "client_response">
) {
  return Boolean(task.client_responded_at || task.client_response);
}

export function getClientRequestState(
  task: Pick<
    TaskCard,
    | "needs_client_input"
    | "waiting_on_client"
    | "client_responded_at"
    | "client_response"
  >
): ClientRequestState {
  const needsInput = taskNeedsClientInput(task);
  const hasResponse = taskHasClientResponse(task);

  if (hasResponse && needsInput) return "responded";
  if (hasResponse) return "cleared";
  if (needsInput) return "waiting";
  return "none";
}

export function buildOpenClientRequestUpdates(
  task: Pick<TaskCard, "client_request_type">,
  requestedAt = new Date().toISOString()
): Partial<TaskCard> {
  return {
    needs_client_input: true,
    waiting_on_client: true,
    client_visible: true,
    client_request_type:
      task.client_request_type || (DEFAULT_CLIENT_REQUEST_TYPE as ClientRequestType),
    client_requested_at: requestedAt,
  };
}

export function buildResolvedClientRequestUpdates(): Partial<TaskCard> {
  return {
    needs_client_input: false,
    waiting_on_client: false,
  };
}

export function buildReopenedClientRequestUpdates(
  task: Pick<TaskCard, "client_request_type">,
  requestedAt = new Date().toISOString()
): Partial<TaskCard> {
  return {
    ...buildOpenClientRequestUpdates(task, requestedAt),
    client_response: null,
    client_response_status: null,
    client_responded_at: null,
  };
}
