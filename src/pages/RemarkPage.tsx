import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSession } from "@/app/session";
import { useAsync } from "@/app/useAsync";
import {
  acceptRemark,
  clarifyRemark,
  confirmAttempt,
  disputeRemark,
  getAssignees,
  getEntry,
  getRemark,
  reassignTask,
  resolveDispute,
  returnAttempt,
  submitAttempt,
  withdrawRemark,
} from "@/api/api";
import type { AssigneeOptions, DisputeDecision } from "@/types/api";
import {
  PageLayout,
  PageHeader,
  SectionCard,
  InfoRow,
  StagePanel,
} from "@/components/layout/Layout";
import { Button } from "@/components/UI/Button/Button";
import { Modal } from "@/components/UI/Modal/Modal";
import { TextField } from "@/components/UI/TextField/TextField";
import { Status } from "@/components/UI/Status/Status";
import {
  courseRoleLabel,
  cycleStage,
  cycleStateLabel,
  formatDate,
  formatDateTime,
  remarkStateLabel,
  remarkStateStatus,
} from "@/app/labels";

type RemarkAction =
  | "accept"
  | "dispute"
  | "resolve"
  | "withdraw"
  | "reassign"
  | "clarify"
  | "attempt"
  | "return";

const attemptStateLabel = { pending: "На проверке", confirmed: "Подтверждено", returned: "Возвращено" } as const;

