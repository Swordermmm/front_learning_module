import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSession } from "@/app/session";
import { ApiRequestError, getMyCycles } from "@/api/api";
import type { MyCycles } from "@/types/api";
import {
  PageLayout,
  PageHeader,
  SectionCard,
  InfoRow,
  ListRow,
  StagePanel,
} from "@/components/layout/Layout";
import { Button } from "@/components/UI/Button/Button";
import { courseRoleLabel, cycleStage, cycleStateLabel, formatDateTime } from "@/app/labels";
import layout from "@/components/layout/layout.module.css";

export const MyCyclesPage = () => {
  const { me } = useSession();
  const navigate = useNavigate();
  const course = me?.courses[0];
  const [data, setData] = useState<MyCycles | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!course) return;
    setLoading(true);
    setError(null);
    try {
      setData(await getMyCycles(course.course.id));
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Повторите запрос позже.");
    } finally {
      setLoading(false);
    }
  }, [course]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- загрузка данных при монтировании
    void load();
  }, [load]);

  if (!course) {
    return (
      <PageLayout courseTitle="Рецензия и доработка" crumbs={[{ label: "Циклы" }]}>
        <PageHeader title="Мои циклы" lead="Пока нет доступных курсов." />
        <SectionCard icon="warning" title="Доступные курсы">
          <InfoRow label="Курсы">Доступ к курсам назначается отдельно.</InfoRow>
        </SectionCard>
      </PageLayout>
    );
  }

  const empty = !loading && !error && (data?.items.length ?? 0) === 0;
  const status = loading
    ? { variant: "info" as const, label: "Загрузка" }
    : error
      ? { variant: "error" as const, label: "Ошибка загрузки" }
      : empty
        ? { variant: "success" as const, label: "Пусто" }
        : undefined;
  const lead = loading
    ? "Загружаем доступные циклы курса."
    : error
      ? "Не удалось загрузить список."
      : empty
        ? "Пока нет доступных циклов."
        : "Выберите цикл, чтобы открыть работу команды.";

  const assignment = data?.items[0]?.assignment ?? data?.availableAssignments[0];
  const activeStage = cycleStage(data?.items[0]?.cycle.state ?? "draft");

  return (
    <PageLayout
      courseTitle={course.course.title}
      userName={me?.user.displayName}
      roleLabel={courseRoleLabel[course.courseRole]}
      crumbs={[{ label: course.course.title, to: "/" }, { label: "Циклы" }]}
      aside={
        assignment ? (
          <StagePanel
            title={assignment.title}
            subtitle={`${course.course.title} / Задание ${assignment.number}`}
            active={activeStage}
          />
        ) : undefined
      }
      demo={[{ label: "Обновить список", onClick: () => void load() }]}
    >
      <PageHeader status={status} stage="Настройка" title="Мои циклы" lead={lead} />
      {loading && (
        <SectionCard icon="warning" title="Состояние списка">
          <InfoRow label="Запрос">Выполняется…</InfoRow>
        </SectionCard>
      )}
      {error && (
        <SectionCard icon="warning" title="Ошибка загрузки">
          <InfoRow label="Причина">{error}</InfoRow>
          <div>
            <Button onClick={() => void load()}>Повторить запрос</Button>
          </div>
        </SectionCard>
      )}
      {empty && (
        <SectionCard icon="warning" title="Доступные задания">
          <InfoRow label="Циклы">Когда появится назначение, здесь будет работа команды.</InfoRow>
          <div>
            <Button onClick={() => void load()}>Обновить список</Button>
          </div>
        </SectionCard>
      )}
      {!loading && !error && !empty && data && (
        <SectionCard icon="layers" title="Циклы курса">
          <div className={layout.listGrid}>
            {data.items.map((item) => (
              <ListRow
                key={item.cycle.id}
                title={item.assignment.title}
                caption={`${cycleStateLabel[item.cycle.state]}${
                  item.nextDueAt
                    ? ` · до ${formatDateTime(item.nextDueAt, course.course.timezone)}`
                    : ""
                }`}
                onClick={() => navigate(`/cycles/${item.cycle.id}`)}
              />
            ))}
            {data.availableAssignments.map((item) => (
              <ListRow
                key={item.id}
                title={`${item.title} · создать цикл`}
                caption="Задание доступно для настройки"
                onClick={() => navigate(`/assignments/${item.id}`)}
              />
            ))}
          </div>
        </SectionCard>
      )}
    </PageLayout>
  );
};
