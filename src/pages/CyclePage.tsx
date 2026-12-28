import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSession } from "@/app/session";
import { useAsync } from "@/app/useAsync";
import {
  addException,
  cancelCycle,
  checkReadiness,
  closeCycle,
  closeWithExceptions,
  getCycle,
  openReview,
  openRework,
  startCycle,
} from "@/api/api";
import type { Readiness, Transition } from "@/types/api";
import {
  PageLayout,
  PageHeader,
  SectionCard,
  InfoRow,
  ListRow,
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
  cycleStateStatus,
  formatDateTime,
  reviewStateLabel,
} from "@/app/labels";

const transitionLabels: Record<Transition, string> = {
  start: "Открыть сдачу",
  openReview: "Открыть рецензирование",
  openRework: "Открыть доработку",
  close: "Завершить цикл",
  closeWithExceptions: "Завершить с исключениями",
};

export const CyclePage = () => {
  const { cycleId = "" } = useParams();
  const { me } = useSession();
  const navigate = useNavigate();
  const { data: cycle, error, loading, reload } = useAsync(() => getCycle(cycleId), [cycleId]);
  const [action, setAction] = useState<Transition | "cancel" | null>(null);
  const [readiness, setReadiness] = useState<Readiness | null>(null);
  const [reason, setReason] = useState("");
  const [exceptionReasons, setExceptionReasons] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  const course = me?.courses[0];

  const openTransition = async (next: Transition) => {
    setAction(next);
    setReadiness(null);
    setFailure(null);
    setReason("");
    setExceptionReasons({});
    setReadiness(await checkReadiness(cycleId, next));
  };

  const proceed = async () => {
    if (!cycle || !action || !readiness) return;
    setBusy(true);
    setFailure(null);
    try {
      const expectedVersion = readiness.cycle.version;
      if (action === "start") await startCycle(cycleId, { expectedVersion });
      if (action === "openReview") await openReview(cycleId, { expectedVersion });
      if (action === "openRework") await openRework(cycleId, { expectedVersion });
      if (action === "close") await closeCycle(cycleId, { expectedVersion });
      if (action === "closeWithExceptions")
        await closeWithExceptions(cycleId, {
          expectedVersion,
          exceptions: readiness.openRemarks.map((r) => ({
            remarkId: r.remarkId,
            expectedVersion: r.version,
            reason: exceptionReasons[r.remarkId] ?? "",
          })),
        });
      setAction(null);
      await reload();
    } catch (err) {
      setFailure(err instanceof Error ? err.message : "Повторите позже.");
    } finally {
      setBusy(false);
    }
  };

  const cancel = async () => {
    if (!cycle) return;
    setBusy(true);
    setFailure(null);
    try {
      await cancelCycle(cycleId, { expectedVersion: cycle.version, reason });
      setAction(null);
      await reload();
    } catch (err) {
      setFailure(err instanceof Error ? err.message : "Повторите позже.");
    } finally {
      setBusy(false);
    }
  };

  const addExceptionFor = async (targetType: "work" | "review", targetId: string) => {
    if (!cycle || !readiness) return;
    await addException(cycleId, {
      expectedVersion: readiness.cycle.version,
      targetType,
      targetId,
      reason,
    });
    setReadiness(await checkReadiness(cycleId, action as Transition));
    setReason("");
  };

  if (loading || error || !cycle) {
    return (
      <PageLayout courseTitle={course?.course.title ?? "Рецензия и доработка"} crumbs={[{ label: "Циклы", to: "/" }]}>
        <PageHeader title="Обзор цикла" lead={error ?? "Загружаем обзор цикла."} />
        {error && (
          <div>
            <Button onClick={() => void reload()}>Повторить запрос</Button>
          </div>
        )}
      </PageLayout>
    );
  }

  const stage = cycleStage(cycle.state);

  return (
    <PageLayout
      courseTitle={cycle.course.title}
      userName={me?.user.displayName}
      roleLabel={course ? courseRoleLabel[course.courseRole] : undefined}
      crumbs={[
        { label: cycle.course.title, to: "/" },
        { label: `Задание ${cycle.assignment.number}` },
        { label: "Обзор" },
      ]}
      aside={
        <StagePanel
          title={cycle.assignment.title}
          subtitle={`${cycle.course.title} / Задание ${cycle.assignment.number}`}
          active={stage}
        />
      }
      demo={[{ label: "Все этапы", onClick: () => navigate(`/cycles/${cycleId}/queue`) }]}
    >
      <PageHeader
        status={{ variant: cycleStateStatus[cycle.state], label: cycleStateLabel[cycle.state] }}
        stage={cycleStateLabel[cycle.state]}
        title={cycle.assignment.title}
        lead={`${cycle.course.title} · обзор цикла и доступные действия.`}
      />
      <SectionCard title="Обзор цикла">
        <InfoRow label="Срок этапа">
          {cycle.nextDueAt ? formatDateTime(cycle.nextDueAt, cycle.course.timezone) : "—"}
        </InfoRow>
        <InfoRow label="Команды">{cycle.counts.teams}</InfoRow>
        <InfoRow label="Сдано работ">{cycle.counts.submitted}</InfoRow>
        <InfoRow label="Рецензий завершено">{cycle.counts.reviewsCompleted}</InfoRow>
        <InfoRow label="Замечаний">
          {cycle.counts.remarks} · открытых {cycle.counts.open}
        </InfoRow>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {cycle.allowedActions.includes("start") && (
            <Button onClick={() => void openTransition("start")}>{transitionLabels.start}</Button>
          )}
          {cycle.allowedActions.includes("openReview") && (
            <Button onClick={() => void openTransition("openReview")}>{transitionLabels.openReview}</Button>
          )}
          {cycle.allowedActions.includes("openRework") && (
            <Button onClick={() => void openTransition("openRework")}>{transitionLabels.openRework}</Button>
          )}
          {cycle.allowedActions.includes("close") && (
            <Button onClick={() => void openTransition("close")}>{transitionLabels.close}</Button>
          )}
          {cycle.allowedActions.includes("closeWithExceptions") && (
            <Button variant="secondary" onClick={() => void openTransition("closeWithExceptions")}>
              {transitionLabels.closeWithExceptions}
            </Button>
          )}
          {cycle.allowedActions.includes("cancel") && (
            <Button variant="secondary" onClick={() => setAction("cancel")}>Отменить цикл</Button>
          )}
        </div>
      </SectionCard>
      <SectionCard title="Работы команд">
        {cycle.entries.map((entry) => (
          <ListRow
            key={entry.id}
            title={`Команда ${entry.team.name}`}
            caption={`${reviewStateLabel[entry.reviewState]} · замечаний: ${entry.remarkCount}`}
            onClick={() => navigate(`/entries/${entry.id}`)}
          />
        ))}
      </SectionCard>
      <SectionCard title="Разделы">
        <ListRow title="Очередь замечаний" caption="Работы, задачи и события" onClick={() => navigate(`/cycles/${cycleId}/queue`)} />
        <ListRow title="История цикла" caption="Журнал событий" onClick={() => navigate(`/cycles/${cycleId}/history`)} />
        <ListRow title="Уведомления" caption="Входящие события курса" onClick={() => navigate(`/cycles/${cycleId}/notifications`)} />
        <ListRow title="Итог цикла" caption="Сводка и исключения" onClick={() => navigate(`/cycles/${cycleId}/result`)} />
        {cycle.allowedActions.includes("editSettings") && (
          <ListRow title="Настройка цикла" caption="Сроки, критерии, команды" onClick={() => navigate(`/cycles/${cycleId}/settings`)} />
        )}
      </SectionCard>

      <Modal
        open={action !== null && action !== "cancel"}
        onClose={() => setAction(null)}
        title={action && action !== "cancel" ? transitionLabels[action] : ""}
        footer={
          <>
            <Button variant="secondary" onClick={() => setAction(null)}>Назад</Button>
            <Button
              isLoading={busy}
              disabled={
                !readiness ||
                (action === "closeWithExceptions"
                  ? readiness.openRemarks.some((r) => !(exceptionReasons[r.remarkId] ?? "").trim())
                  : !readiness.canProceed)
              }
              onClick={() => void proceed()}
            >
              Подтвердить
            </Button>
          </>
        }
      >
        {!readiness && <p>Проверяем готовность…</p>}
        {readiness && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {readiness.blockers.map((blocker) => (
              <div key={`${blocker.code}-${blocker.targetId}`} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <Status variant="warning">{blocker.message}</Status>
                {(blocker.targetType === "work" || blocker.targetType === "review") && (
                  <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
                    <TextField
                      label="Основание пропуска"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                    />
                    <Button
                      variant="secondary"
                      disabled={!reason.trim()}
                      onClick={() => void addExceptionFor(blocker.targetType as "work" | "review", blocker.targetId!)}
                    >
                      Оформить исключение
                    </Button>
                  </div>
                )}
              </div>
            ))}
            {action === "closeWithExceptions" &&
              readiness.openRemarks.map((r) => (
                <TextField
                  key={r.remarkId}
                  label={`Замечание ${String(r.number).padStart(2, "0")} · ${r.team.name} — основание`}
                  value={exceptionReasons[r.remarkId] ?? ""}
                  onChange={(e) => setExceptionReasons((prev) => ({ ...prev, [r.remarkId]: e.target.value }))}
                />
              ))}
            {readiness.canProceed && action !== "closeWithExceptions" && (
              <p>Препятствий нет. Переход будет выполнен сразу.</p>
            )}
            {failure && <Status variant="error">{failure}</Status>}
          </div>
        )}
      </Modal>

      <Modal
        open={action === "cancel"}
        onClose={() => setAction(null)}
        title="Отмена цикла"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAction(null)}>Назад</Button>
            <Button isLoading={busy} disabled={!reason.trim()} onClick={() => void cancel()}>
              Отменить цикл
            </Button>
          </>
        }
      >
        <TextField
          label="Причина отмены"
          multiline
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          helperText="Открытые замечания станут исключениями с этой причиной."
        />
        {failure && <Status variant="error">{failure}</Status>}
      </Modal>
    </PageLayout>
  );
};
