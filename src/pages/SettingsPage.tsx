import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSession } from "@/app/session";
import { useAsync } from "@/app/useAsync";
import { getSettings, getTeamOptions, replaceEntries, updateSettings } from "@/api/api";
import type { CriterionInput, EntryInput } from "@/types/api";
import { PageLayout, PageHeader, SectionCard, InfoRow, StagePanel } from "@/components/layout/Layout";
import { Button } from "@/components/UI/Button/Button";
import { TextField } from "@/components/UI/TextField/TextField";
import { Status } from "@/components/UI/Status/Status";
import { courseRoleLabel, cycleStage, cycleStateLabel, cycleStateStatus } from "@/app/labels";

const toLocal = (iso: string) => {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};
const fromLocal = (v: string) => new Date(v).toISOString();

const selectStyle = { height: 44, borderRadius: 8, border: "1px solid var(--color-border-control)", padding: "0 12px", font: "inherit" } as const;

export const SettingsPage = () => {
  const { cycleId = "" } = useParams();
  const { me } = useSession();
  const navigate = useNavigate();
  const { data, error, loading, reload } = useAsync(
    async () => ({ settings: await getSettings(cycleId), options: await getTeamOptions(me?.courses[0]?.course.id ?? "") }),
    [cycleId],
  );
  const [sub, setSub] = useState("");
  const [rev, setRev] = useState("");
  const [rew, setRew] = useState("");
  const [criteria, setCriteria] = useState<CriterionInput[]>([]);
  const [entries, setEntries] = useState<Record<string, EntryInput>>({});
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const course = me?.courses[0];

  useEffect(() => {
    if (!data) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- инициализация формы из загруженных настроек
    setSub(toLocal(data.settings.deadlines.submissionDueAt));
    setRev(toLocal(data.settings.deadlines.reviewDueAt));
    setRew(toLocal(data.settings.deadlines.reworkDueAt));
    setCriteria(data.settings.criteria.map((c) => ({ position: c.position, title: c.title, description: c.description })));
    const map: Record<string, EntryInput> = {};
    for (const e of data.settings.entries) {
      map[e.team.id] = { teamId: e.team.id, coordinatorId: e.coordinator.id, reviewerId: e.reviewer?.id ?? "", reason: e.assignmentReason ?? "" };
    }
    setEntries(map);
  }, [data]);

  const saveSettings = async () => {
    if (!data) return;
    setBusy(true); setFailure(null); setSaved(null);
    try {
      await updateSettings(cycleId, {
        expectedVersion: data.settings.cycle.version,
        deadlines: { submissionDueAt: fromLocal(sub), reviewDueAt: fromLocal(rev), reworkDueAt: fromLocal(rew) },
        criteria,
      });
      setSaved("Настройки сохранены.");
      await reload();
    } catch (err) { setFailure(err instanceof Error ? err.message : "Повторите позже."); }
    finally { setBusy(false); }
  };

  const saveEntries = async () => {
    if (!data) return;
    setBusy(true); setFailure(null); setSaved(null);
    try {
      await replaceEntries(cycleId, { expectedVersion: data.settings.cycle.version, entries: Object.values(entries).filter((e) => e.coordinatorId && e.reviewerId) });
      setSaved("Назначения сохранены.");
      await reload();
    } catch (err) { setFailure(err instanceof Error ? err.message : "Повторите позже."); }
    finally { setBusy(false); }
  };

  if (loading || error || !data) {
    return (
      <PageLayout courseTitle={course?.course.title ?? "Рецензия и доработка"} crumbs={[{ label: "Циклы", to: "/" }]}>
        <PageHeader title="Настройка цикла" lead={error ?? "Загружаем настройки."} />
        {error && <div><Button onClick={() => void reload()}>Повторить запрос</Button></div>}
      </PageLayout>
    );
  }

  const { settings, options } = data;
  const editable = settings.cycle.state === "draft";

  const setEntry = (teamId: string, patch: Partial<EntryInput>) =>
    setEntries((prev) => {
      const base = prev[teamId] ?? { teamId, coordinatorId: "", reviewerId: "", reason: "" };
      return { ...prev, [teamId]: { ...base, ...patch, teamId } };
    });

  return (
    <PageLayout
      courseTitle={settings.course.title}
      userName={me?.user.displayName}
      roleLabel={course ? courseRoleLabel[course.courseRole] : undefined}
      crumbs={[
        { label: settings.course.title, to: "/" },
        { label: `Задание ${settings.assignment.number}`, to: `/cycles/${cycleId}` },
        { label: "Настройка" },
      ]}
      aside={<StagePanel title={settings.assignment.title} subtitle={`${settings.course.title} / Задание ${settings.assignment.number}`} active={cycleStage(settings.cycle.state)} />}
      demo={[{ label: "К обзору", onClick: () => navigate(`/cycles/${cycleId}`) }]}
    >
      <PageHeader
        status={{ variant: cycleStateStatus[settings.cycle.state], label: cycleStateLabel[settings.cycle.state] }}
        stage="Настройка"
        title="Настройка цикла"
        lead={editable ? "Сроки, критерии и назначения команд." : "Цикл запущен; настройки доступны только для чтения."}
      />
      <SectionCard title="Сроки этапов">
        <TextField label="Сдача работ" type="datetime-local" value={sub} onChange={(e) => setSub(e.target.value)} disabled={!editable} />
        <TextField label="Рецензирование" type="datetime-local" value={rev} onChange={(e) => setRev(e.target.value)} disabled={!editable} />
        <TextField label="Доработка" type="datetime-local" value={rew} onChange={(e) => setRew(e.target.value)} disabled={!editable} />
      </SectionCard>

      <SectionCard title="Критерии">
        {criteria.map((c, i) => (
          <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
            <TextField label={`Критерий ${c.position}`} value={c.title} disabled={!editable}
              onChange={(e) => setCriteria((prev) => prev.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
            {editable && (
              <Button variant="secondary" onClick={() => setCriteria((prev) => prev.filter((_, j) => j !== i).map((x, j) => ({ ...x, position: j + 1 })))}>Убрать</Button>
            )}
          </div>
        ))}
        {editable && criteria.length < 5 && (
          <div><Button variant="secondary" onClick={() => setCriteria((prev) => [...prev, { position: prev.length + 1, title: "" }])}>Добавить критерий</Button></div>
        )}
        {editable && <div><Button isLoading={busy} onClick={() => void saveSettings()}>Сохранить настройки</Button></div>}
      </SectionCard>

      <SectionCard title="Команды и роли">
        {options.teams.map((team) => {
          const coordinators = options.coordinators.filter((c) => c.team.id === team.id && c.eligible);
          const reviewers = options.reviewers.filter((r) => r.eligible && r.team.id !== team.id);
          const entry = entries[team.id];
          return (
            <div key={team.id} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <InfoRow label={team.name}>
                <span style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <select style={selectStyle} disabled={!editable} value={entry?.coordinatorId ?? ""} onChange={(e) => setEntry(team.id, { coordinatorId: e.target.value })}>
                    <option value="">Координатор</option>
                    {coordinators.map((c) => <option key={c.user.id} value={c.user.id}>{c.user.displayName}</option>)}
                  </select>
                  <select style={selectStyle} disabled={!editable} value={entry?.reviewerId ?? ""} onChange={(e) => setEntry(team.id, { reviewerId: e.target.value })}>
                    <option value="">Рецензент</option>
                    {reviewers.map((c) => <option key={c.user.id} value={c.user.id}>{`${c.user.displayName} · ${c.team.name}`}</option>)}
                  </select>
                </span>
              </InfoRow>
            </div>
          );
        })}
        {editable && <div><Button isLoading={busy} onClick={() => void saveEntries()}>Сохранить назначения</Button></div>}
      </SectionCard>

      {saved && <Status variant="success">{saved}</Status>}
      {failure && <Status variant="error">{failure}</Status>}
      <div><Button variant="secondary" onClick={() => navigate(`/cycles/${cycleId}`)}>К обзору цикла</Button></div>
    </PageLayout>
  );
};
