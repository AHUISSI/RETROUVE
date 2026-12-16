
/* Centre de notifications : lecture globale, lecture individuelle et suppression. */
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bell,
  ArrowLeft,
  RefreshCw,
  Check,
  CheckCheck,
  Trash2,
  Package,
  CalendarDays,
  Inbox,
  LoaderCircle,
  AlertCircle
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function Notifications() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [processingId, setProcessingId] = useState(null);
  const [processingAll, setProcessingAll] = useState(false);

  const token = localStorage.getItem("access_token");

  async function loadNotifications() {
    if (!token) {
      navigate("/connexion");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/items/notifications`,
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
        throw new Error("Impossible de charger les notifications.");
      }

      const data = await response.json();

      setNotifications(data.notifications || []);
      setUnreadCount(data.unread_count || 0);

    } catch (err) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotifications();
  }, []);

  async function markAsRead(notificationId) {
    setProcessingId(notificationId);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/items/notifications/${notificationId}/read`,
        {
          method: "PATCH",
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
        throw new Error("Impossible de modifier la notification.");
      }

      setNotifications(current =>
        current.map(notification =>
          notification.id === notificationId
            ? { ...notification, is_read: true }
            : notification
        )
      );

      setUnreadCount(current => Math.max(0, current - 1));

    } catch (err) {
      setError(err.message);
    } finally {
      setProcessingId(null);
    }
  }

  async function markAllAsRead() {
    if (unreadCount === 0) return;

    setProcessingAll(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/items/notifications/read-all`,
        {
          method: "PATCH",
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
        throw new Error("Impossible de modifier les notifications.");
      }

      setNotifications(current =>
        current.map(notification => ({
          ...notification,
          is_read: true
        }))
      );

      setUnreadCount(0);

    } catch (err) {
      setError(err.message);
    } finally {
      setProcessingAll(false);
    }
  }

  async function deleteNotification(notification) {
    const confirmed = window.confirm(
      "Voulez-vous vraiment supprimer cette notification ?"
    );

    if (!confirmed) return;

    setProcessingId(notification.id);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/items/notifications/${notification.id}`,
        {
          method: "DELETE",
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
        throw new Error("Impossible de supprimer la notification.");
      }

      setNotifications(current =>
        current.filter(item => item.id !== notification.id)
      );

      if (!notification.is_read) {
        setUnreadCount(current => Math.max(0, current - 1));
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setProcessingId(null);
    }
  }

  const filteredNotifications = notifications.filter(notification => {
    if (filter === "unread") return !notification.is_read;
    if (filter === "read") return notification.is_read;
    return true;
  });

  function formatDate(date) {
    return new Date(date).toLocaleString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  return (
    <div className="notifications-page">

      <header className="notifications-topbar">

        <Link to="/dashboard" className="notifications-back">
          <ArrowLeft size={18} />
          Retour au tableau de bord
        </Link>

        <Link to="/" className="notifications-logo">
          RETROUVE<span>.</span>
        </Link>

      </header>

      <main className="notifications-main">

        <section className="notifications-heading">

          <div>
            <span className="notifications-eyebrow">
              <Bell size={14} />
              CENTRE DE NOTIFICATIONS
            </span>

            <h1>
              Votre activité<span>.</span>
            </h1>

            <p>
              Retrouvez toutes les informations concernant vos objets.
            </p>
          </div>

          <div className="notifications-heading-icon">
            <Bell size={34} />
            {unreadCount > 0 && (
              <span>{unreadCount > 99 ? "99+" : unreadCount}</span>
            )}
          </div>

        </section>

        <section className="notifications-summary">

          <article className="notifications-summary-card">
            <span>Total des notifications</span>
            <strong>{notifications.length}</strong>
            <div><Bell size={17} /></div>
          </article>

          <article className="notifications-summary-card unread">
            <span>Non lues</span>
            <strong>{unreadCount}</strong>
            <div><Inbox size={17} /></div>
          </article>

          <article className="notifications-summary-card">
            <span>Déjà consultées</span>
            <strong>{notifications.length - unreadCount}</strong>
            <div><CheckCheck size={17} /></div>
          </article>

        </section>

        <section className="notifications-content">

          <div className="notifications-toolbar">

            <div>
              <h2>Vos notifications</h2>
              <p>Suivez les activités liées à vos objets.</p>
            </div>

            <div className="notifications-toolbar-actions">

              <button
                className="notifications-refresh"
                onClick={loadNotifications}
                disabled={loading}
                title="Actualiser"
              >
                <RefreshCw size={17} />
              </button>

              <button
                className="notifications-read-all"
                onClick={markAllAsRead}
                disabled={unreadCount === 0 || processingAll}
              >
                {processingAll ? (
                  <LoaderCircle size={16} className="notifications-spin" />
                ) : (
                  <CheckCheck size={16} />
                )}
                Tout marquer comme lu
              </button>

            </div>

          </div>

          <div className="notifications-filters">

            <button
              className={filter === "all" ? "active" : ""}
              onClick={() => setFilter("all")}
            >
              Toutes
              <span>{notifications.length}</span>
            </button>

            <button
              className={filter === "unread" ? "active" : ""}
              onClick={() => setFilter("unread")}
            >
              Non lues
              <span>{unreadCount}</span>
            </button>

            <button
              className={filter === "read" ? "active" : ""}
              onClick={() => setFilter("read")}
            >
              Lues
              <span>{notifications.length - unreadCount}</span>
            </button>

          </div>

          {error && (
            <div className="notifications-error">
              <AlertCircle size={18} />
              {error}
              <button onClick={loadNotifications}>Réessayer</button>
            </div>
          )}

          {loading ? (

            <div className="notifications-state">
              <LoaderCircle size={30} className="notifications-spin" />
              <p>Chargement de vos notifications...</p>
            </div>

          ) : filteredNotifications.length === 0 ? (

            <div className="notifications-empty">

              <div className="notifications-empty-icon">
                <Inbox size={38} />
              </div>

              <h3>
                {filter === "unread"
                  ? "Aucune notification non lue."
                  : filter === "read"
                    ? "Aucune notification consultée."
                    : "Vous êtes à jour !"}
              </h3>

              <p>
                {filter === "all"
                  ? "Lorsqu'une personne retrouvera l'un de vos objets, vous recevrez une notification ici."
                  : "Aucune notification ne correspond à ce filtre."}
              </p>

            </div>

          ) : (

            <div className="notifications-list">

              {filteredNotifications.map(notification => (

                <article
                  className={`notification-card ${
                    notification.is_read ? "is-read" : "is-unread"
                  }`}
                  key={notification.id}
                >

                  <div className="notification-card-icon">
                    <Package size={22} />
                  </div>

                  <div className="notification-card-content">

                    <div className="notification-card-top">

                      <div>
                        <span className="notification-type">
                          SIGNALement D'OBJET
                        </span>

                        <h3>{notification.title}</h3>
                      </div>

                      {!notification.is_read && (
                        <span className="notification-new">
                          Nouveau
                        </span>
                      )}

                    </div>

                    <p>{notification.message}</p>

                    <div className="notification-card-date">
                      <CalendarDays size={14} />
                      {formatDate(notification.created_at)}
                    </div>

                    <div className="notification-card-actions">

                      {!notification.is_read && (
                        <button
                          className="notification-read-button"
                          onClick={() => markAsRead(notification.id)}
                          disabled={processingId === notification.id}
                        >
                          {processingId === notification.id ? (
                            <LoaderCircle size={15} className="notifications-spin" />
                          ) : (
                            <Check size={15} />
                          )}
                          Marquer comme lue
                        </button>
                      )}

                      <Link
                        to={`/dashboard/signalements?report=${notification.report_id}`}
                      >
                        Voir les signalements
                        <ArrowLeft size={14} />
                      </Link>

                      <button
                        className="notification-delete-button"
                        onClick={() => deleteNotification(notification)}
                        disabled={processingId === notification.id}
                        aria-label="Supprimer la notification"
                        title="Supprimer"
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>

                  </div>

                </article>

              ))}

            </div>

          )}

        </section>

        <footer className="notifications-footer">
          <span>© 2026 RETROUVE. Tous droits réservés.</span>
          <span>Vos objets méritent une seconde chance.</span>
        </footer>

      </main>
    </div>
  );
}

export default Notifications;
/* Centre de notifications : lecture globale, lecture individuelle et suppression. */
