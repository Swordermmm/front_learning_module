import { Link } from "react-router-dom";
import { Button } from "@/components/UI/Button/Button";
import { TextField } from "@/components/UI/TextField/TextField";
import { useState } from "react";

const mockReviews = [
  {
    id: "1",
    title: "Эссе по философии",
    studentName: "Иван Петров",
    status: "pending" as const,
  },
  {
    id: "2",
    title: "Лабораторная №3",
    studentName: "Мария Сидорова",
    status: "pending" as const,
  },
  {
    id: "3",
    title: "Курсовая работа",
    studentName: "Алексей Иванов",
    status: "needs_revision" as const,
  },
];

export const ReviewsList = () => {
  const [search, setSearch] = useState("");

  return (
    <div>
      <h1>Работы на рецензирование</h1>
      <TextField
        label="Поиск по названию"
        placeholder="Введите название работы..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <ul style={{ marginTop: 16, listStyle: "none", padding: 0 }}>
        {mockReviews.map((review) => (
          <li
            key={review.id}
            style={{ padding: 12, border: "1px solid #ccc", marginBottom: 8 }}
          >
            <strong>{review.title}</strong> — {review.studentName}
            <span style={{ marginLeft: 8, opacity: 0.6 }}>
              ({review.status})
            </span>
            <div style={{ marginTop: 8 }}>
              <Link to={`/reviews/${review.id}`}>
                <Button variant="secondary">Открыть</Button>
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};
