import type {
  AcceptRemarkInput,
  AddExceptionInput,
  AssigneeOptions,
  AssignmentCard,
  AuthResponse,
  CancelInput,
  ClarificationInput,
  CloseInput,
  CloseWithExceptionsInput,
  CompleteReviewInput,
  ConfirmAttemptInput,
  Cycle,
  CycleHistory,
  CycleNotifications,
  CycleQueue,
  CycleResult,
  DisputeInput,
  Entry,
  ExtendDeadlineInput,
  LoginInput,
  Me,
  MyCycles,
  OpenReviewInput,
  OpenReworkInput,
  PublishRemarkInput,
  Readiness,
  ReassignInput,
  RegisterInput,
  RemarkCard,
  ReplacementInput,
  ResolveInput,
  ReturnAttemptInput,
  Review,
  Settings,
  SettingsInput,
  StartInput,
  SubmitAttemptInput,
  SubmitVersionInput,
  SubmittedAttempt,
  TeamOptions,
  Transition,
  UpdateEntries,
  UpdateSettings,
  WithdrawInput,
  ArtifactInfo,
} from "@/types/api";
import { newIdempotencyKey, request, requestBlob, setSession, clearSession } from "./client";

export const register = async (body: RegisterInput) => {
  const session = await request<AuthResponse>("/auth/register", { method: "POST", body, skipAuth: true });
  setSession(session);
  return session;
};

export const login = async (body: LoginInput) => {
  const session = await request<AuthResponse>("/auth/login", { method: "POST", body, skipAuth: true });
  setSession(session);
  return session;
};

export const logout = async () => {
  await request<void>("/auth/logout", { method: "POST", body: {} });
  clearSession();
};

export const getMe = () => request<Me>("/me");

export const getTeamOptions = (courseId: string, authorTeamId?: string) =>
  request<TeamOptions>(`/courses/${courseId}/teams`, { query: { authorTeamId } });

export const getAssignment = (assignmentId: string) => request<AssignmentCard>(`/assignments/${assignmentId}`);

export const createCycle = (assignmentId: string, body: SettingsInput) =>
  request<Settings>(`/assignments/${assignmentId}/cycles`, { method: "POST", body });

export const getMyCycles = (courseId: string) => request<MyCycles>("/cycles", { query: { courseId } });

export const getCycle = (cycleId: string) => request<Cycle>(`/cycles/${cycleId}`);

export interface QueueFilters {
  state?: string;
  reviewState?: string;
  teamId?: string;
  overdue?: boolean;
}

export const getCycleQueue = (cycleId: string, filters: QueueFilters = {}) =>
  request<CycleQueue>(`/cycles/${cycleId}/queue`, { query: { ...filters } });

export const getCycleHistory = (cycleId: string, target?: { entryId?: string; remarkId?: string }) =>
  request<CycleHistory>(`/cycles/${cycleId}/history`, { query: { ...target } });

export const getCycleNotifications = (cycleId: string) =>
  request<CycleNotifications>(`/cycles/${cycleId}/notifications`);

export const getCycleResult = (cycleId: string) => request<CycleResult>(`/cycles/${cycleId}/result`);

export const getSettings = (cycleId: string) => request<Settings>(`/cycles/${cycleId}/settings`);

export const updateSettings = (cycleId: string, body: UpdateSettings) =>
  request<Settings>(`/cycles/${cycleId}/settings`, { method: "PUT", body });

export const replaceEntries = (cycleId: string, body: UpdateEntries) =>
  request<Settings>(`/cycles/${cycleId}/entries`, { method: "PUT", body });

export const extendDeadline = (cycleId: string, body: ExtendDeadlineInput) =>
  request<Cycle>(`/cycles/${cycleId}/extensions`, { method: "POST", body });

export const checkReadiness = (cycleId: string, action: Transition) =>
  request<Readiness>(`/cycles/${cycleId}/readiness`, { query: { action } });

export const addException = (cycleId: string, body: AddExceptionInput) =>
  request<Readiness>(`/cycles/${cycleId}/exceptions`, { method: "POST", body });

export const startCycle = (cycleId: string, body: StartInput) =>
  request<Cycle>(`/cycles/${cycleId}/start`, { method: "POST", body });

