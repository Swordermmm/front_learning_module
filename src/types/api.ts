export type AllowedAction =
  | 'createCycle'
  | 'openCycle'
  | 'editSettings'
  | 'editEntries'
  | 'checkReadiness'
  | 'start'
  | 'openReview'
  | 'viewEntry'
  | 'uploadFile'
  | 'submitVersion'
  | 'viewPdf'
  | 'viewReview'
  | 'completeReview'
  | 'openRework'
  | 'close'
  | 'viewResult'
  | 'publishRemark'
  | 'clarifyRemark'
  | 'getAssignees'
  | 'acceptRemark'
  | 'submitAttempt'
  | 'confirmAttempt'
  | 'returnAttempt'
  | 'disputeRemark'
  | 'resolveDispute'
  | 'reassignTask'
  | 'withdrawRemark'
  | 'replaceAssignment'
  | 'extendDeadline'
  | 'addException'
  | 'closeWithExceptions'
  | 'cancel';

export type ArtifactState = 'checking' | 'ready' | 'quarantined' | 'failed';
export type AssignmentRole = 'coordinator' | 'reviewer';
export type AttemptState = 'pending' | 'confirmed' | 'returned';
export type CourseRole = 'teacher' | 'student';
export type CycleState =
  | 'draft'
  | 'submission'
  | 'review'
  | 'rework'
  | 'completed'
  | 'completedWithExceptions'
  | 'cancelled';
export type DisputeDecision = 'accept' | 'reject';
export type IssueTarget = 'work' | 'review' | 'remark' | null;
export type NotificationTarget = 'cycle' | 'entry' | 'remark' | 'result';
export type RemarkState =
  | 'new'
  | 'accepted'
  | 'disputed'
  | 'inReview'
  | 'confirmed'
  | 'rejected'
  | 'excluded';
export type ReviewState =
  | 'notStarted'
  | 'open'
  | 'completed'
  | 'completedWithoutRemarks'
  | 'excluded'
  | 'cancelled';
export type Role = 'teacher' | 'member' | 'coordinator' | 'reviewer' | 'assignee';
export type Transition = 'start' | 'openReview' | 'openRework' | 'close' | 'closeWithExceptions';

export interface UserInfo {
  id: string;
  displayName: string;
}

export interface TeamInfo {
  id: string;
  name: string;
}

export interface CourseInfo {
  id: string;
  title: string;
  timezone: string;
  term: string;
}

export interface AssignmentRef {
  id: string;
  title: string;
  number: string;
}

export interface CycleRef {
  id: string;
  state: CycleState;
  version: number;
}

export interface Deadlines {
  submissionDueAt: string;
  reviewDueAt: string;
  reworkDueAt: string;
}

export interface Criterion {
  id: string;
  position: number;
  title: string;
  description: string | null;
}

export interface CriterionInput {
  position: number;
  title: string;
  description?: string | null;
}

export interface Counts {
  teams: number;
  submitted: number;
  reviewsCompleted: number;
  remarks: number;
  open: number;
  confirmed: number;
  rejected: number;
  exceptions: number;
}

export interface Candidate {
  user: UserInfo;
  team: TeamInfo;
  eligible: boolean;
  reasonCode: string | null;
}

export interface TeamOptions {
  teams: TeamInfo[];
  coordinators: Candidate[];
  reviewers: Candidate[];
}

export interface EntrySummary {
  id: string;
  version: number;
  team: TeamInfo;
  coordinator: UserInfo;
  reviewer: UserInfo | null;
  reviewerTeam: TeamInfo | null;
  assignmentReason: string | null;
  roles: Role[];
  reviewVersionId: string | null;
  latestVersionNumber: number | null;
  reviewState: ReviewState;
  remarkCount: number;
  workExcluded: boolean;
  reviewCompletedBy: UserInfo | null;
  allowedActions: AllowedAction[];
}

export interface EntryInput {
  teamId: string;
  coordinatorId: string;
  reviewerId: string;
  reason: string;
}

export interface UpdateEntries {
  expectedVersion: number;
  entries: EntryInput[];
}

export interface ReplacementInput {
  expectedVersion: number;
  role: AssignmentRole;
  userId: string;
  reason: string;
}

export interface ReplacementInfo {
  version: number;
  role: AssignmentRole;
  previous: UserInfo;
  current: UserInfo;
  teacher: UserInfo;
  endedAt: string;
  reason: string;
}

export interface WorkVersionInfo {
  id: string;
  number: number;
  filename: string;
  sizeBytes: number;
  mediaType: string;
  submittedAt: string;
  author: UserInfo;
  isReviewVersion: boolean;
}

export interface RemarkSummary {
  id: string;
  number: number;
  state: RemarkState;
  criterion: Criterion;
  problem: string;
  assignee: UserInfo | null;
  dueAt: string | null;
  isOverdue: boolean;
  taskActive: boolean;
}

