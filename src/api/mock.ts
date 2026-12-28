import type {
  AllowedAction,
  ArtifactInfo,
  AssignmentCard,
  AttemptInfo,
  AuthResponse,
  CourseRole,
  Cycle,
  CycleException,
  CycleHistory,
  CycleNotifications,
  CycleQueue,
  CycleResult,
  Entry,
  EntrySummary,
  HistoryItem,
  Me,
  MyCycles,
  Readiness,
  RemarkCard,
  Review,
  Role,
  Settings,
  TeamOptions,
  Transition,
  UserInfo,
} from "@/types/api";
import { ApiRequestError } from "./errors";
import type { RequestOptions } from "./client";

/* eslint-disable @typescript-eslint/no-explicit-any -- mock-слой принимает свободные тела запросов по спеке */

const uid = () => crypto.randomUUID();
const days = (n: number) => new Date(Date.now() + n * 86400000).toISOString();
const SESSION_KEY = "jl_mock_user";

function fail(status: number, code: string, message: string, extra?: object): never {
  throw new ApiRequestError(status, { code, message, traceId: "mock", ...extra });
}

const U: Record<string, UserInfo> = {
  teacher: { id: "00000000-0000-4000-8000-000000000001", displayName: "Елена Орлова" },
  mila: { id: "00000000-0000-4000-8000-000000000007", displayName: "Мила Юдина" },
  oleg: { id: "00000000-0000-4000-8000-000000000008", displayName: "Олег Ким" },
  ivan: { id: "00000000-0000-4000-8000-000000000009", displayName: "Иван Орлов" },
  vera: { id: "00000000-0000-4000-8000-000000000010", displayName: "Вера Смирнова" },
};

const course = {
  id: "00000000-0000-4000-8000-000000000002",
  title: "Проектный практикум",
  timezone: "Asia/Yekaterinburg",
  term: "Осенний семестр",
};
const teamOrbita = { id: "00000000-0000-4000-8000-000000000005", name: "Орбита" };
const teamVektor = { id: "00000000-0000-4000-8000-000000000006", name: "Вектор" };
const assignment3 = { id: "00000000-0000-4000-8000-000000000003", title: "Отчёт об исследовании", number: "03" };
const assignment4 = { id: "00000000-0000-4000-8000-000000000016", title: "Эссе по источникам", number: "04" };

const criteria = [
  { id: "00000000-0000-4000-8000-000000000012", position: 1, title: "Обоснованность выводов", description: "Сопоставить результаты с выводами" },
  { id: "00000000-0000-4000-8000-000000000017", position: 2, title: "Оформление таблиц", description: null },
];

const deadlines = { submissionDueAt: days(-6), reviewDueAt: days(-2), reworkDueAt: days(3) };

interface MockDB {
  users: UserInfo[];
  membership: Record<string, { role: CourseRole; teamIds: string[] }>;
  cycles: Cycle[];
  entries: Entry[];
  remarks: RemarkCard[];
  artifacts: ArtifactInfo[];
  history: HistoryItem[];
  exceptions: CycleException[];
}

