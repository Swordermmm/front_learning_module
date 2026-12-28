import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSession } from "@/app/session";
import { useAsync } from "@/app/useAsync";
import { completeReview, getReview, getVersionFile, publishRemark } from "@/api/api";
import { PageLayout, PageHeader, SectionCard, InfoRow, ListRow, StagePanel } from "@/components/layout/Layout";
import { Button } from "@/components/UI/Button/Button";
import { Modal } from "@/components/UI/Modal/Modal";
import { TextField } from "@/components/UI/TextField/TextField";
import { Status } from "@/components/UI/Status/Status";
import {
  courseRoleLabel,
  cycleStage,
  cycleStateLabel,
  cycleStateStatus,
  formatDate,
  remarkStateLabel,
} from "@/app/labels";

export const ReviewPage = () => {
  const { entryId = "" } = useParams();
  const { me } = useSession();
  const navigate = useNavigate();
  const { data: review, error, loading, reload } = useAsync(() => getReview(entryId), [entryId]);
  const [criterionId, setCriterionId] = useState("");
  const [problem, setProblem] = useState("");
  const [justification, setJustification] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const course = me?.courses[0];

  const openPdf = async () => {
    if (!review) return;
    const blob = await getVersionFile(review.reviewVersion.id);
    window.open(URL.createObjectURL(blob), "_blank");
  };

  const publish = async () => {
    if (!review) return;
    setBusy(true);
    setFailure(null);
    try {
      await publishRemark(entryId, { expectedVersion: review.entry.version, criterionId, problem, justification });
      setProblem("");
      setJustification("");
      await reload();
    } catch (err) {
      setFailure(err instanceof Error ? err.message : "Повторите позже.");
    } finally {
      setBusy(false);
    }
  };

  const complete = async () => {
    if (!review) return;
    setBusy(true);
    setFailure(null);
    try {
      await completeReview(entryId, { expectedVersion: review.entry.version });
      setConfirmOpen(false);
      await reload();
    } catch (err) {
      setFailure(err instanceof Error ? err.message : "Повторите позже.");
    } finally {
      setBusy(false);
    }
  };

  if (loading || error || !review) {
    return (
      <PageLayout courseTitle={course?.course.title ?? "Рецензия и доработка"} crumbs={[{ label: "Циклы", to: "/" }]}>
        <PageHeader title="Рецензия" lead={error ?? "Загружаем рецензию."} />
        {error && <div><Button onClick={() => void reload()}>Повторить запрос</Button></div>}
      </PageLayout>
    );
  }

  const actions = review.entry.allowedActions;
  const completed = review.completedAt !== null;

  return (
    <PageLayout
      courseTitle={course?.course.title ?? "Проектный практикум"}
      userName={me?.user.displayName}
      roleLabel={course ? courseRoleLabel[course.courseRole] : undefined}
      crumbs={[
        { label: course?.course.title ?? "Курс", to: "/" },
        { label: `Задание ${review.entry.team.name}`, to: `/entries/${entryId}` },
        { label: "Рецензия" },
      ]}
      aside={
        <StagePanel
          title={review.entry.team.name}
          subtitle={`${course?.course.title ?? ""} / Рецензия`}
          active={cycleStage(review.cycle.state)}
        />
      }
      demo={[{ label: "Назад", onClick: () => navigate(`/entries/${entryId}`) }]}
    >
      <PageHeader
        status={{ variant: cycleStateStatus[review.cycle.state], label: cycleStateLabel[review.cycle.state] }}
        stage={completed ? (review.noRemarks ? "Без замечаний" : "Завершена") : "Открыта"}
        title={`Рецензия · ${review.entry.team.name}`}
        lead={`Исходная версия v${review.reviewVersion.number} · срок до ${formatDate(review.deadlines.reviewDueAt)}.`}
      />
      <SectionCard title="Исходная версия">
        <InfoRow label={`v${review.reviewVersion.number} · ${review.reviewVersion.filename}`}>
          <Button variant="secondary" onClick={() => void openPdf()}>Открыть PDF</Button>
        </InfoRow>
      </SectionCard>

      <SectionCard title="Критерии">
        {review.criteria.map((c) => (
          <InfoRow key={c.id} label={`${c.position}. ${c.title}`}>
            {c.description ?? "—"}
          </InfoRow>
        ))}
      </SectionCard>

      <SectionCard title="Замечания">
        {review.remarks.length === 0 && (
          <p style={{ margin: 0, color: "var(--color-text-muted)" }}>Замечаний пока нет.</p>
        )}
        {review.remarks.map((r) => (
          <ListRow
            key={r.id}
            left={remarkStateLabel[r.state]}
            title={`Замечание ${String(r.number).padStart(2, "0")}`}
            caption={r.problem}
            onClick={() => navigate(`/remarks/${r.id}`)}
          />
        ))}
      </SectionCard>

      {actions.includes("publishRemark") && !completed && (
        <SectionCard title="Новое замечание">
          <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 14, fontWeight: 600 }}>
            Критерий
            <select
              value={criterionId}
              onChange={(e) => setCriterionId(e.target.value)}
              style={{ height: 44, borderRadius: 8, border: "1px solid var(--color-border-control)", padding: "0 12px", font: "inherit" }}
            >
              <option value="">Выберите критерий</option>
              {review.criteria.map((c) => (
                <option key={c.id} value={c.id}>{`${c.position}. ${c.title}`}</option>
              ))}
            </select>
          </label>
          <TextField label="Проблема" multiline value={problem} onChange={(e) => setProblem(e.target.value)} />
          <TextField label="Обоснование" multiline value={justification} onChange={(e) => setJustification(e.target.value)} />
          {failure && <Status variant="error">{failure}</Status>}
          <div>
            <Button isLoading={busy} disabled={!criterionId || !problem.trim() || !justification.trim()} onClick={() => void publish()}>
              Опубликовать замечание
            </Button>
          </div>
        </SectionCard>
      )}

      {actions.includes("completeReview") && !completed && (
        <div>
          <Button variant="secondary" onClick={() => setConfirmOpen(true)}>Завершить рецензию</Button>
        </div>
      )}

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={review.remarks.length === 0 ? "Завершить без замечаний?" : "Завершить рецензию?"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>Назад</Button>
            <Button isLoading={busy} onClick={() => void complete()}>Завершить</Button>
          </>
        }
      >
        <p style={{ margin: 0 }}>
          {review.remarks.length === 0
            ? "Рецензия будет завершена явно без замечаний."
            : `Опубликовано замечаний: ${review.remarks.length}. Рецензия будет завершена.`}
        </p>
        {failure && <Status variant="error">{failure}</Status>}
      </Modal>
    </PageLayout>
  );
};
