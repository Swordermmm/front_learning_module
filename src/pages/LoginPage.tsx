import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useSession } from "@/app/session";
import { ApiRequestError } from "@/api/api";
import { PageLayout, PageHeader, SectionCard } from "@/components/layout/Layout";
import { TextField } from "@/components/UI/TextField/TextField";
import { Button } from "@/components/UI/Button/Button";
import styles from "./auth.module.css";

export const LoginPage = () => {
  const { status, login } = useSession();
  const navigate = useNavigate();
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
      await login({ email, password });
      navigate("/");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Не удалось войти. Повторите позже.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageLayout courseTitle="Рецензия и доработка" crumbs={[{ label: "Вход" }]}>
      <PageHeader title="Вход" lead="Войдите по почте и паролю учебной платформы." />
      <SectionCard icon="user" title="Учётная запись">
        <form className={styles.form} onSubmit={submit}>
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
            autoComplete="current-password"
          />
          {error && <p className={styles.formError}>{error}</p>}
          <div className={styles.formActions}>
            <Button type="submit" isLoading={busy}>
              Войти
            </Button>
            <Link className={styles.formLink} to="/register">
              Создать аккаунт
            </Link>
          </div>
        </form>
      </SectionCard>
    </PageLayout>
  );
};