const seed = (): MockDB => {
  const v1 = { id: "00000000-0000-4000-8000-000000000021", number: 1, filename: "orbita-v1.pdf", sizeBytes: 245760, mediaType: "application/pdf", submittedAt: days(-7), author: U.mila, isReviewVersion: true };
  const v2 = { id: "00000000-0000-4000-8000-000000000022", number: 2, filename: "orbita-v2.pdf", sizeBytes: 250880, mediaType: "application/pdf", submittedAt: days(-1), author: U.mila, isReviewVersion: false };
  const v1b = { id: "00000000-0000-4000-8000-000000000023", number: 1, filename: "vektor-v1.pdf", sizeBytes: 240640, mediaType: "application/pdf", submittedAt: days(-7), author: U.ivan, isReviewVersion: true };

  const entry13: EntrySummary = {
    id: "00000000-0000-4000-8000-000000000013", version: 4, team: teamOrbita, coordinator: U.mila, reviewer: U.vera, reviewerTeam: teamVektor,
    assignmentReason: "Взаимная проверка", roles: [], reviewVersionId: v1.id, latestVersionNumber: 2, reviewState: "completed", remarkCount: 1,
    workExcluded: false, reviewCompletedBy: U.vera, allowedActions: [],
  };
  const entry14: EntrySummary = {
    id: "00000000-0000-4000-8000-000000000014", version: 2, team: teamVektor, coordinator: U.ivan, reviewer: U.oleg, reviewerTeam: teamOrbita,
    assignmentReason: "Взаимная проверка", roles: [], reviewVersionId: v1b.id, latestVersionNumber: 1, reviewState: "completedWithoutRemarks", remarkCount: 0,
    workExcluded: false, reviewCompletedBy: U.oleg, allowedActions: [],
  };

  const cycle: Cycle = {
    id: "00000000-0000-4000-8000-000000000004", state: "rework", version: 6, course, assignment: assignment3, deadlines, criteria,
    entries: [entry13, entry14],
    counts: { teams: 2, submitted: 2, reviewsCompleted: 2, remarks: 1, open: 1, confirmed: 0, rejected: 0, exceptions: 0 },
    nextDueAt: deadlines.reworkDueAt, extensions: [], allowedActions: [],
  };

  const attempt: AttemptInfo = {
    id: "00000000-0000-4000-8000-000000000031", number: 1, workVersionId: v2.id, versionNumber: 2,
    location: "Страница 4, таблица 2. Добавлено число ответов.", author: U.oleg, submittedAt: days(-1), state: "pending",
    reviewer: null, decidedAt: null, returnReason: null,
  };

  const remark: RemarkCard = {
    remark: { id: "00000000-0000-4000-8000-000000000041", number: 1, state: "inReview", criterion: criteria[0], problem: "В таблице 2 укажите число ответов, на которых основан вывод.", assignee: U.oleg, dueAt: days(2), isOverdue: false, taskActive: true },
    version: 3, entry: entry13, cycle: { id: cycle.id, state: cycle.state, version: cycle.version }, reviewVersionId: v1.id,
    author: U.vera, justification: "Без числа ответов вывод нельзя проверить.", publishedAt: days(-3),
    clarifications: [], dispute: null, resolution: null, withdrawal: null,
    task: { id: "00000000-0000-4000-8000-000000000051", assignee: U.oleg, dueAt: days(2), createdAt: days(-3), isOverdue: false, createdBy: U.mila.id, originalAssignee: U.oleg, originalDueAt: days(2), isActive: true },
    taskChanges: [], availableVersions: [v2], attempts: [attempt], allowedActions: [],
  };

  const entries: Entry[] = [
    { entry: entry13, cycle: { id: cycle.id, state: cycle.state, version: cycle.version }, assignment: assignment3, deadlines, versions: [v2, v1], remarks: [remark.remark], replacements: [] },
    { entry: entry14, cycle: { id: cycle.id, state: cycle.state, version: cycle.version }, assignment: assignment3, deadlines, versions: [v1b], remarks: [], replacements: [] },
  ];

  const history: HistoryItem[] = [
    { id: uid(), createdAt: days(-8), actor: U.teacher, action: "cycleStarted", entryId: null, team: null, remarkId: null, remarkNumber: null, fromState: "draft", toState: "submission", reason: null },
    { id: uid(), createdAt: days(-7), actor: U.mila, action: "versionSubmitted", entryId: entry13.id, team: teamOrbita, remarkId: null, remarkNumber: null, fromState: null, toState: null, reason: null, versionNumber: 1 },
    { id: uid(), createdAt: days(-7), actor: U.ivan, action: "versionSubmitted", entryId: entry14.id, team: teamVektor, remarkId: null, remarkNumber: null, fromState: null, toState: null, reason: null, versionNumber: 1 },
    { id: uid(), createdAt: days(-6), actor: U.teacher, action: "reviewOpened", entryId: null, team: null, remarkId: null, remarkNumber: null, fromState: "submission", toState: "review", reason: null },
    { id: uid(), createdAt: days(-3), actor: U.vera, action: "remarkPublished", entryId: entry13.id, team: teamOrbita, remarkId: remark.remark.id, remarkNumber: 1, fromState: null, toState: "new", reason: null },
    { id: uid(), createdAt: days(-3), actor: U.mila, action: "remarkAccepted", entryId: entry13.id, team: teamOrbita, remarkId: remark.remark.id, remarkNumber: 1, fromState: "new", toState: "accepted", reason: null },
    { id: uid(), createdAt: days(-2), actor: U.oleg, action: "reviewCompleted", entryId: entry14.id, team: teamVektor, remarkId: null, remarkNumber: null, fromState: null, toState: "completedWithoutRemarks", reason: null, noRemarks: true },
    { id: uid(), createdAt: days(-2), actor: U.teacher, action: "reworkOpened", entryId: null, team: null, remarkId: null, remarkNumber: null, fromState: "review", toState: "rework", reason: null },
    { id: uid(), createdAt: days(-1), actor: U.mila, action: "versionSubmitted", entryId: entry13.id, team: teamOrbita, remarkId: null, remarkNumber: null, fromState: null, toState: null, reason: null, versionNumber: 2 },
    { id: uid(), createdAt: days(-1), actor: U.oleg, action: "attemptSubmitted", entryId: entry13.id, team: teamOrbita, remarkId: remark.remark.id, remarkNumber: 1, fromState: "accepted", toState: "inReview", reason: null, attemptId: attempt.id },
  ];

  return {
    users: Object.values(U),
    membership: {
      [U.teacher.id]: { role: "teacher", teamIds: [] },
      [U.mila.id]: { role: "student", teamIds: [teamOrbita.id] },
      [U.oleg.id]: { role: "student", teamIds: [teamOrbita.id] },
      [U.ivan.id]: { role: "student", teamIds: [teamVektor.id] },
      [U.vera.id]: { role: "student", teamIds: [teamVektor.id] },
    },
    cycles: [cycle],
    entries,
    remarks: [remark],
    artifacts: [],
    history,
    exceptions: [],
  };
};

const db = seed();

const currentUser = (): UserInfo | null => {
  const id = sessionStorage.getItem(SESSION_KEY);
  return db.users.find((u) => u.id === id) ?? null;
};

const requireUser = (): UserInfo => currentUser() ?? fail(401, "SESSION_EXPIRED", "Войдите в систему ещё раз.");

const membershipOf = (user: UserInfo) => db.membership[user.id] ?? { role: "student" as CourseRole, teamIds: [] };

const entryRoles = (user: UserInfo, entry: EntrySummary): Role[] => {
  const roles: Role[] = [];
  const m = membershipOf(user);
  if (m.role === "teacher") roles.push("teacher");
  if (m.teamIds.includes(entry.team.id)) roles.push("member");
  if (entry.coordinator.id === user.id) roles.push("coordinator");
  if (entry.reviewer?.id === user.id) roles.push("reviewer");
  if (db.remarks.some((r) => r.entry.id === entry.id && r.task?.assignee.id === user.id)) roles.push("assignee");
  return roles;
};

const entryActions = (user: UserInfo, entry: EntrySummary): AllowedAction[] => {
  const roles = entryRoles(user, entry);
  const cycle = db.cycles.find((c) => c.entries.some((e) => e.id === entry.id));
  const state = cycle?.state ?? "draft";
  const actions: AllowedAction[] = ["viewEntry"];
  if (entry.latestVersionNumber) actions.push("viewPdf");
  if (roles.includes("teacher")) actions.push("replaceAssignment");
  if (roles.includes("coordinator") && (state === "submission" || state === "rework")) actions.push("uploadFile", "submitVersion");
  if (roles.includes("reviewer") && state === "review" && (entry.reviewState === "open" || entry.reviewState === "notStarted")) actions.push("viewReview", "publishRemark", "completeReview");
  if (roles.includes("reviewer") && entry.reviewState === "open") actions.push("viewReview");
  return actions;
};

const cycleActions = (user: UserInfo, cycle: Cycle): AllowedAction[] => {
  if (membershipOf(user).role !== "teacher") return ["viewResult"];
  const base: AllowedAction[] = ["checkReadiness", "extendDeadline", "cancel"];
  switch (cycle.state) {
    case "draft": return ["editSettings", "editEntries", "checkReadiness", "start"];
    case "submission": return [...base, "openReview"];
    case "review": return [...base, "openRework"];
    case "rework": return [...base, "close", "closeWithExceptions", "addException"];
    default: return ["viewResult"];
  }
};

