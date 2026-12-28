import { useNavigate, useParams } from "react-router-dom";
import { useSession } from "@/app/session";
import { useAsync } from "@/app/useAsync";
import { getCycle, getCycleQueue } from "@/api/api";
import {
  PageLayout,
  PageHeader,
  SectionCard,
  InfoRow,
  ListRow,
  StagePanel,
} from "@/components/layout/Layout";
import { Button } from "@/components/UI/Button/Button";
import {
  courseRoleLabel,
  cycleStage,
  cycleStateLabel,
  cycleStateStatus,
  formatDate,
  remarkStateLabel,
  reviewStateLabel,
} from "@/app/labels";

export const QueuePage = () => {
  const { cycleId = "" } = useParams();
  const { me } = useSession();
  const navigate = useNavigate();
  const { data, error, loading, reload } = useAsync(
    async () => ({ cycle: await getCycle(cycleId), queue: await getCycleQueue(cycleId) }),
    [cycleId],
  );
  const course = me?.courses[0];

  if (loading || error || !data) {
    return (
      <PageLayout courseTitle={course?.course.title ?? "Рецензия и доработка"} crumbs={[{ label: "Циклы", to: "/" }]}>
        <PageHeader title="Очередь замечаний" lead={error ?? "Загружаем очередь."} />
        {error && (
          <div>
            <Button onClick={() => void reload()}>Повторить запрос</Button>
          </div>
        )}
      </PageLayout>
    );
  }

  const { cycle, queue } = data;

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
      demo={[
        { label: "Назад", onClick: () => navigate(`/cycles/${cycleId}`) },
        { label: "Все этапы", onClick: () => navigate(`/cycles/${cycleId}`) },
      ]}
    >
      <PageHeader
        status={{ variant: cycleStateStatus[cycle.state], label: cycleStateLabel[cycle.state] }}
        stage={cycleStateLabel[cycle.state]}
        title="Очередь замечаний"
        lead={`${cycle.course.title} · доступные работы, задачи и события.`}
      />
      <SectionCard title="Очередь по состояниям">
        {queue.entries.map((item) =>
          item.remarks.length > 0 ? (
            item.remarks.map((remark) => (
              <ListRow
                key={remark.id}
                left={`${remarkStateLabel[remark.state]} · ${item.entry.team.name}`}
                title={`Замечание ${String(remark.number).padStart(2, "0")} · ${
                  remark.assignee?.displayName ?? item.entry.coordinator.displayName
                }${remark.dueAt ? ` · до ${formatDate(remark.dueAt, cycle.course.timezone)}` : ""}`}
                onClick={() => navigate(`/remarks/${remark.id}`)}
              />
            ))
          ) : (
            <ListRow
              key={item.entry.id}
              plain
              left={`${reviewStateLabel[item.entry.reviewState]} · ${item.entry.team.name}`}
              title={
                item.entry.reviewState === "completedWithoutRemarks" || item.entry.reviewState === "completed"
                  ? "Рецензия завершена"
                  : item.entry.reviewState === "open"
                    ? "Рецензия открыта"
                    : "Ожидает сдачи"
              }
              onClick={() => navigate(`/entries/${item.entry.id}`)}
            />
          ),
        )}
        <InfoRow label="Работы в цикле">{`${queue.entries.length} команды`}</InfoRow>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button onClick={() => navigate(`/cycles/${cycleId}/history`)}>Открыть историю</Button>
          <Button variant="secondary" onClick={() => navigate(`/cycles/${cycleId}/notifications`)}>
            Уведомления
          </Button>
        </div>
      </SectionCard>
    </PageLayout>
  );
};
