
/* Routeur principal : définit les pages publiques, protégées et les redirections. */
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation
} from "react-router-dom";

import PublicItem from "./pages/publicitem.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/login.jsx";
import Register from "./pages/register.jsx";
import Dashboard from "./pages/dashboard.jsx";
import NewItem from "./pages/newitem.jsx";
import Items from "./pages/items.jsx";
import Reports from "./pages/reports.jsx";
import Notifications from "./pages/notifications.jsx";
import Settings from "./pages/settings.jsx";

function ProtectedRoute({ children }) {
  // Les pages privées exigent un jeton conservé dans le navigateur.
  const location = useLocation();
  const token = localStorage.getItem("access_token");

  if (!token) {
    return (
      <Navigate
        to="/connexion"
        replace
        state={{ from: location }}
      />
    );
  }

  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/connexion" element={<Login />} />
        <Route path="/inscription" element={<Register />} />
        <Route path="/public/items/:qrToken" element={<PublicItem />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/notifications"
          element={
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/objets"
          element={
            <ProtectedRoute>
              <Items />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/signalements"
          element={
            <ProtectedRoute>
              <Reports />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/objets/nouveau"
          element={
            <ProtectedRoute>
              <NewItem />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/parametres"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