const remarkActions = (user: UserInfo, card: RemarkCard): AllowedAction[] => {
  const roles = entryRoles(user, card.entry);
  const state = card.remark.state;
  const actions: AllowedAction[] = [];
  if (roles.includes("reviewer") && (state === "new" || state === "accepted" || state === "inReview")) actions.push("clarifyRemark");
  if (roles.includes("coordinator")) {
    if (state === "new") actions.push("getAssignees", "acceptRemark", "disputeRemark");
    if (state === "accepted") actions.push("reassignTask", "getAssignees");
  }
  if (roles.includes("teacher")) {
    if (state === "disputed") actions.push("resolveDispute", "getAssignees");
    if (state === "accepted") actions.push("withdrawRemark");
  }
  if (roles.includes("assignee") && state === "accepted" && card.task?.isActive) actions.push("submitAttempt");
  if (roles.includes("reviewer") && state === "inReview") actions.push("confirmAttempt", "returnAttempt");
  return actions;
};

const decorateEntry = (user: UserInfo, entry: EntrySummary): EntrySummary => ({
  ...entry,
  roles: entryRoles(user, entry),
  allowedActions: entryActions(user, entry),
});

const decorateCycle = (user: UserInfo, cycle: Cycle): Cycle => ({
  ...cycle,
  entries: cycle.entries.map((e) => decorateEntry(user, e)),
  allowedActions: cycleActions(user, cycle),
});

const decorateRemark = (user: UserInfo, card: RemarkCard): RemarkCard => ({
  ...card,
  entry: decorateEntry(user, card.entry),
  availableVersions: entryRoles(user, card.entry).includes("assignee") ? card.availableVersions : [],
  allowedActions: remarkActions(user, card),
});

const log = (user: UserInfo, action: string, extra: Partial<HistoryItem>) => {
  db.history.push({ id: uid(), createdAt: new Date().toISOString(), actor: user, action, entryId: null, team: null, remarkId: null, remarkNumber: null, fromState: null, toState: null, reason: null, ...extra });
};

const bumpCycle = (cycle: Cycle) => { cycle.version += 1; };

const checkVersion = (expected: number, actual: number) => {
  if (expected !== actual) fail(409, "VERSION_CONFLICT", "Данные изменились. Перечитайте объект.", { currentVersion: actual });
};

const findCycle = (id: string) => db.cycles.find((c) => c.id === id) ?? fail(404, "NOT_FOUND", "Объект не найден.");
const findEntry = (id: string) => db.entries.find((e) => e.entry.id === id) ?? fail(404, "NOT_FOUND", "Объект не найден.");
const findRemark = (id: string) => db.remarks.find((r) => r.remark.id === id) ?? fail(404, "NOT_FOUND", "Объект не найден.");

const visibleEntries = (user: UserInfo, cycle: Cycle): EntrySummary[] => {
  const m = membershipOf(user);
  if (m.role === "teacher") return cycle.entries;
  return cycle.entries.filter((e) => m.teamIds.includes(e.team.id) || e.reviewer?.id === user.id);
};

const recount = (cycle: Cycle) => {
  const remarks = db.remarks.filter((r) => r.cycle.id === cycle.id);
  cycle.counts = {
    teams: cycle.entries.length,
    submitted: cycle.entries.filter((e) => e.latestVersionNumber).length,
    reviewsCompleted: cycle.entries.filter((e) => e.reviewState === "completed" || e.reviewState === "completedWithoutRemarks").length,
    remarks: remarks.length,
    open: remarks.filter((r) => !["confirmed", "rejected", "excluded"].includes(r.remark.state)).length,
    confirmed: remarks.filter((r) => r.remark.state === "confirmed").length,
    rejected: remarks.filter((r) => r.remark.state === "rejected").length,
    exceptions: db.exceptions.filter((e) => cycle.entries.some((en) => en.id === e.entryId)).length,
  };
};

const authResponse = (): AuthResponse => ({ tokenType: "Bearer", accessToken: `mock-${uid()}`, expiresAt: new Date(Date.now() + 600000).toISOString() });

const MIN_PDF = "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]>>endobj\nxref\n0 4\n0000000000 65535 f \ntrailer<</Size 4/Root 1 0 R>>\nstartxref\n9\n%%EOF";

type Handler = (ctx: { user: UserInfo | null; params: string[]; query: Record<string, string>; body: any }) => unknown;

