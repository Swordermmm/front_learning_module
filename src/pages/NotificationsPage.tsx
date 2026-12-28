import { useNavigate, useParams } from "react-router-dom";
import { useSession } from "@/app/session";
import { useAsync } from "@/app/useAsync";
import { getCycle, getCycleNotifications } from "@/api/api";
import { PageLayout, PageHeader, SectionCard, ListRow, StagePanel } from "@/components/layout/Layout";
import { Button } from "@/components/UI/Button/Button";
import {
  courseRoleLabel,
  cycleStage,
  cycleStateLabel,
  cycleStateStatus,
  formatDateTime,
  historyActionLabel,
} from "@/app/labels";

export const NotificationsPage = () => {
  const { cycleId = "" } = useParams();
  const { me } = useSession();
  const navigate = useNavigate();
  const { data, error, loading, reload } = useAsync(
    async () => ({ cycle: await getCycle(cycleId), notifications: await getCycleNotifications(cycleId) }),
    [cycleId],
  );
  const course = me?.courses[0];

  if (loading || error || !data) {
    return (
      <PageLayout courseTitle={course?.course.title ?? "Рецензия и доработка"} crumbs={[{ label: "Циклы", to: "/" }]}>
        <PageHeader title="Уведомления" lead={error ?? "Загружаем входящие."} />
        {error && (
          <div>
            <Button onClick={() => void reload()}>Повторить запрос</Button>
          </div>
        )}
      </PageLayout>
    );
  }

  const { cycle, notifications } = data;

  const open = (target: string, entryId: string | null, remarkId: string | null) => {
    if (target === "remark" && remarkId) navigate(`/remarks/${remarkId}`);
    else if (target === "entry" && entryId) navigate(`/entries/${entryId}`);
    else if (target === "result") navigate(`/cycles/${cycleId}/result`);
    else navigate(`/cycles/${cycleId}`);
  };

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
        title="Уведомления"
        lead="Входящие события курса; собственные действия исключены."
      />
      <SectionCard title="Входящие">
        {notifications.items.length === 0 && (
          <p style={{ margin: 0, color: "var(--color-text-muted)" }}>Пока нет входящих событий.</p>
        )}
        {notifications.items.map((item) => (
          <ListRow
            key={item.id}
            title={historyActionLabel(item)}
            caption={`${item.actor?.displayName ?? "Система"} · ${formatDateTime(item.createdAt, cycle.course.timezone)}`}
            onClick={() => open(item.target, item.entryId, item.remarkId)}
          />
        ))}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button variant="secondary" onClick={() => navigate(`/cycles/${cycleId}/queue`)}>
            Очередь
          </Button>
          <Button variant="secondary" onClick={() => navigate(`/cycles/${cycleId}/history`)}>
            История
          </Button>
        </div>
      </SectionCard>
    </PageLayout>
  );
};
