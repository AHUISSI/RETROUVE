
/* Gestion des objets : consultation, modification, suppression et QR codes. */
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, Plus, Search, Package, Download, Pencil, Trash2,
  X, ImagePlus, LoaderCircle, RefreshCw, MessageSquare,
  MapPin, Phone, CalendarDays, UserRound, ChevronDown
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function Items() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Toutes");

  const [selectedItem, setSelectedItem] = useState(null);
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPhoto, setEditPhoto] = useState(null);
  const [editPreview, setEditPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  const [expandedReports, setExpandedReports] = useState(null);
  const [reportsByItem, setReportsByItem] = useState({});
  const [loadingReports, setLoadingReports] = useState(null);
  const [reportsErrors, setReportsErrors] = useState({});

  const token = localStorage.getItem("access_token");

  const categories = useMemo(() => [
    "Toutes",
    ...new Set(items.map(item => item.category).filter(Boolean))
  ], [items]);

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === "Toutes" || item.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [items, search, categoryFilter]);

  async function loadItems() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/items/`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.status === 401) {
        localStorage.removeItem("access_token");
        navigate("/connexion");
        return;
      }

      if (!response.ok) throw new Error("Impossible de récupérer tes objets.");

      setItems(await response.json());
    } catch (err) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  async function loadReports(item) {
    setExpandedReports(item.id);
    setLoadingReports(item.id);
    setReportsErrors(prev => ({ ...prev, [item.id]: "" }));

    try {
      const response = await fetch(`${API_URL}/items/${item.id}/reports`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.status === 401) {
        localStorage.removeItem("access_token");
        navigate("/connexion");
        return;
      }

      if (!response.ok) {
        throw new Error("Impossible de récupérer les signalements.");
      }

      const data = await response.json();
      setReportsByItem(prev => ({ ...prev, [item.id]: data }));
    } catch (err) {
      setReportsErrors(prev => ({
        ...prev,
        [item.id]: err.message
      }));
    } finally {
      setLoadingReports(null);
    }
  }

  function toggleReports(item) {
    if (expandedReports === item.id) {
      setExpandedReports(null);
    } else {
      loadReports(item);
    }
  }

  function openEditModal(item) {
    setSelectedItem(item);
    setEditName(item.name);
    setEditCategory(item.category);
    setEditDescription(item.description || "");
    setEditPhoto(null);
    setEditPreview(item.photo_url ? `${API_URL}${item.photo_url}` : "");
  }

  function closeEditModal() {
    setSelectedItem(null);
    setEditPhoto(null);
    setEditPreview("");
  }

  function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      alert("Format non accepté. Utilise JPG, PNG ou WEBP.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("La photo ne doit pas dépasser 5 Mo.");
      event.target.value = "";
      return;
    }

    setEditPhoto(file);
    setEditPreview(URL.createObjectURL(file));
  }

  async function handleUpdate(event) {
    event.preventDefault();

    if (!editName.trim() || !editCategory.trim()) {
      alert("Le nom et la catégorie sont obligatoires.");
      return;
    }

    const formData = new FormData();
    formData.append("name", editName.trim());
    formData.append("category", editCategory.trim());
    formData.append("description", editDescription.trim());

    if (editPhoto) formData.append("photo", editPhoto);

    setSaving(true);

    try {
      const response = await fetch(`${API_URL}/items/${selectedItem.id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });

      if (response.status === 401) {
        localStorage.removeItem("access_token");
        navigate("/connexion");
        return;
      }

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.detail || "La modification a échoué.");
      }

      const updatedItem = await response.json();

      setItems(current =>
        current.map(item => item.id === updatedItem.id ? updatedItem : item)
      );

      closeEditModal();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item) {
    const confirmed = window.confirm(
      `Veux-tu vraiment supprimer « ${item.name} » ? Cette action est définitive.`
    );

    if (!confirmed) return;

    setDeletingId(item.id);

    try {
      const response = await fetch(`${API_URL}/items/${item.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.status === 401) {
        localStorage.removeItem("access_token");
        navigate("/connexion");
        return;
      }

      if (!response.ok) throw new Error("Impossible de supprimer cet objet.");

      setItems(current => current.filter(currentItem => currentItem.id !== item.id));
      setExpandedReports(current => current === item.id ? null : current);
    } catch (err) {
      alert(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  async function downloadQRCode(item) {
    setDownloadingId(item.id);

    try {
      const response = await fetch(`${API_URL}/items/${item.id}/qrcode`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.status === 401) {
        localStorage.removeItem("access_token");
        navigate("/connexion");
        return;
      }

      if (!response.ok) throw new Error("Impossible de télécharger le QR code.");

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `QR_RETROUVE_${item.name.replace(/\s+/g, "_")}.png`;

      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.message);
    } finally {
      setDownloadingId(null);
    }
  }

  function formatDate(date) {
    if (!date) return "Date inconnue";

    return new Date(date).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  return (
    <div className="items-page">
      <header className="items-topbar">
        <button className="items-back-button" onClick={() => navigate("/dashboard")}>
          <ArrowLeft size={18} /> Tableau de bord
        </button>
        <div className="items-brand">RETROUVE<span>.</span></div>
      </header>

      <main className="items-main">
        <section className="items-heading">
          <div>
            <span className="items-eyebrow">MON ESPACE PERSONNEL</span>
            <h1>Mes objets<span>.</span></h1>
            <p>Retrouvez et gérez tous les objets que vous avez enregistrés sur RETROUVE.</p>
          </div>

          <button className="items-add-button" onClick={() => navigate("/dashboard/objets/nouveau")}>
            <Plus size={19} /> Ajouter un objet
          </button>
        </section>

        <section className="items-toolbar">
          <div className="items-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Rechercher un objet..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </div>

          <select
            className="items-filter"
            value={categoryFilter}
            onChange={event => setCategoryFilter(event.target.value)}
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === "Toutes" ? "Toutes les catégories" : category}
              </option>
            ))}
          </select>

          <button className="items-refresh-button" onClick={loadItems} disabled={loading}>
            <RefreshCw size={18} />
          </button>
        </section>

        <div className="items-results-count">
          {filteredItems.length} objet{filteredItems.length > 1 ? "s" : ""}
          {search || categoryFilter !== "Toutes" ? " trouvé(s)" : " enregistré(s)"}
        </div>

        {loading ? (
          <div className="items-message">
            <LoaderCircle className="items-spinner" size={32} />
            <p>Chargement de tes objets...</p>
          </div>
        ) : error ? (
          <div className="items-message items-error">
            <p>{error}</p>
            <button onClick={loadItems}>Réessayer</button>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="items-empty">
            <div className="items-empty-icon"><Package size={34} /></div>
            <h2>{items.length === 0 ? "Aucun objet enregistré" : "Aucun résultat"}</h2>
            <p>
              {items.length === 0
                ? "Commence par enregistrer ton premier objet sur RETROUVE."
                : "Essaie une autre recherche ou une autre catégorie."}
            </p>
            {items.length === 0 && (
              <button className="items-add-button" onClick={() => navigate("/dashboard/objets/nouveau")}>
                <Plus size={18} /> Ajouter mon premier objet
              </button>
            )}
          </div>
        ) : (
          <section className="items-grid">
            {filteredItems.map(item => (
              <article className="managed-item-card" key={item.id}>
                <div className="managed-item-image">
                  {item.photo_url ? (
                    <img
                      src={`${API_URL}${item.photo_url}`}
                      alt={item.name}
                      onError={event => { event.currentTarget.style.display = "none"; }}
                    />
                  ) : <Package size={38} />}

                  <span className={`managed-item-status status-${item.status}`}>
                    {item.status === "found" ? "Retrouvé" : "Enregistré"}
                  </span>
                </div>

                <div className="managed-item-content">
                  <div className="managed-item-category">{item.category}</div>
                  <h2>{item.name}</h2>
                  <p className="managed-item-description">
                    {item.description || "Aucune description renseignée."}
                  </p>
                  <div className="managed-item-date">
                    Enregistré le {formatDate(item.created_at)}
                  </div>

                  <div className="managed-item-actions">
                    <button
                      className="managed-qr-button"
                      onClick={() => downloadQRCode(item)}
                      disabled={downloadingId === item.id}
                    >
                      {downloadingId === item.id
                        ? <LoaderCircle size={17} className="items-spinner" />
                        : <Download size={17} />}
                      QR code
                    </button>

                    <button
                      className="managed-icon-button"
                      onClick={() => openEditModal(item)}
                      title="Modifier"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      className="managed-icon-button managed-delete-button"
                      onClick={() => handleDelete(item)}
                      disabled={deletingId === item.id}
                      title="Supprimer"
                    >
                      {deletingId === item.id
                        ? <LoaderCircle size={17} className="items-spinner" />
                        : <Trash2 size={17} />}
                    </button>
                  </div>

                  <button
                    className="managed-reports-button"
                    onClick={() => toggleReports(item)}
                  >
                    <MessageSquare size={17} />
                    Signalements ({reportsByItem[item.id]?.length ?? "..."})
                    <ChevronDown
                      size={17}
                      className={expandedReports === item.id ? "reports-chevron-open" : ""}
                    />
                  </button>

                  {expandedReports === item.id && (
                    <div className="managed-reports-panel">
                      <div className="reports-panel-heading">
                        <h3>Signalements reçus</h3>
                        <button
                          onClick={() => loadReports(item)}
                          disabled={loadingReports === item.id}
                          title="Actualiser"
                        >
                          <RefreshCw size={16} />
                        </button>
                      </div>

                      {loadingReports === item.id ? (
                        <p className="reports-feedback">
                          <LoaderCircle size={18} className="items-spinner" />
                          Chargement des signalements...
                        </p>
                      ) : reportsErrors[item.id] ? (
                        <div className="reports-feedback reports-error">
                          <p>{reportsErrors[item.id]}</p>
                          <button onClick={() => loadReports(item)}>Réessayer</button>
                        </div>
                      ) : reportsByItem[item.id]?.length === 0 ? (
                        <p className="reports-feedback">
                          Aucun signalement pour le moment.
                        </p>
                      ) : (
                        reportsByItem[item.id]?.map(report => (
                          <div className="report-card" key={report.id}>
                            <div className="report-card-top">
                              <div className="report-person">
                                <UserRound size={18} />
                                <strong>{report.finder_name}</strong>
                              </div>
                              <span className={`report-status report-status-${report.status}`}>
                                {report.status}
                              </span>
                            </div>

                            <div className="report-detail">
                              <Phone size={15} />
                              <a href={`tel:${report.finder_contact}`}>
                                {report.finder_contact}
                              </a>
                            </div>

                            {report.found_location && (
                              <div className="report-detail">
                                <MapPin size={15} />
                                {report.found_location}
                              </div>
                            )}

                            <p className="report-message">{report.message}</p>

                            <div className="report-date">
                              <CalendarDays size={14} />
                              {formatDate(report.created_at)}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </section>
        )}
      </main>

      {selectedItem && (
        <div className="items-modal-overlay" onClick={closeEditModal}>
          <div className="items-edit-modal" onClick={event => event.stopPropagation()}>
            <div className="items-modal-header">
              <div>
                <span className="items-eyebrow">GESTION DE L'OBJET</span>
                <h2>Modifier l'objet</h2>
              </div>
              <button className="items-modal-close" onClick={closeEditModal} type="button">
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleUpdate}>
              <label className="items-form-label">
                Nom de l'objet
                <input value={editName} onChange={event => setEditName(event.target.value)} required />
              </label>

              <label className="items-form-label">
                Catégorie
                <input value={editCategory} onChange={event => setEditCategory(event.target.value)} required />
              </label>

              <label className="items-form-label">
                Description
                <textarea
                  value={editDescription}
                  onChange={event => setEditDescription(event.target.value)}
                  rows="3"
                />
              </label>

              <label className="items-form-label">
                Photo de l'objet
                <div className="items-edit-upload">
                  {editPreview
                    ? <img src={editPreview} alt="Aperçu de l'objet" />
                    : <ImagePlus size={28} />}
                  <span>Choisir une nouvelle photo</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoChange}
                  />
                </div>
                <small>JPG, PNG ou WEBP — 5 Mo maximum.</small>
              </label>

              <div className="items-modal-actions">
                <button type="button" className="items-cancel-button" onClick={closeEditModal} disabled={saving}>
                  Annuler
                </button>
                <button type="submit" className="items-save-button" disabled={saving}>
                  {saving
                    ? <><LoaderCircle size={17} className="items-spinner" /> Enregistrement...</>
                    : "Enregistrer les modifications"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Items;
/* Gestion des objets : consultation, modification, suppression et QR codes. */
