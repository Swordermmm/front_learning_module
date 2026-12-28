import { useNavigate, useParams } from "react-router-dom";
import { useSession } from "@/app/session";
import { useAsync } from "@/app/useAsync";
import { getCycle, getCycleHistory } from "@/api/api";
import { PageLayout, PageHeader, SectionCard, InfoRow, StagePanel } from "@/components/layout/Layout";
import { Button } from "@/components/UI/Button/Button";
import {
  courseRoleLabel,
  cycleStage,
  cycleStateLabel,
  cycleStateStatus,
  formatDateTime,
  historyActionLabel,
} from "@/app/labels";

export const HistoryPage = () => {
  const { cycleId = "" } = useParams();
  const { me } = useSession();
  const navigate = useNavigate();
  const { data, error, loading, reload } = useAsync(
    async () => ({ cycle: await getCycle(cycleId), history: await getCycleHistory(cycleId) }),
    [cycleId],
  );
  const course = me?.courses[0];

  if (loading || error || !data) {
    return (
      <PageLayout courseTitle={course?.course.title ?? "Рецензия и доработка"} crumbs={[{ label: "Циклы", to: "/" }]}>
        <PageHeader title="История цикла" lead={error ?? "Загружаем журнал."} />
        {error && (
          <div>
            <Button onClick={() => void reload()}>Повторить запрос</Button>
          </div>
        )}
      </PageLayout>
    );
  }

  const { cycle, history } = data;

  return (
    <PageLayout
      courseTitle={cycle.course.title}
      userName={me?.user.displayName}
      roleLabel={course ? courseRoleLabel[course.courseRole] : undefined}
      crumbs={[
        { label: cycle.course.title, to: "/" },
        { label: `Задание ${cycle.assignment.number}`, to: `/cycles/${cycleId}` },
        { label: "Очередь и история" },
      ]}
      aside={
        <StagePanel
          title={cycle.assignment.title}
          subtitle={`${cycle.course.title} / Задание ${cycle.assignment.number}`}
          active={cycleStage(cycle.state)}
        />
      }
      demo={[{ label: "Назад", onClick: () => navigate(`/cycles/${cycleId}/queue`) }]}
    >
      <PageHeader
        status={{ variant: cycleStateStatus[cycle.state], label: cycleStateLabel[cycle.state] }}
        stage={cycleStateLabel[cycle.state]}
        title="История цикла"
        lead="Журнал событий от ранних к поздним."
      />
      <SectionCard title="Журнал цикла">
        {history.items.map((item) => (
          <InfoRow key={item.id} label={formatDateTime(item.createdAt, cycle.course.timezone)}>
            {item.actor?.displayName ?? "Система"} · {historyActionLabel(item)}
            {item.reason ? ` · ${item.reason}` : ""}
          </InfoRow>
        ))}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button variant="secondary" onClick={() => navigate(`/cycles/${cycleId}/queue`)}>
            Очередь
          </Button>
          <Button variant="secondary" onClick={() => navigate(`/cycles/${cycleId}/notifications`)}>
            Уведомления
          </Button>
        </div>
      </SectionCard>
    </PageLayout>
  );
};