const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const RemarkPage = () => {
  const { remarkId = "" } = useParams();
  const { me } = useSession();
  const navigate = useNavigate();
  const { data, error, loading, reload } = useAsync(
    async () => {
      const card = await getRemark(remarkId);
      const entry = await getEntry(card.entry.id);
      return { card, entry };
    },
    [remarkId],
  );
  const [action, setAction] = useState<RemarkAction | null>(null);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [assignees, setAssignees] = useState<AssigneeOptions | null>(null);
  const [reason, setReason] = useState("");
  const [text, setText] = useState("");
  const [location, setLocation] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [workVersionId, setWorkVersionId] = useState("");
  const [decision, setDecision] = useState<DisputeDecision>("accept");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  const course = me?.courses[0];

  const open = async (next: RemarkAction, nextAttemptId?: string) => {
    setAction(next);
    setAttemptId(nextAttemptId ?? null);
    setFailure(null);
    setReason("");
    setText("");
    setLocation("");
    setAssigneeId("");
    setWorkVersionId("");
    setDecision("accept");
    if (data) setDueAt(toLocalInput(data.card.task?.dueAt ?? data.card.remark.dueAt ?? new Date(Date.now() + 86400000).toISOString()));
    if (next === "accept" || next === "resolve" || next === "reassign") {
      setAssignees(await getAssignees(remarkId));
    } else {
      setAssignees(null);
    }
  };

  const submit = async () => {
    if (!data || !action) return;
    const { card } = data;
    setBusy(true);
    setFailure(null);
    try {
      const expectedVersion = card.version;
      const dueIso = dueAt ? new Date(dueAt).toISOString() : undefined;
      if (action === "accept") await acceptRemark(remarkId, { expectedVersion, assigneeId, dueAt: dueIso! });
      if (action === "dispute") await disputeRemark(remarkId, { expectedVersion, reason });
      if (action === "resolve")
        await resolveDispute(remarkId, {
          expectedVersion,
          decision,
          reason,
          assigneeId: decision === "accept" ? assigneeId : null,
          dueAt: decision === "accept" ? dueIso! : null,
        });
      if (action === "withdraw") await withdrawRemark(remarkId, { expectedVersion, reason });
      if (action === "reassign")
        await reassignTask(remarkId, {
          expectedVersion,
          reason,
          assigneeId: assigneeId || null,
          dueAt: dueIso ?? null,
        });
      if (action === "clarify") await clarifyRemark(remarkId, { expectedVersion, text });
      if (action === "attempt") await submitAttempt(remarkId, { expectedVersion, workVersionId, location });
      if (action === "return" && attemptId) await returnAttempt(remarkId, attemptId, { expectedVersion, reason });
      setAction(null);
      await reload();
    } catch (err) {
      setFailure(err instanceof Error ? err.message : "Повторите позже.");
    } finally {
      setBusy(false);
    }
  };

  const confirm = async (id: string) => {
    if (!data) return;
    setBusy(true);
    try {
      await confirmAttempt(remarkId, id, { expectedVersion: data.card.version });
      await reload();
    } catch (err) {
      setFailure(err instanceof Error ? err.message : "Повторите позже.");
    } finally {
      setBusy(false);
    }
  };

  if (loading || error || !data) {
    return (
      <PageLayout courseTitle={course?.course.title ?? "Рецензия и доработка"} crumbs={[{ label: "Циклы", to: "/" }]}>
        <PageHeader title="Замечание" lead={error ?? "Загружаем карточку замечания."} />
        {error && (
          <div>
            <Button onClick={() => void reload()}>Повторить запрос</Button>
          </div>
        )}
      </PageLayout>
    );
  }

  const { card, entry } = data;
  const reviewVersion = entry.versions.find((v) => v.id === card.reviewVersionId);
  const actions = card.allowedActions;
  const cycleId = card.cycle.id;

  const modalTitle: Record<RemarkAction, string> = {
    accept: "Принять и назначить",
    dispute: "Оспорить замечание",
    resolve: "Решение по спору",
    withdraw: "Отозвать замечание",
    reassign: "Изменить задачу",
    clarify: "Уточнение к замечанию",
    attempt: "Предъявить исправление",
    return: "Вернуть исправление",
  };

  return (
    <PageLayout
      courseTitle={course?.course.title ?? "Проектный практикум"}
      userName={me?.user.displayName}
      roleLabel={course ? courseRoleLabel[course.courseRole] : undefined}
      crumbs={[
        { label: course?.course.title ?? "Курс", to: "/" },
        { label: "Замечания", to: `/cycles/${cycleId}/queue` },
        { label: `Замечание ${String(card.remark.number).padStart(2, "0")}` },
      ]}
      aside={
        <StagePanel
          title={entry.assignment.title}
          subtitle={`${entry.cycle.id ? course?.course.title ?? "" : ""} / Задание ${entry.assignment.number}`}
          active={cycleStage(card.cycle.state)}
        />
      }
      demo={[
        { label: "Назад", onClick: () => navigate(`/cycles/${cycleId}/queue`) },
        { label: "Все этапы", onClick: () => navigate(`/cycles/${cycleId}`) },
      ]}
    >
      <PageHeader
        status={{ variant: remarkStateStatus[card.remark.state], label: remarkStateLabel[card.remark.state] }}
        stage={cycleStateLabel[card.cycle.state]}
        title={`Замечание ${String(card.remark.number).padStart(2, "0")}`}
        lead={`${card.entry.team.name} · ${entry.assignment.title.toLowerCase()} · исходная версия v${reviewVersion?.number ?? 1}.`}
      />
      <SectionCard title="Замечание рецензента">
        <InfoRow label="Критерий">{card.remark.criterion.title}</InfoRow>
        <InfoRow label="Проблема">{card.remark.problem}</InfoRow>
        <InfoRow label="Обоснование">{card.justification}</InfoRow>
        <InfoRow label="Автор и версия">
          {`${card.author.displayName} · исходная v${reviewVersion?.number ?? 1}`}
        </InfoRow>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {actions.includes("acceptRemark") && <Button onClick={() => void open("accept")}>Принять и назначить</Button>}
          {actions.includes("disputeRemark") && <Button variant="secondary" onClick={() => void open("dispute")}>Оспорить</Button>}
          {actions.includes("resolveDispute") && <Button onClick={() => void open("resolve")}>Рассмотреть спор</Button>}
          {actions.includes("withdrawRemark") && <Button variant="secondary" onClick={() => void open("withdraw")}>Отозвать</Button>}
          {actions.includes("reassignTask") && <Button variant="secondary" onClick={() => void open("reassign")}>Изменить задачу</Button>}
          {actions.includes("clarifyRemark") && <Button variant="secondary" onClick={() => void open("clarify")}>Добавить уточнение</Button>}
          {actions.includes("submitAttempt") && <Button onClick={() => void open("attempt")}>Предъявить исправление</Button>}
        </div>
        {failure && !action && <Status variant="error">{failure}</Status>}
      </SectionCard>

      {card.clarifications.length > 0 && (
        <SectionCard title="Уточнения">
          {card.clarifications.map((c) => (
            <InfoRow key={c.id} label={`${c.author.displayName} · ${formatDate(c.createdAt)}`}>
              {c.text}
            </InfoRow>
          ))}
        </SectionCard>
      )}

      {card.dispute && (
        <SectionCard title="Возражение координатора">
          <InfoRow label="Причина">{card.dispute.reason}</InfoRow>
          <InfoRow label="Автор">{`${card.dispute.author.displayName} · ${formatDateTime(card.dispute.createdAt)}`}</InfoRow>
        </SectionCard>
      )}

      {card.resolution && (
        <SectionCard title="Решение по спору">
          <InfoRow label="Решение">
            <Status variant={card.resolution.decision === "accept" ? "success" : "error"}>
              {card.resolution.decision === "accept" ? "Спор принят" : "Замечание отклонено"}
            </Status>
          </InfoRow>
          <InfoRow label="Причина">{card.resolution.reason}</InfoRow>
          <InfoRow label="Преподаватель">{card.resolution.teacher.displayName}</InfoRow>
        </SectionCard>
      )}

      {card.withdrawal && (
        <SectionCard title="Отзыв замечания">
          <InfoRow label="Основание">{card.withdrawal.reason}</InfoRow>
          <InfoRow label="Преподаватель">{card.withdrawal.teacher.displayName}</InfoRow>
        </SectionCard>
      )}

      {card.task && (
        <SectionCard title="Задача доработки">
          <InfoRow label="Исполнитель">{card.task.assignee.displayName}</InfoRow>
          <InfoRow label="Срок">{formatDateTime(card.task.dueAt)}</InfoRow>
          <InfoRow label="Статус">
            <Status variant={card.task.isActive ? "warning" : "info"}>
              {card.task.isActive ? (card.task.isOverdue ? "Просрочена" : "Активна") : "Закрыта"}
            </Status>
          </InfoRow>
        </SectionCard>
      )}

      {card.attempts.length > 0 && (
        <SectionCard title="Попытки исправления">
          {card.attempts.map((attempt) => (
            <div key={attempt.id} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <InfoRow label={`Попытка ${attempt.number} · v${attempt.versionNumber}`}>
                <Status variant={attempt.state === "confirmed" ? "success" : attempt.state === "returned" ? "error" : "warning"}>
                  {attemptStateLabel[attempt.state]}
                </Status>
              </InfoRow>
              <InfoRow label="Место изменения">{attempt.location}</InfoRow>
              {attempt.returnReason && <InfoRow label="Причина возврата">{attempt.returnReason}</InfoRow>}
              {attempt.state === "pending" && (
                <div style={{ display: "flex", gap: 8 }}>
                  {actions.includes("confirmAttempt") && (
                    <Button isLoading={busy} onClick={() => void confirm(attempt.id)}>Подтвердить</Button>
                  )}
                  {actions.includes("returnAttempt") && (
                    <Button variant="secondary" onClick={() => void open("return", attempt.id)}>Вернуть с причиной</Button>
                  )}
                </div>
              )}
            </div>
          ))}
        </SectionCard>
      )}

      <Modal
        open={action !== null}
        onClose={() => setAction(null)}
        title={action ? modalTitle[action] : ""}
        footer={
          <>
            <Button variant="secondary" onClick={() => setAction(null)}>Назад</Button>
            <Button
              isLoading={busy}
              disabled={
                (action === "accept" && (!assigneeId || !dueAt)) ||
                (action === "resolve" && (!reason.trim() || (decision === "accept" && (!assigneeId || !dueAt)))) ||
                ((action === "dispute" || action === "withdraw" || action === "return" || action === "reassign") && !reason.trim()) ||
                (action === "clarify" && !text.trim()) ||
                (action === "attempt" && (!workVersionId || !location.trim()))
              }
              onClick={() => void submit()}
            >
              Подтвердить
            </Button>
          </>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {(action === "accept" || action === "reassign" || (action === "resolve" && decision === "accept")) && assignees && (
            <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 14, fontWeight: 600 }}>
              Исполнитель
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                style={{ height: 44, borderRadius: 8, border: "1px solid var(--color-border-control)", padding: "0 12px", font: "inherit" }}
              >
                <option value="">Выберите участника</option>
                {assignees.assignees.map((u) => (
                  <option key={u.id} value={u.id}>{u.displayName}</option>
                ))}
              </select>
            </label>
          )}
          {(action === "accept" || action === "reassign" || (action === "resolve" && decision === "accept")) && (
            <TextField
              label="Срок исправления"
              type="datetime-local"
              value={dueAt}
              onChange={(e) => setDueAt(e.target.value)}
              helperText={`Не позже ${formatDate(assignees?.reworkDueAt ?? card.remark.dueAt ?? new Date().toISOString())}.`}
            />
          )}
          {action === "resolve" && (
            <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 14, fontWeight: 600 }}>
              Решение
              <select
                value={decision}
                onChange={(e) => setDecision(e.target.value as DisputeDecision)}
                style={{ height: 44, borderRadius: 8, border: "1px solid var(--color-border-control)", padding: "0 12px", font: "inherit" }}
              >
                <option value="accept">Принять спор и назначить доработку</option>
                <option value="reject">Отклонить замечание</option>
              </select>
            </label>
          )}
          {action === "attempt" && (
            <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 14, fontWeight: 600 }}>
              Версия работы
              <select
                value={workVersionId}
                onChange={(e) => setWorkVersionId(e.target.value)}
                style={{ height: 44, borderRadius: 8, border: "1px solid var(--color-border-control)", padding: "0 12px", font: "inherit" }}
              >
                <option value="">Выберите версию</option>
                {card.availableVersions.map((v) => (
                  <option key={v.id} value={v.id}>{`v${v.number} · ${v.filename}`}</option>
                ))}
              </select>
            </label>
          )}
          {action === "attempt" && (
            <TextField label="Место изменения" multiline value={location} onChange={(e) => setLocation(e.target.value)} />
          )}
          {action === "clarify" && (
            <TextField label="Текст уточнения" multiline value={text} onChange={(e) => setText(e.target.value)} />
          )}
          {(action === "dispute" || action === "withdraw" || action === "return" || action === "reassign" || action === "resolve") && (
            <TextField label="Причина" multiline value={reason} onChange={(e) => setReason(e.target.value)} />
          )}
          {failure && <Status variant="error">{failure}</Status>}
        </div>
      </Modal>
    </PageLayout>
  );
};
