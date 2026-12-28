import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSession } from "@/app/session";
import { useAsync } from "@/app/useAsync";
import { createCycle, getAssignment } from "@/api/api";
import { PageLayout, PageHeader, SectionCard, InfoRow, ListRow, StagePanel } from "@/components/layout/Layout";
import { Button } from "@/components/UI/Button/Button";
import { Status } from "@/components/UI/Status/Status";
import { courseRoleLabel, cycleStage, cycleStateLabel } from "@/app/labels";

export const AssignmentPage = () => {
  const { assignmentId = "" } = useParams();
  const { me } = useSession();
  const navigate = useNavigate();
  const { data: card, error, loading, reload } = useAsync(() => getAssignment(assignmentId), [assignmentId]);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const course = me?.courses[0];

  const create = async () => {
    setBusy(true);
    setFailure(null);
    try {
      const now = Date.now();
      const iso = (d: number) => new Date(now + d * 86400000).toISOString();
      const settings = await createCycle(assignmentId, {
        deadlines: { submissionDueAt: iso(3), reviewDueAt: iso(6), reworkDueAt: iso(10) },
        criteria: [{ position: 1, title: "Обоснованность выводов", description: "Сопоставить результаты с выводами" }],
      });
      navigate(`/cycles/${settings.cycle.id}/settings`);
    } catch (err) {
      setFailure(err instanceof Error ? err.message : "Повторите позже.");
    } finally {
      setBusy(false);
    }
  };

  if (loading || error || !card) {
    return (
      <PageLayout courseTitle={course?.course.title ?? "Рецензия и доработка"} crumbs={[{ label: "Циклы", to: "/" }]}>
        <PageHeader title="Задание" lead={error ?? "Загружаем задание."} />
        {error && <div><Button onClick={() => void reload()}>Повторить запрос</Button></div>}
      </PageLayout>
    );
  }

  return (
    <PageLayout
      courseTitle={card.course.title}
      userName={me?.user.displayName}
      roleLabel={course ? courseRoleLabel[course.courseRole] : undefined}
      crumbs={[
        { label: card.course.title, to: "/" },
        { label: `Задание ${card.assignment.number}` },
      ]}
      aside={
        <StagePanel
          title={card.assignment.title}
          subtitle={`${card.course.title} / Задание ${card.assignment.number}`}
          active={card.cycle ? cycleStage(card.cycle.state) : "setup"}
        />
      }
      demo={[{ label: "Назад", onClick: () => navigate("/") }]}
    >
      <PageHeader
        status={card.cycle ? { variant: "info", label: cycleStateLabel[card.cycle.state] } : { variant: "info", label: "Черновик" }}
        stage="Настройка"
        title={card.assignment.title}
        lead={`${card.course.title} · условия задания и доступные команды.`}
      />
      <SectionCard title="Условия задания">
        <InfoRow label="Формат">{card.format}</InfoRow>
        <InfoRow label="Ожидаемый результат">{card.expectedResult}</InfoRow>
        <InfoRow label="Команды">{card.teams.map((t) => t.name).join(", ")}</InfoRow>
        {failure && <Status variant="error">{failure}</Status>}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {card.cycle ? (
            <Button onClick={() => navigate(`/cycles/${card.cycle!.id}`)}>Открыть цикл</Button>
          ) : (
            card.allowedActions.includes("createCycle") && (
              <Button isLoading={busy} onClick={() => void create()}>Создать черновик цикла</Button>
            )
          )}
        </div>
      </SectionCard>
      {card.cycle && (
        <SectionCard title="Цикл">
          <ListRow
            title={card.assignment.title}
            caption={cycleStateLabel[card.cycle.state]}
            onClick={() => navigate(`/cycles/${card.cycle!.id}`)}
          />
        </SectionCard>
      )}
    </PageLayout>
  );
};
