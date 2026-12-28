import type { CourseRole, CycleState, RemarkState, ReviewState, Role } from "@/types/api";
import type { StatusVariant } from "@/components/UI/Status/Status";

export const cycleStateLabel: Record<CycleState, string> = {
  draft: "Черновик",
  submission: "Сдача работ",
  review: "Рецензирование",
  rework: "Доработка",
  completed: "Завершён",
  completedWithExceptions: "Завершён с исключениями",
  cancelled: "Отменён",
};

export const cycleStateStatus: Record<CycleState, StatusVariant> = {
  draft: "info",
  submission: "success",
  review: "success",
  rework: "success",
  completed: "success",
  completedWithExceptions: "success",
  cancelled: "error",
};

export const reviewStateLabel: Record<ReviewState, string> = {
  notStarted: "Не начата",
  open: "Открыта",
  completed: "Завершена",
  completedWithoutRemarks: "Без замечаний",
  excluded: "Пропущена",
  cancelled: "Отменена",
};

export const reviewStateStatus: Record<ReviewState, StatusVariant> = {
  notStarted: "info",
  open: "warning",
  completed: "success",
  completedWithoutRemarks: "success",
  excluded: "error",
  cancelled: "error",
};

export const remarkStateLabel: Record<RemarkState, string> = {
  new: "Новое",
  accepted: "Принято",
  disputed: "Оспорено",
  inReview: "На проверке",
  confirmed: "Подтверждено",
  rejected: "Отклонено",
  excluded: "Исключено",
};

export const remarkStateStatus: Record<RemarkState, StatusVariant> = {
  new: "info",
  accepted: "warning",
  disputed: "warning",
  inReview: "warning",
  confirmed: "success",
  rejected: "error",
  excluded: "error",
};

export const roleLabel: Record<Role, string> = {
  teacher: "Преподаватель",
  member: "Участник команды",
  coordinator: "Координатор команды",
  reviewer: "Рецензент",
  assignee: "Исполнитель доработки",
};

export const courseRoleLabel: Record<CourseRole, string> = {
  teacher: "Преподаватель",
  student: "Участник команды",
};

export const stageKeys = ["setup", "submission", "review", "rework", "result"] as const;
export type StageKey = (typeof stageKeys)[number];

export const stageLabels: Record<StageKey, string> = {
  setup: "Настройка",
  submission: "Сдача работ",
  review: "Рецензирование",
  rework: "Доработка",
  result: "Итоги",
};

export const cycleStage = (state: CycleState): StageKey => {
  switch (state) {
    case "draft":
      return "setup";
    case "submission":
      return "submission";
    case "review":
      return "review";
    case "rework":
      return "rework";
    default:
      return "result";
  }
};

export const historyActionLabel = (item: {
  action: string;
  versionNumber?: number | null;
  remarkNumber?: number | null;
  noRemarks?: boolean | null;
}): string => {
  const remark = item.remarkNumber ? ` ${String(item.remarkNumber).padStart(2, "0")}` : "";
  switch (item.action) {
    case "cycleCreated": return "Черновик цикла создан";
    case "cycleStarted": return "Сдача работ открыта";
    case "settingsUpdated": return "Настройки цикла обновлены";
    case "entriesReplaced": return "Команды и проверяющие назначены";
    case "versionSubmitted": return `Сдана версия ${item.versionNumber ?? ""}`;
    case "reviewOpened": return "Рецензирование открыто";
    case "remarkPublished": return `Опубликовано замечание${remark}`;
    case "remarkAccepted": return `Замечание${remark} принято`;
    case "remarkDisputed": return `Замечание${remark} оспорено`;
    case "disputeResolved": return `Спор по замечанию${remark} рассмотрен`;
    case "remarkWithdrawn": return `Замечание${remark} отозвано`;
    case "remarkClarified": return `Уточнение к замечанию${remark}`;
    case "taskReassigned": return `Задача замечания${remark} изменена`;
    case "reviewCompleted": return item.noRemarks ? "Рецензия завершена без замечаний" : "Рецензия завершена";
    case "reworkOpened": return "Доработка открыта";
    case "attemptSubmitted": return `Исправление по замечанию${remark} отправлено`;
    case "attemptConfirmed": return `Исправление по замечанию${remark} подтверждено`;
    case "attemptReturned": return `Исправление по замечанию${remark} возвращено`;
    case "deadlineExtended": return "Срок этапа продлён";
    case "exceptionAdded": return "Оформлено исключение";
    case "assignmentReplaced": return "Назначение заменено";
    case "close": return "Цикл завершён";
    case "close-with-exceptions": return "Цикл завершён с исключениями";
    case "cancel": return "Цикл отменён";
    default: return item.action;
  }
};

export const formatDate = (iso: string, timeZone?: string) =>
  new Date(iso).toLocaleDateString("ru-RU", { day: "numeric", month: "long", timeZone });

export const formatDateTime = (iso: string, timeZone?: string) =>
  new Date(iso).toLocaleString("ru-RU", {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  });

export const initials = (displayName: string) =>
  displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