const routes: Array<[string, RegExp, Handler]> = [
  ["POST", /^\/auth\/register$/, ({ body }) => {
    if (!body?.email || !body?.password || String(body.password).length < 12 || !body?.displayName) fail(400, "VALIDATION_ERROR", "Проверьте значения полей.");
    const user: UserInfo = { id: uid(), displayName: body.displayName };
    db.users.push(user);
    db.membership[user.id] = { role: "student", teamIds: [] };
    sessionStorage.setItem(SESSION_KEY, user.id);
    return authResponse();
  }],
  ["POST", /^\/auth\/login$/, ({ body }) => {
    if (!body?.email || !body?.password) fail(400, "VALIDATION_ERROR", "Проверьте значения полей.");
    const email = String(body.email).toLowerCase();
    const key = email.includes("teacher") || email.includes("anna") ? "teacher" : email.includes("mila") ? "mila" : email.includes("ivan") ? "ivan" : email.includes("vera") ? "vera" : "oleg";
    sessionStorage.setItem(SESSION_KEY, U[key].id);
    return authResponse();
  }],
  ["POST", /^\/auth\/refresh$/, () => (currentUser() ? authResponse() : fail(401, "SESSION_EXPIRED", "Войдите в систему ещё раз."))],
  ["POST", /^\/auth\/logout$/, () => { sessionStorage.removeItem(SESSION_KEY); return undefined; }],
  ["GET", /^\/me$/, ({ user }) => {
    const u = user ?? fail(401, "SESSION_EXPIRED", "Войдите в систему ещё раз.");
    const m = membershipOf(u);
    const courses = m.role === "teacher" || m.teamIds.length ? [{ course, courseRole: m.role, teams: [teamOrbita, teamVektor].filter((t) => m.role === "teacher" || m.teamIds.includes(t.id)) }] : [];
    return { user: u, courses } satisfies Me;
  }],
  ["GET", /^\/courses\/([^/]+)\/teams$/, ({ query }) => {
    const authorTeamId = query.authorTeamId;
    const candidate = (u: UserInfo, team: typeof teamOrbita, eligible: boolean, reasonCode: string | null) => ({ user: u, team, eligible, reasonCode });
    return {
      teams: [teamOrbita, teamVektor],
      coordinators: [candidate(U.mila, teamOrbita, true, null), candidate(U.oleg, teamOrbita, true, null), candidate(U.ivan, teamVektor, true, null), candidate(U.vera, teamVektor, true, null)],
      reviewers: [
        candidate(U.mila, teamOrbita, authorTeamId !== teamOrbita.id, authorTeamId === teamOrbita.id ? "AUTHOR_TEAM" : null),
        candidate(U.oleg, teamOrbita, authorTeamId !== teamOrbita.id, authorTeamId === teamOrbita.id ? "AUTHOR_TEAM" : null),
        candidate(U.ivan, teamVektor, authorTeamId !== teamVektor.id, authorTeamId === teamVektor.id ? "AUTHOR_TEAM" : null),
        candidate(U.vera, teamVektor, authorTeamId !== teamVektor.id, authorTeamId === teamVektor.id ? "AUTHOR_TEAM" : null),
      ],
    } satisfies TeamOptions;
  }],
  ["GET", /^\/assignments\/([^/]+)$/, ({ params, user }) => {
    const u = user ?? fail(401, "SESSION_EXPIRED", "Войдите в систему ещё раз.");
    const a = [assignment3, assignment4].find((x) => x.id === params[0]) ?? fail(404, "NOT_FOUND", "Объект не найден.");
    const cycle = db.cycles.find((c) => c.assignment.id === a.id);
    return {
      assignment: a, course, format: "PDF-отчёт", expectedResult: "Отчёт с таблицами результатов и выводами.",
      teams: [teamOrbita, teamVektor], cycle: cycle ? { id: cycle.id, state: cycle.state, version: cycle.version } : null,
      allowedActions: membershipOf(u).role === "teacher" && !cycle ? ["createCycle"] : cycle ? ["openCycle"] : [],
    } satisfies AssignmentCard;
  }],
  ["POST", /^\/assignments\/([^/]+)\/cycles$/, ({ params, user, body }) => {
    const u = user ?? fail(401, "SESSION_EXPIRED", "Войдите в систему ещё раз.");
    if (membershipOf(u).role !== "teacher") fail(403, "FORBIDDEN", "Действие недоступно.");
    const a = [assignment3, assignment4].find((x) => x.id === params[0]) ?? fail(404, "NOT_FOUND", "Объект не найден.");
    const existing = db.cycles.find((c) => c.assignment.id === a.id);
    if (existing) fail(409, "TRANSITION_BLOCKED", "Цикл для задания уже существует.", { existingCycleId: existing.id });
    const cycle: Cycle = { id: uid(), state: "draft", version: 1, course, assignment: a, deadlines: body.deadlines, criteria: body.criteria.map((c: any, i: number) => ({ id: uid(), position: c.position ?? i + 1, title: c.title, description: c.description ?? null })), entries: [], counts: { teams: 0, submitted: 0, reviewsCompleted: 0, remarks: 0, open: 0, confirmed: 0, rejected: 0, exceptions: 0 }, nextDueAt: body.deadlines.submissionDueAt, extensions: [], allowedActions: [] };
    db.cycles.push(cycle);
    log(u, "cycleCreated", { fromState: null, toState: "draft" });
    return settingsOf(cycle);
  }],
  ["GET", /^\/cycles$/, ({ query, user }) => {
    const u = user ?? fail(401, "SESSION_EXPIRED", "Войдите в систему ещё раз.");
    const m = membershipOf(u);
    const items = db.cycles
      .filter((c) => c.course.id === query.courseId)
      .filter((c) => m.role === "teacher" || (c.state !== "draft" && visibleEntries(u, c).length > 0))
      .map((c) => ({ cycle: { id: c.id, state: c.state, version: c.version }, assignment: c.assignment, roles: c.entries.flatMap((e) => entryRoles(u, e)).filter((r, i, arr) => arr.indexOf(r) === i), nextDueAt: c.nextDueAt, allowedActions: cycleActions(u, c) }));
    const availableAssignments = m.role === "teacher" ? [assignment3, assignment4].filter((a) => !db.cycles.some((c) => c.assignment.id === a.id)) : [];
    return { course, items, availableAssignments } satisfies MyCycles;
  }],
  ["GET", /^\/cycles\/([^/]+)$/, ({ params, user }) => decorateCycle(user ?? fail(401, "SESSION_EXPIRED", "Войдите в систему ещё раз."), findCycle(params[0]))],
  ["GET", /^\/cycles\/([^/]+)\/queue$/, ({ params, query, user }) => {
    const u = user ?? fail(401, "SESSION_EXPIRED", "Войдите в систему ещё раз.");
    const cycle = findCycle(params[0]);
    let entries = visibleEntries(u, cycle).map((e) => {
      const remarks = db.remarks.filter((r) => r.entry.id === e.id).map((r) => r.remark);
      const reviewed = e.reviewState === "completed" || e.reviewState === "completedWithoutRemarks";
      return { entry: decorateEntry(u, e), completedAt: reviewed ? days(-2) : null, noRemarks: e.reviewState === "completedWithoutRemarks" ? true : e.reviewState === "completed" ? false : null, remarks };
    });
    if (query.teamId) entries = entries.filter((x) => x.entry.team.id === query.teamId);
    if (query.reviewState) entries = entries.filter((x) => x.entry.reviewState === query.reviewState);
    if (query.state || query.overdue) {
      entries = entries
        .map((x) => ({ ...x, remarks: x.remarks.filter((r) => (!query.state || r.state === query.state) && (query.overdue !== "true" || r.isOverdue)) }))
        .filter((x) => x.remarks.length > 0 || (!query.state && !query.overdue));
    }
    return { cycle: { id: cycle.id, state: cycle.state, version: cycle.version }, deadlines: cycle.deadlines, nextDueAt: cycle.nextDueAt, entries } satisfies CycleQueue;
  }],
  ["GET", /^\/cycles\/([^/]+)\/history$/, ({ params, query }) => {
    requireUser();
    const cycle = findCycle(params[0]);
    let items = db.history;
    if (query.entryId) items = items.filter((i) => i.entryId === query.entryId);
    if (query.remarkId) items = items.filter((i) => i.remarkId === query.remarkId);
    return { cycle: { id: cycle.id, state: cycle.state, version: cycle.version }, items } satisfies CycleHistory;
  }],
  ["GET", /^\/cycles\/([^/]+)\/notifications$/, ({ params, user }) => {
    const u = user ?? fail(401, "SESSION_EXPIRED", "Войдите в систему ещё раз.");
    const cycle = findCycle(params[0]);
    const items = db.history
      .filter((i) => i.actor?.id !== u.id)
      .slice()
      .reverse()
      .map((i) => ({ id: i.id, createdAt: i.createdAt, actor: i.actor, action: i.action, message: i.text ?? i.action, target: i.remarkId ? "remark" as const : i.entryId ? "entry" as const : "cycle" as const, entryId: i.entryId, team: i.team, remarkId: i.remarkId, remarkNumber: i.remarkNumber, workVersionId: i.workVersionId ?? null, attemptId: i.attemptId ?? null, dueAt: i.dueAt ?? null }));
    return { cycle: { id: cycle.id, state: cycle.state, version: cycle.version }, items } satisfies CycleNotifications;
  }],
  ["GET", /^\/cycles\/([^/]+)\/result$/, ({ params, user }) => {
    const u = user ?? fail(401, "SESSION_EXPIRED", "Войдите в систему ещё раз.");
    const cycle = findCycle(params[0]);
    recount(cycle);
    const closed = ["completed", "completedWithExceptions", "cancelled"].includes(cycle.state);
    return {
      cycle: { id: cycle.id, state: cycle.state, version: cycle.version }, assignment: cycle.assignment, counts: cycle.counts,
      entries: visibleEntries(u, cycle).map((e) => decorateEntry(u, e)),
      exceptions: db.exceptions, closedAt: closed ? days(0) : null,
      cancellationReason: cycle.state === "cancelled" ? "Отмена по решению преподавателя." : null,
      allowedActions: cycleActions(u, cycle),
    } satisfies CycleResult;
  }],
  ["GET", /^\/cycles\/([^/]+)\/settings$/, ({ params }) => settingsOf(findCycle(params[0]))],
  ["PUT", /^\/cycles\/([^/]+)\/settings$/, ({ params, body }) => {
    const u = requireUser();
    const cycle = findCycle(params[0]);
    if (cycle.state !== "draft") fail(409, "TRANSITION_BLOCKED", "Действие недоступно на текущем этапе.");
    checkVersion(body.expectedVersion, cycle.version);
    cycle.deadlines = body.deadlines;
    cycle.criteria = body.criteria.map((c: any) => ({ id: uid(), position: c.position, title: c.title, description: c.description ?? null }));
    bumpCycle(cycle);
    log(u, "settingsUpdated", {});
    return settingsOf(cycle);
  }],
  ["PUT", /^\/cycles\/([^/]+)\/entries$/, ({ params, body }) => {
    const u = requireUser();
    const cycle = findCycle(params[0]);
    if (cycle.state !== "draft") fail(409, "TRANSITION_BLOCKED", "Действие недоступно на текущем этапе.");
    checkVersion(body.expectedVersion, cycle.version);
    cycle.entries = body.entries.map((e: any) => ({
      id: uid(), version: 1, team: [teamOrbita, teamVektor].find((t) => t.id === e.teamId)!, coordinator: db.users.find((x) => x.id === e.coordinatorId)!, reviewer: db.users.find((x) => x.id === e.reviewerId)!, reviewerTeam: [teamOrbita, teamVektor].find((t) => t.id !== e.teamId)!,
      assignmentReason: e.reason, roles: [], reviewVersionId: null, latestVersionNumber: null, reviewState: "notStarted" as const, remarkCount: 0, workExcluded: false, reviewCompletedBy: null, allowedActions: [],
    }));
    bumpCycle(cycle);
    recount(cycle);
    log(u, "entriesReplaced", {});
    return settingsOf(cycle);
  }],
  ["GET", /^\/cycles\/([^/]+)\/readiness$/, ({ params, query }) => {
    const cycle = findCycle(params[0]);
    const action = query.action as Transition;
    const blockers: any[] = [];
    const openRemarks = db.remarks.filter((r) => r.cycle.id === cycle.id && !["confirmed", "rejected", "excluded"].includes(r.remark.state)).map((r) => ({ remarkId: r.remark.id, version: r.version, entryId: r.entry.id, team: r.entry.team, number: r.remark.number, state: r.remark.state, problem: r.remark.problem }));
    if (action === "start" && cycle.entries.length === 0) blockers.push({ code: "NO_ENTRIES", message: "Назначьте команды и проверяющих.", field: null, targetType: null, targetId: null, team: null });
    if (action === "openReview") for (const e of cycle.entries) if (!e.latestVersionNumber && !db.exceptions.some((x) => x.targetId === e.id)) blockers.push({ code: "MISSING_WORK", message: `Команда ${e.team.name} не сдала работу.`, field: null, targetType: "work", targetId: e.id, team: e.team });
    if (action === "openRework") for (const e of cycle.entries) if (!(e.reviewState === "completed" || e.reviewState === "completedWithoutRemarks") && !db.exceptions.some((x) => x.targetId === e.id)) blockers.push({ code: "MISSING_REVIEW", message: `Рецензия команды ${e.team.name} не завершена.`, field: null, targetType: "review", targetId: e.id, team: e.team });
    if (action === "close" && openRemarks.length) blockers.push(...openRemarks.map((r) => ({ code: "OPEN_REMARK", message: `Замечание ${r.number} команды ${r.team.name} не закрыто.`, field: null, targetType: "remark", targetId: r.remarkId, team: r.team })));
    recount(cycle);
    return { cycle: { id: cycle.id, state: cycle.state, version: cycle.version }, action, canProceed: blockers.length === 0, blockers, counts: cycle.counts, exceptions: db.exceptions, openRemarks, allowedActions: [] } satisfies Readiness;
  }],
  ["POST", /^\/cycles\/([^/]+)\/exceptions$/, ({ params, body }) => {
    const u = requireUser();
    const cycle = findCycle(params[0]);
    checkVersion(body.expectedVersion, cycle.version);
    const entry = cycle.entries.find((e) => e.id === body.targetId);
    db.exceptions.push({ targetType: body.targetType, targetId: body.targetId, team: entry?.team ?? teamOrbita, reason: body.reason, createdAt: new Date().toISOString(), entryId: body.targetId, remarkNumber: null });
    bumpCycle(cycle);
    recount(cycle);
    log(u, "exceptionAdded", { reason: body.reason, entryId: body.targetId });
    return readinessOf(cycle, "openReview");
  }],
  ["POST", /^\/cycles\/([^/]+)\/(start|open-review|open-rework|close|close-with-exceptions|cancel)$/, ({ params, body }) => {
    const u = requireUser();
    const cycle = findCycle(params[0]);
    checkVersion(body.expectedVersion, cycle.version);
    const from = cycle.state;
    const transitions: Record<string, Cycle["state"]> = { start: "submission", "open-review": "review", "open-rework": "rework", close: "completed", "close-with-exceptions": "completedWithExceptions", cancel: "cancelled" };
    const to = transitions[params[1]];
    if (params[1] === "cancel") for (const r of db.remarks.filter((r) => r.cycle.id === cycle.id && !["confirmed", "rejected", "excluded"].includes(r.remark.state))) r.remark.state = "excluded";
    if (params[1] === "close-with-exceptions") for (const ex of body.exceptions ?? []) { const r = findRemark(ex.remarkId); r.remark.state = "excluded"; db.exceptions.push({ targetType: "remark", targetId: r.remark.id, team: r.entry.team, reason: ex.reason, createdAt: new Date().toISOString(), entryId: r.entry.id, remarkNumber: r.remark.number }); }
    cycle.state = to;
    cycle.nextDueAt = to === "submission" ? cycle.deadlines.submissionDueAt : to === "review" ? cycle.deadlines.reviewDueAt : to === "rework" ? cycle.deadlines.reworkDueAt : null;
    bumpCycle(cycle);
    recount(cycle);
    log(u, params[1], { fromState: from, toState: to, reason: body.reason ?? null });
    return decorateCycle(u, cycle);
  }],
  ["POST", /^\/cycles\/([^/]+)\/extensions$/, ({ params, body }) => {
    const u = requireUser();
    const cycle = findCycle(params[0]);
    checkVersion(body.expectedVersion, cycle.version);
    const previous = cycle.nextDueAt ?? cycle.deadlines.submissionDueAt;
    if (cycle.state === "submission") cycle.deadlines.submissionDueAt = body.dueAt;
    if (cycle.state === "review") cycle.deadlines.reviewDueAt = body.dueAt;
    if (cycle.state === "rework") cycle.deadlines.reworkDueAt = body.dueAt;
    cycle.nextDueAt = body.dueAt;
    cycle.extensions.push({ version: cycle.version, stage: cycle.state, previousDueAt: previous, dueAt: body.dueAt, teacher: u, reason: body.reason, createdAt: new Date().toISOString() });
    bumpCycle(cycle);
    log(u, "deadlineExtended", { reason: body.reason, previousDueAt: previous, dueAt: body.dueAt, stage: cycle.state });
    return decorateCycle(u, cycle);
  }],
  ["GET", /^\/entries\/([^/]+)$/, ({ params }) => {
    const u = requireUser();
    const entry = findEntry(params[0]);
    return { ...entry, entry: decorateEntry(u, entry.entry), remarks: db.remarks.filter((r) => r.entry.id === params[0]).map((r) => r.remark) };
  }],
  ["POST", /^\/entries\/([^/]+)\/replacements$/, ({ params, body }) => {
    const u = requireUser();
    const entry = findEntry(params[0]);
    checkVersion(body.expectedVersion, entry.entry.version);
    const next = db.users.find((x) => x.id === body.userId) ?? fail(400, "VALIDATION_ERROR", "Проверьте значения полей.");
    const previous = body.role === "coordinator" ? entry.entry.coordinator : entry.entry.reviewer!;
    if (body.role === "coordinator") entry.entry.coordinator = next; else entry.entry.reviewer = next;
    entry.replacements.push({ version: entry.entry.version, role: body.role, previous, current: next, teacher: u, endedAt: new Date().toISOString(), reason: body.reason });
    entry.entry.version += 1;
    log(u, "assignmentReplaced", { entryId: entry.entry.id, team: entry.entry.team, role: body.role, previousUser: previous, currentUser: next, reason: body.reason });
    return { ...entry, entry: decorateEntry(u, entry.entry) };
  }],
  ["POST", /^\/entries\/([^/]+)\/artifacts$/, ({ params }) => {
    requireUser();
    findEntry(params[0]);
    const artifact: ArtifactInfo = { id: uid(), filename: "report.pdf", sizeBytes: 245760, mediaType: "application/pdf", state: "checking", errorCode: null };
    db.artifacts.push(artifact);
    return artifact;
  }],
  ["GET", /^\/artifacts\/([^/]+)$/, ({ params }) => {
    const artifact = db.artifacts.find((a) => a.id === params[0]) ?? fail(404, "NOT_FOUND", "Объект не найден.");
    if (artifact.state === "checking") artifact.state = "ready";
    return artifact;
  }],
  ["POST", /^\/entries\/([^/]+)\/versions$/, ({ params, body }) => {
    const u = requireUser();
    const entry = findEntry(params[0]);
    checkVersion(body.expectedVersion, entry.entry.version);
    const artifact = db.artifacts.find((a) => a.id === body.artifactId) ?? fail(400, "VALIDATION_ERROR", "Проверьте значения полей.");
    if (artifact.state !== "ready") fail(409, "TRANSITION_BLOCKED", "Файл ещё не готов к сдаче.");
    const number = (entry.entry.latestVersionNumber ?? 0) + 1;
    entry.versions.unshift({ id: uid(), number, filename: artifact.filename, sizeBytes: artifact.sizeBytes, mediaType: artifact.mediaType, submittedAt: new Date().toISOString(), author: u, isReviewVersion: false });
    entry.entry.latestVersionNumber = number;
    entry.entry.version += 1;
    log(u, "versionSubmitted", { entryId: entry.entry.id, team: entry.entry.team, versionNumber: number });
    return { ...entry, entry: decorateEntry(u, entry.entry) };
  }],
  ["GET", /^\/entries\/([^/]+)\/review$/, ({ params }) => {
    const u = requireUser();
    const entry = findEntry(params[0]);
    const reviewVersion = entry.versions.find((v) => v.id === entry.entry.reviewVersionId) ?? entry.versions[0];
    return { entry: decorateEntry(u, entry.entry), cycle: entry.cycle, deadlines: entry.deadlines, criteria: findCycle(entry.cycle.id).criteria, reviewVersion, remarks: db.remarks.filter((r) => r.entry.id === params[0]).map((r) => r.remark), completedAt: entry.entry.reviewState.startsWith("completed") ? days(-2) : null, noRemarks: entry.entry.reviewState === "completedWithoutRemarks" ? true : entry.entry.reviewState === "completed" ? false : null } satisfies Review;
  }],
  ["POST", /^\/entries\/([^/]+)\/review\/complete$/, ({ params, body }) => {
    const u = requireUser();
    const entry = findEntry(params[0]);
    checkVersion(body.expectedVersion, entry.entry.version);
    const remarks = db.remarks.filter((r) => r.entry.id === params[0]);
    entry.entry.reviewState = remarks.length === 0 ? "completedWithoutRemarks" : "completed";
    entry.entry.reviewCompletedBy = u;
    entry.entry.version += 1;
    log(u, "reviewCompleted", { entryId: entry.entry.id, team: entry.entry.team, noRemarks: remarks.length === 0 });
    return { entry: decorateEntry(u, entry.entry), cycle: entry.cycle, deadlines: entry.deadlines, criteria: findCycle(entry.cycle.id).criteria, reviewVersion: entry.versions.find((v) => v.id === entry.entry.reviewVersionId)!, remarks: remarks.map((r) => r.remark), completedAt: new Date().toISOString(), noRemarks: remarks.length === 0 } satisfies Review;
  }],
  ["POST", /^\/entries\/([^/]+)\/remarks$/, ({ params, body }) => {
    const u = requireUser();
    const entry = findEntry(params[0]);
    checkVersion(body.expectedVersion, entry.entry.version);
    const cycle = findCycle(entry.cycle.id);
    const criterion = cycle.criteria.find((c) => c.id === body.criterionId) ?? fail(400, "VALIDATION_ERROR", "Проверьте значения полей.");
    const number = db.remarks.filter((r) => r.entry.id === params[0]).length + 1;
    const card: RemarkCard = {
      remark: { id: uid(), number, state: "new", criterion, problem: body.problem, assignee: null, dueAt: null, isOverdue: false, taskActive: false },
      version: 1, entry: entry.entry, cycle: entry.cycle, reviewVersionId: entry.entry.reviewVersionId!, author: u, justification: body.justification, publishedAt: new Date().toISOString(),
      clarifications: [], dispute: null, resolution: null, withdrawal: null, task: null, taskChanges: [], availableVersions: [], attempts: [], allowedActions: [],
    };
    db.remarks.push(card);
    entry.entry.remarkCount += 1;
    entry.entry.version += 1;
    recount(cycle);
    log(u, "remarkPublished", { entryId: entry.entry.id, team: entry.entry.team, remarkId: card.remark.id, remarkNumber: number, toState: "new" });
    return decorateRemark(u, card);
  }],
  ["GET", /^\/remarks\/([^/]+)$/, ({ params }) => decorateRemark(requireUser(), findRemark(params[0]))],
  ["GET", /^\/remarks\/([^/]+)\/assignees$/, ({ params }) => {
    const card = findRemark(params[0]);
    const m = db.membership;
    const assignees = db.users.filter((u) => m[u.id]?.teamIds.includes(card.entry.team.id));
    return { remarkId: card.remark.id, version: card.version, assignees, reworkDueAt: findCycle(card.cycle.id).deadlines.reworkDueAt };
  }],
  ["POST", /^\/remarks\/([^/]+)\/accept$/, ({ params, body }) => {
    const u = requireUser();
    const card = findRemark(params[0]);
    checkVersion(body.expectedVersion, card.version);
    const assignee = db.users.find((x) => x.id === body.assigneeId) ?? fail(400, "VALIDATION_ERROR", "Проверьте значения полей.");
    card.remark.state = "accepted";
    card.remark.assignee = assignee;
    card.remark.dueAt = body.dueAt;
    card.remark.taskActive = true;
    card.task = { id: uid(), assignee, dueAt: body.dueAt, createdAt: new Date().toISOString(), isOverdue: false, createdBy: u.id, originalAssignee: assignee, originalDueAt: body.dueAt, isActive: true };
    card.version += 1;
    log(u, "remarkAccepted", { entryId: card.entry.id, team: card.entry.team, remarkId: card.remark.id, remarkNumber: card.remark.number, fromState: "new", toState: "accepted" });
    return decorateRemark(u, card);
  }],
  ["POST", /^\/remarks\/([^/]+)\/dispute$/, ({ params, body }) => {
    const u = requireUser();
    const card = findRemark(params[0]);
    checkVersion(body.expectedVersion, card.version);
    card.remark.state = "disputed";
    card.dispute = { author: u, reason: body.reason, createdAt: new Date().toISOString() };
    card.version += 1;
    log(u, "remarkDisputed", { entryId: card.entry.id, team: card.entry.team, remarkId: card.remark.id, remarkNumber: card.remark.number, fromState: "new", toState: "disputed", reason: body.reason });
    return decorateRemark(u, card);
  }],
  ["POST", /^\/remarks\/([^/]+)\/resolve$/, ({ params, body }) => {
    const u = requireUser();
    const card = findRemark(params[0]);
    checkVersion(body.expectedVersion, card.version);
    card.resolution = { decision: body.decision, teacher: u, reason: body.reason, createdAt: new Date().toISOString(), assigneeId: body.assigneeId ?? null, dueAt: body.dueAt ?? null };
    if (body.decision === "accept") {
      const assignee = db.users.find((x) => x.id === body.assigneeId)!;
      card.remark.state = "accepted";
      card.remark.assignee = assignee;
      card.remark.dueAt = body.dueAt;
      card.remark.taskActive = true;
      card.task = { id: uid(), assignee, dueAt: body.dueAt, createdAt: new Date().toISOString(), isOverdue: false, createdBy: u.id, originalAssignee: assignee, originalDueAt: body.dueAt, isActive: true };
    } else {
      card.remark.state = "rejected";
      card.remark.taskActive = false;
    }
    card.version += 1;
    log(u, "disputeResolved", { entryId: card.entry.id, team: card.entry.team, remarkId: card.remark.id, remarkNumber: card.remark.number, toState: card.remark.state, reason: body.reason, decision: body.decision });
    return decorateRemark(u, card);
  }],
  ["POST", /^\/remarks\/([^/]+)\/withdraw$/, ({ params, body }) => {
    const u = requireUser();
    const card = findRemark(params[0]);
    checkVersion(body.expectedVersion, card.version);
    card.remark.state = "rejected";
    card.remark.taskActive = false;
    if (card.task) card.task.isActive = false;
    card.withdrawal = { teacher: u, reason: body.reason, createdAt: new Date().toISOString() };
    card.version += 1;
    log(u, "remarkWithdrawn", { entryId: card.entry.id, team: card.entry.team, remarkId: card.remark.id, remarkNumber: card.remark.number, toState: "rejected", reason: body.reason });
    return decorateRemark(u, card);
  }],
  ["POST", /^\/remarks\/([^/]+)\/reassign$/, ({ params, body }) => {
    const u = requireUser();
    const card = findRemark(params[0]);
    checkVersion(body.expectedVersion, card.version);
    const task = card.task;
    if (!task) fail(409, "TRANSITION_BLOCKED", "Действие недоступно на текущем этапе.");
    const previousAssignee = task.assignee;
    const previousDueAt = task.dueAt;
    if (body.assigneeId) { const a = db.users.find((x) => x.id === body.assigneeId)!; task.assignee = a; card.remark.assignee = a; }
    if (body.dueAt) { task.dueAt = body.dueAt; card.remark.dueAt = body.dueAt; }
    card.taskChanges.push({ version: card.version, author: u, reason: body.reason, previousAssignee, assignee: task.assignee, previousDueAt, dueAt: task.dueAt, createdAt: new Date().toISOString() });
    card.version += 1;
    log(u, "taskReassigned", { entryId: card.entry.id, team: card.entry.team, remarkId: card.remark.id, remarkNumber: card.remark.number, reason: body.reason });
    return decorateRemark(u, card);
  }],
  ["POST", /^\/remarks\/([^/]+)\/clarifications$/, ({ params, body }) => {
    const u = requireUser();
    const card = findRemark(params[0]);
    checkVersion(body.expectedVersion, card.version);
    card.clarifications.push({ id: uid(), author: u, text: body.text, createdAt: new Date().toISOString() });
    card.version += 1;
    log(u, "remarkClarified", { entryId: card.entry.id, team: card.entry.team, remarkId: card.remark.id, remarkNumber: card.remark.number, text: body.text });
    return decorateRemark(u, card);
  }],
  ["POST", /^\/remarks\/([^/]+)\/attempts$/, ({ params, body }) => {
    const u = requireUser();
    const card = findRemark(params[0]);
    checkVersion(body.expectedVersion, card.version);
    const version = findEntry(card.entry.id).versions.find((v) => v.id === body.workVersionId) ?? fail(400, "VALIDATION_ERROR", "Проверьте значения полей.");
    const attempt: AttemptInfo = { id: uid(), number: card.attempts.length + 1, workVersionId: version.id, versionNumber: version.number, location: body.location, author: u, submittedAt: new Date().toISOString(), state: "pending", reviewer: null, decidedAt: null, returnReason: null };
    card.attempts.push(attempt);
    card.remark.state = "inReview";
    card.version += 1;
    log(u, "attemptSubmitted", { entryId: card.entry.id, team: card.entry.team, remarkId: card.remark.id, remarkNumber: card.remark.number, fromState: "accepted", toState: "inReview", attemptId: attempt.id, workVersionId: version.id, versionNumber: version.number });
    return { id: attempt.id, remarkId: card.remark.id, version: card.version, workVersionId: version.id, location: body.location, submittedAt: attempt.submittedAt };
  }],
  ["POST", /^\/remarks\/([^/]+)\/attempts\/([^/]+)\/(confirm|return)$/, ({ params, body }) => {
    const u = requireUser();
    const card = findRemark(params[0]);
    checkVersion(body.expectedVersion, card.version);
    const attempt = card.attempts.find((a) => a.id === params[1]) ?? fail(404, "NOT_FOUND", "Объект не найден.");
    attempt.reviewer = u;
    attempt.decidedAt = new Date().toISOString();
    if (params[2] === "confirm") { attempt.state = "confirmed"; card.remark.state = "confirmed"; card.remark.taskActive = false; if (card.task) card.task.isActive = false; }
    else { attempt.state = "returned"; attempt.returnReason = body.reason; card.remark.state = "accepted"; }
    card.version += 1;
    recount(findCycle(card.cycle.id));
    log(u, params[2] === "confirm" ? "attemptConfirmed" : "attemptReturned", { entryId: card.entry.id, team: card.entry.team, remarkId: card.remark.id, remarkNumber: card.remark.number, toState: card.remark.state, reason: body.reason ?? null, attemptId: attempt.id });
    return decorateRemark(u, card);
  }],
];

