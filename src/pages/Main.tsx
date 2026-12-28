import { Link } from "react-router-dom";
import { Button } from "@/components/UI/Button/Button";

export const Main = () => (
  <div>
    <h1>Главная</h1>
    <p>Добро пожаловать в модуль совместной работы.</p>
    <div style={{ display: "flex", gap: 8 }}>
      <Link to="/lobby">
        <Button variant="primary">Войти в лобби</Button>
      </Link>
    </div>
  </div>
);