export interface Entry {
  entry: EntrySummary;
  cycle: CycleRef;
  assignment: AssignmentRef;
  deadlines: Deadlines;
  versions: WorkVersionInfo[];
  remarks: RemarkSummary[];
  replacements: ReplacementInfo[];
}

export interface ArtifactInfo {
  id: string;
  filename: string;
  sizeBytes: number;
  mediaType: string;
  state: ArtifactState;
  errorCode: string | null;
}

export interface Clarification {
  id: string;
  author: UserInfo;
  text: string;
  createdAt: string;
}

export interface DisputeInfo {
  author: UserInfo;
  reason: string;
  createdAt: string;
}

export interface ResolutionInfo {
  decision: DisputeDecision;
  teacher: UserInfo;
  reason: string;
  createdAt: string;
  assigneeId: string | null;
  dueAt: string | null;
}

export interface WithdrawalInfo {
  teacher: UserInfo;
  reason: string;
  createdAt: string;
}

export interface RemarkTaskInfo {
  id: string;
  assignee: UserInfo;
  dueAt: string;
  createdAt: string;
  isOverdue: boolean;
  createdBy: string;
  originalAssignee: UserInfo;
  originalDueAt: string;
  isActive: boolean;
}

export interface TaskChange {
  version: number;
  author: UserInfo;
  reason: string;
  previousAssignee: UserInfo;
  assignee: UserInfo;
  previousDueAt: string;
  dueAt: string;
  createdAt: string;
}

export interface AttemptInfo {
  id: string;
  number: number;
  workVersionId: string;
  versionNumber: number;
  location: string;
  author: UserInfo;
  submittedAt: string;
  state: AttemptState;
  reviewer: UserInfo | null;
  decidedAt: string | null;
  returnReason: string | null;
}

export interface RemarkCard {
  remark: RemarkSummary;
  version: number;
  entry: EntrySummary;
  cycle: CycleRef;
  reviewVersionId: string;
  author: UserInfo;
  justification: string;
  publishedAt: string;
  clarifications: Clarification[];
  dispute: DisputeInfo | null;
  resolution: ResolutionInfo | null;
  withdrawal: WithdrawalInfo | null;
  task: RemarkTaskInfo | null;
  taskChanges: TaskChange[];
  availableVersions: WorkVersionInfo[];
  attempts: AttemptInfo[];
  allowedActions: AllowedAction[];
}

export interface AssigneeOptions {
  remarkId: string;
  version: number;
  assignees: UserInfo[];
  reworkDueAt: string;
}

export interface Review {
  entry: EntrySummary;
  cycle: CycleRef;
  deadlines: Deadlines;
  criteria: Criterion[];
  reviewVersion: WorkVersionInfo;
  remarks: RemarkSummary[];
  completedAt: string | null;
  noRemarks: boolean | null;
}

export interface Settings {
  cycle: CycleRef;
  course: CourseInfo;
  assignment: AssignmentRef;
  deadlines: Deadlines;
  criteria: Criterion[];
  entries: EntrySummary[];
  allowedActions: AllowedAction[];
}

export interface SettingsInput {
  deadlines: Deadlines;
  criteria: CriterionInput[];
}

export interface UpdateSettings {
  expectedVersion: number;
  deadlines: Deadlines;
  criteria: CriterionInput[];
}

export interface DeadlineExtension {
  version: number;
  stage: CycleState;
  previousDueAt: string;
  dueAt: string;
  teacher: UserInfo;
  reason: string;
  createdAt: string;
}

export interface Cycle {
  id: string;
  state: CycleState;
  version: number;
  course: CourseInfo;
  assignment: AssignmentRef;
  deadlines: Deadlines;
  criteria: Criterion[];
  entries: EntrySummary[];
  counts: Counts;
  nextDueAt: string | null;
  extensions: DeadlineExtension[];
  allowedActions: AllowedAction[];
}

export interface CycleListItem {
  cycle: CycleRef;
  assignment: AssignmentRef;
  roles: Role[];
  nextDueAt: string | null;
  allowedActions: AllowedAction[];
}

export interface MyCycles {
  course: CourseInfo;
  items: CycleListItem[];
  availableAssignments: AssignmentRef[];
}

export interface CourseAccess {
  course: CourseInfo;
  courseRole: CourseRole;
  teams: TeamInfo[];
}

export interface Me {
  user: UserInfo;
  courses: CourseAccess[];
}

export interface AssignmentCard {
  assignment: AssignmentRef;
  course: CourseInfo;
  format: string;
  expectedResult: string;
  teams: TeamInfo[];
  cycle: CycleRef | null;
  allowedActions: AllowedAction[];
}

export interface QueueEntry {
  entry: EntrySummary;
  completedAt: string | null;
  noRemarks: boolean | null;
  remarks: RemarkSummary[];
}

export interface CycleQueue {
  cycle: CycleRef;
  deadlines: Deadlines;
  nextDueAt: string | null;
  entries: QueueEntry[];
}