function settingsOf(cycle: Cycle): Settings {
  return { cycle: { id: cycle.id, state: cycle.state, version: cycle.version }, course: cycle.course, assignment: cycle.assignment, deadlines: cycle.deadlines, criteria: cycle.criteria, entries: cycle.entries, allowedActions: cycleActions(currentUser() ?? U.teacher, cycle) };
}

function readinessOf(cycle: Cycle, action: Transition): Readiness {
  recount(cycle);
  return { cycle: { id: cycle.id, state: cycle.state, version: cycle.version }, action, canProceed: true, blockers: [], counts: cycle.counts, exceptions: db.exceptions, openRemarks: [], allowedActions: [] };
}

export async function mockRequest<T>(method: string, path: string, options: RequestOptions): Promise<T> {
  await new Promise((res) => setTimeout(res, 250));
  const query: Record<string, string> = {};
  for (const [k, v] of Object.entries(options.query ?? {})) if (v !== null && v !== undefined) query[k] = String(v);
  for (const [m, pattern, handler] of routes) {
    if (m !== method) continue;
    const match = path.match(pattern);
    if (!match) continue;
    const result = handler({ user: currentUser(), params: match.slice(1), query, body: options.body ?? {} });
    return result as T;
  }
  return fail(404, "NOT_FOUND", "Объект не найден.");
}

export async function mockBlob(path: string): Promise<Blob> {
  await new Promise((res) => setTimeout(res, 250));
  if (!/^\/versions\/[^/]+\/file$/.test(path)) fail(404, "NOT_FOUND", "Объект не найден.");
  return new Blob([MIN_PDF], { type: "application/pdf" });
}