export const openReview = (cycleId: string, body: OpenReviewInput) =>
  request<Cycle>(`/cycles/${cycleId}/open-review`, { method: "POST", body });

export const openRework = (cycleId: string, body: OpenReworkInput) =>
  request<Cycle>(`/cycles/${cycleId}/open-rework`, { method: "POST", body });

export const closeCycle = (cycleId: string, body: CloseInput) =>
  request<Cycle>(`/cycles/${cycleId}/close`, { method: "POST", body });

export const closeWithExceptions = (cycleId: string, body: CloseWithExceptionsInput) =>
  request<Cycle>(`/cycles/${cycleId}/close-with-exceptions`, { method: "POST", body });

export const cancelCycle = (cycleId: string, body: CancelInput) =>
  request<Cycle>(`/cycles/${cycleId}/cancel`, { method: "POST", body });

export const getEntry = (entryId: string) => request<Entry>(`/entries/${entryId}`);

export const replaceAssignment = (entryId: string, body: ReplacementInput) =>
  request<Entry>(`/entries/${entryId}/replacements`, { method: "POST", body });

export const uploadArtifact = (entryId: string, file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  return request<ArtifactInfo>(`/entries/${entryId}/artifacts`, { method: "POST", formData });
};

export const getArtifact = (artifactId: string) => request<ArtifactInfo>(`/artifacts/${artifactId}`);

export const submitVersion = (entryId: string, body: SubmitVersionInput, idempotencyKey = newIdempotencyKey()) =>
  request<Entry>(`/entries/${entryId}/versions`, { method: "POST", body, idempotencyKey });

export const getVersionFile = (versionId: string) => requestBlob(`/versions/${versionId}/file`);

export const getReview = (entryId: string) => request<Review>(`/entries/${entryId}/review`);

export const completeReview = (entryId: string, body: CompleteReviewInput) =>
  request<Review>(`/entries/${entryId}/review/complete`, { method: "POST", body });

export const publishRemark = (entryId: string, body: PublishRemarkInput, idempotencyKey = newIdempotencyKey()) =>
  request<RemarkCard>(`/entries/${entryId}/remarks`, { method: "POST", body, idempotencyKey });

export const getRemark = (remarkId: string) => request<RemarkCard>(`/remarks/${remarkId}`);

export const clarifyRemark = (remarkId: string, body: ClarificationInput) =>
  request<RemarkCard>(`/remarks/${remarkId}/clarifications`, { method: "POST", body });

export const withdrawRemark = (remarkId: string, body: WithdrawInput) =>
  request<RemarkCard>(`/remarks/${remarkId}/withdraw`, { method: "POST", body });

export const getAssignees = (remarkId: string) => request<AssigneeOptions>(`/remarks/${remarkId}/assignees`);

export const acceptRemark = (remarkId: string, body: AcceptRemarkInput) =>
  request<RemarkCard>(`/remarks/${remarkId}/accept`, { method: "POST", body });

export const reassignTask = (remarkId: string, body: ReassignInput) =>
  request<RemarkCard>(`/remarks/${remarkId}/reassign`, { method: "POST", body });

export const disputeRemark = (remarkId: string, body: DisputeInput) =>
  request<RemarkCard>(`/remarks/${remarkId}/dispute`, { method: "POST", body });

export const resolveDispute = (remarkId: string, body: ResolveInput) =>
  request<RemarkCard>(`/remarks/${remarkId}/resolve`, { method: "POST", body });

export const submitAttempt = (remarkId: string, body: SubmitAttemptInput, idempotencyKey = newIdempotencyKey()) =>
  request<SubmittedAttempt>(`/remarks/${remarkId}/attempts`, { method: "POST", body, idempotencyKey });

export const confirmAttempt = (remarkId: string, attemptId: string, body: ConfirmAttemptInput) =>
  request<RemarkCard>(`/remarks/${remarkId}/attempts/${attemptId}/confirm`, { method: "POST", body });

export const returnAttempt = (remarkId: string, attemptId: string, body: ReturnAttemptInput) =>
  request<RemarkCard>(`/remarks/${remarkId}/attempts/${attemptId}/return`, { method: "POST", body });
