import { RouterProvider } from "react-router-dom";
import { router } from "@/router/routes";
import { SessionProvider } from "@/app/session";

export const App = () => (
  <SessionProvider>
    <RouterProvider router={router} />
  </SessionProvider>
);

export default App;