export interface HistoryItem {
  id: string;
  createdAt: string;
  actor: UserInfo | null;
  action: string;
  entryId: string | null;
  team: TeamInfo | null;
  remarkId: string | null;
  remarkNumber: number | null;
  fromState: string | null;
  toState: string | null;
  reason: string | null;
  text?: string | null;
  workVersionId?: string | null;
  versionNumber?: number | null;
  noRemarks?: boolean | null;
  attemptId?: string | null;
  decision?: DisputeDecision | null;
  exceptionTarget?: IssueTarget;
  role?: AssignmentRole | null;
  previousUser?: UserInfo | null;
  currentUser?: UserInfo | null;
  stage?: CycleState | null;
  previousDueAt?: string | null;
  dueAt?: string | null;
}

export interface CycleHistory {
  cycle: CycleRef;
  items: HistoryItem[];
}

export interface Notification {
  id: string;
  createdAt: string;
  actor: UserInfo | null;
  action: string;
  message: string;
  target: NotificationTarget;
  entryId: string | null;
  team: TeamInfo | null;
  remarkId: string | null;
  remarkNumber: number | null;
  workVersionId: string | null;
  attemptId: string | null;
  dueAt: string | null;
}

export interface CycleNotifications {
  cycle: CycleRef;
  items: Notification[];
}

export interface Issue {
  code: string;
  message: string;
  field: string | null;
  targetType: IssueTarget;
  targetId: string | null;
  team: TeamInfo | null;
}

export interface CycleException {
  targetType: IssueTarget;
  targetId: string;
  team: TeamInfo;
  reason: string;
  createdAt: string;
  entryId: string;
  remarkNumber: number | null;
}

export interface OpenRemark {
  remarkId: string;
  version: number;
  entryId: string;
  team: TeamInfo;
  number: number;
  state: RemarkState;
  problem: string;
}

export interface Readiness {
  cycle: CycleRef;
  action: Transition;
  canProceed: boolean;
  blockers: Issue[];
  counts: Counts;
  exceptions: CycleException[];
  openRemarks: OpenRemark[];
  allowedActions: AllowedAction[];
}

export interface CycleResult {
  cycle: CycleRef;
  assignment: AssignmentRef;
  counts: Counts;
  entries: EntrySummary[];
  exceptions: CycleException[];
  closedAt: string | null;
  cancellationReason: string | null;
  allowedActions: AllowedAction[];
}

export interface AuthResponse {
  tokenType: string;
  accessToken: string;
  expiresAt: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  displayName: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface ApiError {
  code: string;
  message: string;
  traceId: string;
  errors?: Record<string, string[]> | null;
  currentVersion?: number | null;
  existingCycleId?: string | null;
  blockers?: Issue[] | null;
}

export interface AcceptRemarkInput {
  expectedVersion: number;
  assigneeId: string;
  dueAt: string;
}

export interface AddExceptionInput {
  expectedVersion: number;
  targetType: IssueTarget;
  targetId: string;
  reason: string;
}

export interface CancelInput {
  expectedVersion: number;
  reason: string;
}

export interface ClarificationInput {
  expectedVersion: number;
  text: string;
}

export interface CloseInput {
  expectedVersion: number;
}

export interface RemarkExceptionInput {
  remarkId: string;
  expectedVersion: number;
  reason: string;
}

export interface CloseWithExceptionsInput {
  expectedVersion: number;
  exceptions: RemarkExceptionInput[];
}

export interface CompleteReviewInput {
  expectedVersion: number;
  noRemarks?: boolean | null;
}

export interface ConfirmAttemptInput {
  expectedVersion: number;
}

export interface DisputeInput {
  expectedVersion: number;
  reason: string;
}

export interface ExtendDeadlineInput {
  expectedVersion: number;
  dueAt: string;
  reason: string;
}

export interface OpenReviewInput {
  expectedVersion: number;
}

export interface OpenReworkInput {
  expectedVersion: number;
}

export interface PublishRemarkInput {
  expectedVersion: number;
  criterionId: string;
  problem: string;
  justification: string;
}

export interface ReassignInput {
  expectedVersion: number;
  reason: string;
  assigneeId?: string | null;
  dueAt?: string | null;
}

export interface ResolveInput {
  expectedVersion: number;
  decision: DisputeDecision;
  reason: string;
  assigneeId?: string | null;
  dueAt?: string | null;
}

export interface ReturnAttemptInput {
  expectedVersion: number;
  reason: string;
}

export interface StartInput {
  expectedVersion: number;
}

export interface SubmitAttemptInput {
  expectedVersion: number;
  workVersionId: string;
  location: string;
}

export interface SubmittedAttempt {
  id: string;
  remarkId: string;
  version: number;
  workVersionId: string;
  location: string;
  submittedAt: string;
}

export interface SubmitVersionInput {
  expectedVersion: number;
  artifactId: string;
}

export interface WithdrawInput {
  expectedVersion: number;
  reason: string;
}
