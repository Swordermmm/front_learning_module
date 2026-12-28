import { useNavigate, useParams } from "react-router-dom";
import { useSession } from "@/app/session";
import { useAsync } from "@/app/useAsync";
import { getCycleResult } from "@/api/api";
import { PageLayout, PageHeader, SectionCard, InfoRow, ListRow, StagePanel } from "@/components/layout/Layout";
import { Button } from "@/components/UI/Button/Button";
import {
  courseRoleLabel,
  cycleStage,
  cycleStateLabel,
  cycleStateStatus,
  formatDateTime,
  reviewStateLabel,
} from "@/app/labels";

export const ResultPage = () => {
  const { cycleId = "" } = useParams();
  const { me } = useSession();
  const navigate = useNavigate();
  const { data: result, error, loading, reload } = useAsync(() => getCycleResult(cycleId), [cycleId]);
  const course = me?.courses[0];

  if (loading || error || !result) {
    return (
      <PageLayout courseTitle={course?.course.title ?? "Рецензия и доработка"} crumbs={[{ label: "Циклы", to: "/" }]}>
        <PageHeader title="Итог цикла" lead={error ?? "Загружаем сводку."} />
        {error && (
          <div>
            <Button onClick={() => void reload()}>Повторить запрос</Button>
          </div>
        )}
      </PageLayout>
    );
  }

  return (
    <PageLayout
      courseTitle={course?.course.title ?? "Проектный практикум"}
      userName={me?.user.displayName}
      roleLabel={course ? courseRoleLabel[course.courseRole] : undefined}
      crumbs={[
        { label: course?.course.title ?? "Курс", to: "/" },
        { label: `Задание ${result.assignment.number}`, to: `/cycles/${cycleId}` },
        { label: "Итоги" },
      ]}
      aside={
        <StagePanel
          title={result.assignment.title}
          subtitle={`${course?.course.title ?? ""} / Задание ${result.assignment.number}`}
          active={cycleStage(result.cycle.state)}
        />
      }
      demo={[{ label: "Назад", onClick: () => navigate(`/cycles/${cycleId}`) }]}
    >
      <PageHeader
        status={{ variant: cycleStateStatus[result.cycle.state], label: cycleStateLabel[result.cycle.state] }}
        stage="Итоги"
        title="Итог цикла"
        lead={
          result.closedAt
            ? `Закрыт ${formatDateTime(result.closedAt, course?.course.timezone)}.`
            : "Предварительная сводка до закрытия цикла."
        }
      />
      <SectionCard title="Сводка">
        <InfoRow label="Команды">{result.counts.teams}</InfoRow>
        <InfoRow label="Сдано работ">{result.counts.submitted}</InfoRow>
        <InfoRow label="Рецензий завершено">{result.counts.reviewsCompleted}</InfoRow>
        <InfoRow label="Замечаний подтверждено">{result.counts.confirmed}</InfoRow>
        <InfoRow label="Замечаний отклонено">{result.counts.rejected}</InfoRow>
        <InfoRow label="Незакрытых замечаний">{result.counts.open}</InfoRow>
        <InfoRow label="Исключений">{result.counts.exceptions}</InfoRow>
        {result.cancellationReason && (
          <InfoRow label="Причина отмены">{result.cancellationReason}</InfoRow>
        )}
      </SectionCard>
      {result.exceptions.length > 0 && (
        <SectionCard title="Исключения">
          {result.exceptions.map((exception, index) => (
            <InfoRow
              key={`${exception.targetId}-${index}`}
              label={`${exception.team.name}${exception.remarkNumber ? ` · замечание ${String(exception.remarkNumber).padStart(2, "0")}` : ""}`}
            >
              {exception.reason}
            </InfoRow>
          ))}
        </SectionCard>
      )}
      <SectionCard title="Работы">
        {result.entries.map((entry) => (
          <ListRow
            key={entry.id}
            title={`Команда ${entry.team.name}`}
            caption={reviewStateLabel[entry.reviewState]}
            onClick={() => navigate(`/entries/${entry.id}`)}
          />
        ))}
        <div>
          <Button variant="secondary" onClick={() => navigate(`/cycles/${cycleId}`)}>
            Обзор цикла
          </Button>
        </div>
      </SectionCard>
    </PageLayout>
  );
};
