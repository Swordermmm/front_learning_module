import { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSession } from "@/app/session";
import { useAsync } from "@/app/useAsync";
import { getArtifact, getEntry, getVersionFile, submitVersion, uploadArtifact } from "@/api/api";
import type { ArtifactInfo } from "@/types/api";
import { PageLayout, PageHeader, SectionCard, InfoRow, ListRow, StagePanel } from "@/components/layout/Layout";
import { Button } from "@/components/UI/Button/Button";
import { Status } from "@/components/UI/Status/Status";
import {
  courseRoleLabel,
  cycleStage,
  cycleStateLabel,
  cycleStateStatus,
  formatDateTime,
  remarkStateLabel,
  reviewStateLabel,
} from "@/app/labels";

const artifactStatusLabel = { checking: "Проверка", ready: "Готов к сдаче", quarantined: "Карантин", failed: "Сбой проверки" } as const;
const artifactStatusVariant = { checking: "warning", ready: "success", quarantined: "error", failed: "error" } as const;

export const EntryPage = () => {
  const { entryId = "" } = useParams();
  const { me } = useSession();
  const navigate = useNavigate();
  const { data: entry, error, loading, reload } = useAsync(() => getEntry(entryId), [entryId]);
  const fileRef = useRef<HTMLInputElement>(null);
  const [artifact, setArtifact] = useState<ArtifactInfo | null>(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const course = me?.courses[0];

  const openPdf = async (versionId: string) => {
    const blob = await getVersionFile(versionId);
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
  };

  const onFile = async (file: File) => {
    setBusy(true);
    setFailure(null);
    try {
      const uploaded = await uploadArtifact(entryId, file);
      setArtifact(uploaded);
      let current = uploaded;
      while (current.state === "checking") {
        current = await getArtifact(current.id);
        setArtifact(current);
      }
    } catch (err) {
      setFailure(err instanceof Error ? err.message : "Повторите позже.");
    } finally {
      setBusy(false);
    }
  };

  const submit = async () => {
    if (!entry || !artifact || artifact.state !== "ready") return;
    setBusy(true);
    setFailure(null);
    try {
      await submitVersion(entryId, { expectedVersion: entry.entry.version, artifactId: artifact.id });
      setArtifact(null);
      await reload();
    } catch (err) {
      setFailure(err instanceof Error ? err.message : "Повторите позже.");
    } finally {
      setBusy(false);
    }
  };

  if (loading || error || !entry) {
    return (
      <PageLayout courseTitle={course?.course.title ?? "Рецензия и доработка"} crumbs={[{ label: "Циклы", to: "/" }]}>
        <PageHeader title="Работа и версии" lead={error ?? "Загружаем работу."} />
        {error && <div><Button onClick={() => void reload()}>Повторить запрос</Button></div>}
      </PageLayout>
    );
  }

  const actions = entry.entry.allowedActions;
  const cycleId = entry.cycle.id;

  return (
    <PageLayout
      courseTitle={entry.assignment.title ? course?.course.title ?? "Проектный практикум" : "Проектный практикум"}
      userName={me?.user.displayName}
      roleLabel={course ? courseRoleLabel[course.courseRole] : undefined}
      crumbs={[
        { label: course?.course.title ?? "Курс", to: "/" },
        { label: `Задание ${entry.assignment.number}`, to: `/cycles/${cycleId}` },
        { label: `Команда ${entry.entry.team.name}` },
      ]}
      aside={
        <StagePanel
          title={entry.assignment.title}
          subtitle={`${course?.course.title ?? ""} / Задание ${entry.assignment.number}`}
          active={cycleStage(entry.cycle.state)}
        />
      }
      demo={[{ label: "Назад", onClick: () => navigate(`/cycles/${cycleId}`) }]}
    >
      <PageHeader
        status={{ variant: cycleStateStatus[entry.cycle.state], label: cycleStateLabel[entry.cycle.state] }}
        stage={reviewStateLabel[entry.entry.reviewState]}
        title={`Работа команды ${entry.entry.team.name}`}
        lead={`${entry.assignment.title} · координатор ${entry.entry.coordinator.displayName}.`}
      />
      <SectionCard title="Версии работы">
        {entry.versions.length === 0 && (
          <p style={{ margin: 0, color: "var(--color-text-muted)" }}>Версии ещё не сданы.</p>
        )}
        {entry.versions.map((v) => (
          <InfoRow key={v.id} label={`v${v.number} · ${formatDateTime(v.submittedAt)}`}>
            <span style={{ display: "inline-flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              {v.filename}
              {v.isReviewVersion && <Status variant="info">Исходная для рецензии</Status>}
              {actions.includes("viewPdf") && (
                <Button variant="secondary" onClick={() => void openPdf(v.id)}>Открыть PDF</Button>
              )}
            </span>
          </InfoRow>
        ))}
      </SectionCard>

      {actions.includes("uploadFile") && (
        <SectionCard title="Подготовка файла">
          <input
            ref={fileRef}
            type="file"
            accept="application/pdf"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) void onFile(f); }}
          />
          {artifact && (
            <InfoRow label={artifact.filename}>
              <Status variant={artifactStatusVariant[artifact.state]}>{artifactStatusLabel[artifact.state]}</Status>
            </InfoRow>
          )}
          {failure && <Status variant="error">{failure}</Status>}
          <div>
            <Button isLoading={busy} disabled={!artifact || artifact.state !== "ready"} onClick={() => void submit()}>
              Сдать версию
            </Button>
          </div>
        </SectionCard>
      )}

      <SectionCard title="Замечания">
        {entry.remarks.length === 0 && (
          <p style={{ margin: 0, color: "var(--color-text-muted)" }}>Замечаний нет.</p>
        )}
        {entry.remarks.map((r) => (
          <ListRow
            key={r.id}
            left={`${remarkStateLabel[r.state]} · ${r.criterion.title}`}
            title={`Замечание ${String(r.number).padStart(2, "0")}`}
            caption={r.problem}
            onClick={() => navigate(`/remarks/${r.id}`)}
          />
        ))}
      </SectionCard>

      {entry.replacements.length > 0 && (
        <SectionCard title="История замен">
          {entry.replacements.map((r, i) => (
            <InfoRow key={i} label={`${r.role === "coordinator" ? "Координатор" : "Рецензент"} · ${formatDateTime(r.endedAt)}`}>
              {`${r.previous.displayName} → ${r.current.displayName} · ${r.reason}`}
            </InfoRow>
          ))}
        </SectionCard>
      )}
    </PageLayout>
  );
};
