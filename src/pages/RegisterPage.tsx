import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useSession } from "@/app/session";
import { ApiRequestError } from "@/api/api";
import { PageLayout, PageHeader, SectionCard } from "@/components/layout/Layout";
import { TextField } from "@/components/UI/TextField/TextField";
import { Button } from "@/components/UI/Button/Button";
import styles from "./auth.module.css";

export const RegisterPage = () => {
  const { status, register } = useSession();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (status === "authed") return <Navigate to="/" replace />;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await register({ displayName, email, password });
      navigate("/");
    } catch (err) {
      setError(
        err instanceof ApiRequestError ? err.message : "Не удалось зарегистрироваться. Повторите позже.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageLayout courseTitle="Рецензия и доработка" crumbs={[{ label: "Регистрация" }]}>
      <PageHeader
        title="Регистрация"
        lead="Создайте аккаунт; доступ к курсам назначается отдельно."
      />
      <SectionCard icon="user" title="Новый аккаунт">
        <form className={styles.form} onSubmit={submit}>
          <TextField
            label="Имя и фамилия"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            required
            maxLength={100}
            autoComplete="name"
          />
          <TextField
            label="Почта"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            autoComplete="email"
          />
          <TextField
            label="Пароль"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            minLength={12}
            maxLength={128}
            helperText="Не короче 12 символов."
            autoComplete="new-password"
          />
          {error && <p className={styles.formError}>{error}</p>}
          <div className={styles.formActions}>
            <Button type="submit" isLoading={busy}>
              Создать аккаунт
            </Button>
            <Link className={styles.formLink} to="/login">
              Уже есть аккаунт
            </Link>
          </div>
        </form>
      </SectionCard>
    </PageLayout>
  );
};
