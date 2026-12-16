
/* Tableau de bord propriétaire : résumé des objets, signalements et notifications. */
import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  QrCode,
  Bell,
  Settings,
  LogOut,
  Plus,
  ArrowUpRight,
  ShieldCheck,
  Search,
  Sparkles,
  Download,
  RefreshCw
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const [profile, setProfile] = useState(null);
  const [items, setItems] = useState([]);
  const [reportCount, setReportCount] = useState(0);
  const [notificationCount, setNotificationCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);

  async function loadDashboard() {
    const token = localStorage.getItem("access_token");

    if (!token) {
      navigate("/connexion");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [
        profileResponse,
        itemsResponse,
        reportsResponse,
        notificationsResponse
      ] = await Promise.all([
        fetch(`${API_URL}/auth/me`, { headers }),
        fetch(`${API_URL}/items/`, { headers }),
        fetch(`${API_URL}/items/reports`, { headers }),
        fetch(`${API_URL}/items/notifications`, { headers }),
      ]);

      const responses = [
        profileResponse,
        itemsResponse,
        reportsResponse,
        notificationsResponse
      ];

      if (responses.some(
        response => response.status === 401 || response.status === 403
      )) {
        localStorage.removeItem("access_token");
        navigate("/connexion");
        return;
      }

      if (responses.some(response => !response.ok)) {
        throw new Error(
          "Impossible de récupérer les données du tableau de bord."
        );
      }

      const [
        profileData,
        itemsData,
        reportsData,
        notificationsData
      ] = await Promise.all(
        responses.map(response => response.json())
      );

      setProfile(profileData);
      setItems(itemsData);
      setReportCount(reportsData.length);
      setNotificationCount(notificationsData.unread_count || 0);

    } catch (err) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    navigate("/connexion");
  };

  async function downloadQRCode(item) {
    const token = localStorage.getItem("access_token");

    if (!token) {
      navigate("/connexion");
      return;
    }

    setDownloadingId(item.id);

    try {
      const response = await fetch(
        `${API_URL}/items/${item.id}/qrcode`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("access_token");
        navigate("/connexion");
        return;
      }

      if (!response.ok) {
        throw new Error("Impossible de télécharger le QR code.");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `retrouve_${item.id}.png`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);

    } catch (err) {
      setError(err.message);
    } finally {
      setDownloadingId(null);
    }
  }

  const fullName = profile?.full_name || "";
  const firstName = fullName.trim().split(/\s+/)[0] || "Utilisateur";
  const initial = fullName.trim().charAt(0).toUpperCase() || "?";

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="dashboard-page">

      <aside className="dashboard-sidebar">

        <Link to="/" className="dashboard-logo">
          RETROUVE<span>.</span>
        </Link>

        <div className="sidebar-profile">
          <div className="profile-avatar">
            {loading ? "..." : initial}
          </div>
          <div>
            <strong>{loading ? "Chargement..." : fullName}</strong>
            <span>{profile?.email || "Compte personnel"}</span>
          </div>
        </div>

        <p className="sidebar-label">ESPACE PRINCIPAL</p>

        <nav className="dashboard-nav">

          <Link
            to="/dashboard"
            className={location.pathname === "/dashboard" ? "active" : ""}
          >
            <LayoutDashboard size={19} />
            Tableau de bord
          </Link>

          <Link
            to="/dashboard/objets"
            className={location.pathname === "/dashboard/objets" ? "active" : ""}
          >
            <Package size={19} />
            Mes objets
          </Link>

          <Link
            to="/dashboard/signalements"
            className={location.pathname === "/dashboard/signalements" ? "active" : ""}
          >
            <Bell size={19} />
            Signalements
          </Link>

          <Link
            to="/dashboard/notifications"
            className={location.pathname === "/dashboard/notifications" ? "active" : ""}
          >
            <Bell size={19} />
            Notifications

            {notificationCount > 0 && (
              <span className="notification-nav-badge">
                {notificationCount > 99 ? "99+" : notificationCount}
              </span>
            )}
          </Link>

        </nav>

        <p className="sidebar-label sidebar-label-secondary">
          PRÉFÉRENCES
        </p>

        <nav className="dashboard-nav">
          <Link
            to="/dashboard/parametres"
            className={location.pathname === "/dashboard/parametres" ? "active" : ""}
          >
            <Settings size={19} />
            Paramètres
          </Link>
        </nav>

        <div className="sidebar-bottom">

          <div className="sidebar-security">
            <ShieldCheck size={20} />
            <div>
              <strong>Vos objets, protégés.</strong>
              <span>
                {profile?.is_active ? "Compte actif" : "Avec RETROUVE"}
              </span>
            </div>
          </div>

          <button className="dashboard-logout" onClick={handleLogout}>
            <LogOut size={18} />
            Déconnexion
          </button>

        </div>
      </aside>

      <main className="dashboard-main">

        <header className="dashboard-topbar">

          <div className="dashboard-breadcrumb">
            Mon espace <span>/</span> Tableau de bord
          </div>

          <div className="dashboard-top-actions">

            <button className="top-icon" aria-label="Rechercher">
              <Search size={19} />
            </button>

            <Link
              to="/dashboard/notifications"
              className="top-icon notification-top-button"
              aria-label={`${notificationCount} notifications non lues`}
              title="Mes notifications"
            >
              <Bell size={19} />

              {notificationCount > 0 && (
                <span className="notification-top-badge">
                  {notificationCount > 99 ? "99+" : notificationCount}
                </span>
              )}
            </Link>

            <div className="top-avatar">{initial}</div>
          </div>

        </header>

        <div className="dashboard-body">

          {error && (
            <div className="dashboard-error" role="alert">
              <span>{error}</span>
              <button onClick={loadDashboard}>
                <RefreshCw size={16} /> Réessayer
              </button>
            </div>
          )}

          <section className="dashboard-welcome">

            <div className="welcome-content">

              <span className="welcome-tag">
                <Sparkles size={14} /> VOTRE ESPACE PERSONNEL
              </span>

              <h1>
                Bienvenue, {loading ? "..." : firstName}.
                <br />
                <span>Votre espace vous attend.</span>
              </h1>

              <p>
                Gérez vos objets, générez vos QR codes et retrouvez
                facilement vos biens grâce à RETROUVE.
              </p>

              <Link
                to="/dashboard/objets/nouveau"
                className="dashboard-add"
              >
                <Plus size={19} />
                Enregistrer un objet
                <ArrowUpRight size={17} />
              </Link>

            </div>

            <div className="welcome-visual">
              <div className="visual-glow"></div>

              <div className="visual-circle">
                <QrCode size={105} strokeWidth={1.1} />
              </div>

              <div className="visual-floating visual-floating-one">
                <ShieldCheck size={19} />
                <span>Identification sécurisée</span>
              </div>

              <div className="visual-floating visual-floating-two">
                <span className="live-dot"></span>
                <span>Prêt à protéger vos objets</span>
              </div>
            </div>

          </section>

          <section className="dashboard-stats">

            <article className="dashboard-stat">
              <div className="stat-top">
                <div className="stat-icon">
                  <Package size={21} />
                </div>
                <span className="stat-indicator">MES BIENS</span>
              </div>

              <h2>{loading ? "..." : items.length}</h2>
              <p>Objets enregistrés</p>
              <span className="stat-footer">Vos objets personnels</span>
            </article>

            <article className="dashboard-stat">
              <div className="stat-top">
                <div className="stat-icon">
                  <QrCode size={21} />
                </div>
                <span className="stat-indicator">IDENTIFICATION</span>
              </div>

              <h2>{loading ? "..." : items.length}</h2>
              <p>QR codes disponibles</p>
              <span className="stat-footer">Un QR code par objet</span>
            </article>

            <article className="dashboard-stat">
              <div className="stat-top">
                <div className="stat-icon">
                  <Bell size={21} />
                </div>
                <span className="stat-indicator">ACTIVITÉ</span>
              </div>

              <h2>{loading ? "..." : reportCount}</h2>
              <p>Signalements reçus</p>
              <span className="stat-footer">
                Informations des trouveurs
              </span>
            </article>

          </section>

          <section className="dashboard-content">

            <div className="dashboard-section-heading">
              <div>
                <span className="section-eyebrow">VOTRE COLLECTION</span>
                <h2>Mes objets</h2>
                <p>
                  Retrouvez tous les objets que vous avez enregistrés.
                </p>
              </div>

              <Link
                to="/dashboard/objets"
                className="dashboard-view-all"
              >
                Voir tout <ArrowUpRight size={17} />
              </Link>
            </div>

            {loading ? (
              <div className="dashboard-empty">
                <p>Chargement de votre collection...</p>
              </div>
            ) : items.length === 0 ? (
              <div className="dashboard-empty">

                <div className="empty-illustration">
                  <div className="empty-ring"></div>
                  <Package size={48} strokeWidth={1.2} />
                  <span><Plus size={16} /></span>
                </div>

                <span className="empty-tag">COMMENCEZ ICI</span>

                <h3>Votre collection commence ici.</h3>

                <p>
                  Vous n'avez pas encore enregistré d'objet.
                  Ajoutez votre premier bien pour lui attribuer
                  son propre QR code.
                </p>

                <Link
                  to="/dashboard/objets/nouveau"
                  className="dashboard-add"
                >
                  <Plus size={18} />
                  Ajouter mon premier objet
                </Link>

              </div>
            ) : (
              <div className="dashboard-items-grid">

                {items.slice(0, 6).map((item) => (
                  <article className="dashboard-item-card" key={item.id}>

                    <div className="item-image-container">

                      <img
                        src={`${API_URL}${item.photo_url}`}
                        alt={item.name}
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />

                      <span className="item-status">
                        {item.status}
                      </span>

                    </div>

                    <div className="item-card-content">

                      <span className="item-category">
                        {item.category}
                      </span>

                      <h3>{item.name}</h3>

                      <p className="item-date">
                        Ajouté le {formatDate(item.created_at)}
                      </p>

                      <button
                        className="item-qr-button"
                        onClick={() => downloadQRCode(item)}
                        disabled={downloadingId === item.id}
                      >
                        <Download size={16} />
                        {downloadingId === item.id
                          ? "Téléchargement..."
                          : "Télécharger le QR code"}
                      </button>

                    </div>
                  </article>
                ))}

              </div>
            )}

          </section>

          <footer className="dashboard-footer">
            <span>© 2026 RETROUVE. Tous droits réservés.</span>
            <span>Vos objets méritent une seconde chance.</span>
          </footer>

        </div>
      </main>
    </div>
  );
}

export default Dashboard;
/* Tableau de bord propriétaire : résumé des objets, signalements et notifications. */
