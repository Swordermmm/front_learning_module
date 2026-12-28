import { createBrowserRouter } from "react-router-dom";
import { RequireAuth } from "@/app/session";
import { LoginPage } from "@/pages/LoginPage";
import { RegisterPage } from "@/pages/RegisterPage";
import { MyCyclesPage } from "@/pages/MyCyclesPage";
import { CyclePage } from "@/pages/CyclePage";
import { QueuePage } from "@/pages/QueuePage";
import { HistoryPage } from "@/pages/HistoryPage";
import { NotificationsPage } from "@/pages/NotificationsPage";
import { ResultPage } from "@/pages/ResultPage";
import { RemarkPage } from "@/pages/RemarkPage";
import { EntryPage } from "@/pages/EntryPage";
import { ReviewPage } from "@/pages/ReviewPage";
import { AssignmentPage } from "@/pages/AssignmentPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { NotFound } from "@/pages/404page";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  { path: "/register", element: <RegisterPage /> },
  {
    element: <RequireAuth />,
    children: [
      { path: "/", element: <MyCyclesPage /> },
      { path: "/cycles/:cycleId", element: <CyclePage /> },
      { path: "/cycles/:cycleId/queue", element: <QueuePage /> },
      { path: "/cycles/:cycleId/history", element: <HistoryPage /> },
      { path: "/cycles/:cycleId/notifications", element: <NotificationsPage /> },
      { path: "/cycles/:cycleId/result", element: <ResultPage /> },
      { path: "/remarks/:remarkId", element: <RemarkPage /> },
      { path: "/entries/:entryId", element: <EntryPage /> },
      { path: "/entries/:entryId/review", element: <ReviewPage /> },
      { path: "/assignments/:assignmentId", element: <AssignmentPage /> },
      { path: "/cycles/:cycleId/settings", element: <SettingsPage /> },
    ],
  },
  { path: "*", element: <NotFound /> },
]);
