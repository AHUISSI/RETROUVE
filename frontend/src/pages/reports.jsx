
/* Gestion des signalements : filtrage, changement de statut et suppression. */
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft, Bell, Search, RefreshCw, LoaderCircle,
  UserRound, Phone, MapPin, CalendarDays, Trash2,
  MessageSquare, Package, CheckCircle2, Clock, AlertCircle
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

const statusLabels = {
  pending: "Nouveau",
  in_progress: "En cours de traitement",
  recovered: "Objet récupéré"
};

function Reports() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [highlightedId, setHighlightedId] = useState(null);

  const token = localStorage.getItem("access_token");
  const targetReportId = searchParams.get("report");

  async function loadReports() {
    if (!token) {
      navigate("/connexion");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/items/reports`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("access_token");
        navigate("/connexion");
        return;
      }

      if (!response.ok) {
        throw new Error("Impossible de récupérer les signalements.");
      }

      setReports(await response.json());
    } catch (err) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReports();
  }, []);

  // Recherche et mise en évidence du signalement ciblé
  useEffect(() => {
    if (loading || !targetReportId || reports.length === 0) return;

    const targetReport = reports.find(
      report => report.id === targetReportId
    );

    if (!targetReport) return;

    setSearch("");
    setStatusFilter("all");
    setHighlightedId(targetReportId);

    const timer = setTimeout(() => {
      const element = document.getElementById(
        `report-${targetReportId}`
      );

      element?.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    }, 150);

    const highlightTimer = setTimeout(() => {
      setHighlightedId(null);
    }, 6000);

    return () => {
      clearTimeout(timer);
      clearTimeout(highlightTimer);
    };
  }, [reports, loading, targetReportId]);

  const filteredReports = useMemo(() => {
    return reports.filter(report => {
      const term = search.toLowerCase();

      const matchesSearch = [
        report.item_name,
        report.item_category,
        report.finder_name,
        report.finder_contact,
        report.found_location,
        report.message
      ].some(value => (value || "").toLowerCase().includes(term));

      const matchesStatus =
        statusFilter === "all" || report.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [reports, search, statusFilter]);

  async function updateStatus(report, newStatus) {
    setUpdatingId(report.id);

    try {
      const response = await fetch(
        `${API_URL}/items/reports/${report.id}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ status: newStatus })
        }
      );

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("access_token");
        navigate("/connexion");
        return;
      }

      if (!response.ok) {
        throw new Error("Impossible de modifier le statut.");
      }

      setReports(current =>
        current.map(item =>
          item.id === report.id
            ? { ...item, status: newStatus }
            : item
        )
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  async function deleteReport(report) {
    const confirmed = window.confirm(
      "Voulez-vous vraiment supprimer ce signalement ? Cette action est définitive."
    );

    if (!confirmed) return;

    setDeletingId(report.id);

    try {
      const response = await fetch(
        `${API_URL}/items/reports/${report.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("access_token");
        navigate("/connexion");
        return;
      }

      if (!response.ok) {
        throw new Error("Impossible de supprimer ce signalement.");
      }

      setReports(current =>
        current.filter(item => item.id !== report.id)
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  function formatDate(date) {
    if (!date) return "Date inconnue";

    return new Date(date).toLocaleString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  const pendingCount = reports.filter(r => r.status === "pending").length;
  const progressCount = reports.filter(r => r.status === "in_progress").length;
  const recoveredCount = reports.filter(r => r.status === "recovered").length;

  return (
    <div className="reports-page">

      <header className="reports-topbar">
        <button
          className="reports-back-button"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft size={18} />
          Tableau de bord
        </button>

        <div className="reports-brand">RETROUVE<span>.</span></div>
      </header>

      <main className="reports-main">

        <section className="reports-heading">
          <div>
            <span className="reports-eyebrow">MON ESPACE PERSONNEL</span>
            <h1>Mes signalements<span>.</span></h1>
            <p>
              Consultez les déclarations des personnes ayant retrouvé
              vos objets et suivez leur traitement.
            </p>
          </div>

          <button
            className="reports-refresh-button"
            onClick={loadReports}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Actualiser
          </button>
        </section>

        <section className="reports-stats">

          <article className="reports-stat">
            <div><Bell size={20} /></div>
            <h2>{reports.length}</h2>
            <p>Total des signalements</p>
          </article>

          <article className="reports-stat">
            <div><AlertCircle size={20} /></div>
            <h2>{pendingCount}</h2>
            <p>Nouveaux</p>
          </article>

          <article className="reports-stat">
            <div><Clock size={20} /></div>
            <h2>{progressCount}</h2>
            <p>En traitement</p>
          </article>

          <article className="reports-stat">
            <div><CheckCircle2 size={20} /></div>
            <h2>{recoveredCount}</h2>
            <p>Objets récupérés</p>
          </article>

        </section>

        <section className="reports-toolbar">

          <div className="reports-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Rechercher un objet, un trouveur..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </div>

          <select
            className="reports-filter"
            value={statusFilter}
            onChange={event => setStatusFilter(event.target.value)}
          >
            <option value="all">Tous les statuts</option>
            <option value="pending">Nouveaux</option>
            <option value="in_progress">En cours de traitement</option>
            <option value="recovered">Objets récupérés</option>
          </select>

        </section>

        <div className="reports-results-count">
          {filteredReports.length} signalement(s)
        </div>

        {loading ? (
          <div className="reports-feedback">
            <LoaderCircle className="reports-spinner" size={30} />
            <p>Chargement des signalements...</p>
          </div>
        ) : error ? (
          <div className="reports-feedback reports-error">
            <p>{error}</p>
            <button onClick={loadReports}>Réessayer</button>
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="reports-empty">
            <div><MessageSquare size={36} /></div>
            <h2>
              {reports.length === 0
                ? "Aucun signalement reçu"
                : "Aucun résultat"}
            </h2>
            <p>
              {reports.length === 0
                ? "Les déclarations des personnes ayant retrouvé vos objets apparaîtront ici."
                : "Essayez une autre recherche ou modifiez le filtre."}
            </p>
          </div>
        ) : (
          <section className="reports-list">

            {filteredReports.map(report => (
              <article
                className="reports-card"
                id={`report-${report.id}`}
                key={report.id}
                style={highlightedId === report.id ? {
                  border: "2px solid #b7f34a",
                  boxShadow: "0 0 30px rgba(183, 243, 74, 0.2)",
                  transition: "all 0.4s ease"
                } : undefined}
              >

                <div className="reports-card-header">
                  <div className="reports-object">
                    <Package size={19} />
                    <div>
                      <strong>{report.item_name}</strong>
                      <span>{report.item_category}</span>
                    </div>
                  </div>

                  <span className={`reports-status reports-status-${report.status}`}>
                    {statusLabels[report.status] || report.status}
                  </span>
                </div>

                <div className="reports-card-body">

                  <div className="reports-finder">
                    <UserRound size={19} />
                    <div>
                      <span>Personne ayant retrouvé l'objet</span>
                      <strong>{report.finder_name || "Non renseigné"}</strong>
                    </div>
                  </div>

                  <div className="reports-detail">
                    <Phone size={17} />
                    {report.finder_contact ? (
                      <a href={`tel:${report.finder_contact}`}>
                        {report.finder_contact}
                      </a>
                    ) : "Contact non renseigné"}
                  </div>

                  {report.found_location && (
                    <div className="reports-detail">
                      <MapPin size={17} />
                      {report.found_location}
                    </div>
                  )}

                  <div className="reports-message">
                    <span>Message du trouveur</span>
                    <p>{report.message}</p>
                  </div>

                  <div className="reports-date">
                    <CalendarDays size={15} />
                    Reçu le {formatDate(report.created_at)}
                  </div>

                </div>

                <div className="reports-card-actions">

                  <label>
                    Statut du signalement
                    <select
                      value={report.status}
                      onChange={event =>
                        updateStatus(report, event.target.value)
                      }
                      disabled={updatingId === report.id}
                    >
                      <option value="pending">Nouveau</option>
                      <option value="in_progress">En cours de traitement</option>
                      <option value="recovered">Objet récupéré</option>
                    </select>
                  </label>

                  <button
                    className="reports-delete-button"
                    onClick={() => deleteReport(report)}
                    disabled={deletingId === report.id}
                    title="Supprimer le signalement"
                  >
                    {deletingId === report.id
                      ? <LoaderCircle size={17} className="reports-spinner" />
                      : <Trash2 size={17} />}
                    Supprimer
                  </button>

                </div>

              </article>
            ))}

          </section>
        )}

      </main>
    </div>
  );
}

export default Reports;
/* Gestion des signalements : filtrage, changement de statut et suppression. */
