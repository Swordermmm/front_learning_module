import { Link } from "react-router-dom";
import { Button } from "@/components/UI/Button/Button";

export const Dashboard = () => (
  <div>
    <h1>Дашборд</h1>
    <p>Выберите раздел:</p>
    <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
      <Link to="/reviews">
        <Button variant="primary">📝 Работы на рецензии</Button>
      </Link>
      <Link to="/revisions">
        <Button variant="secondary">🔄 Мои доработки</Button>
      </Link>
    </div>
  </div>
);
