
/* Création d'objet : collecte les informations et télécharge une photo valide. */
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Package,
  ImagePlus,
  X,
  ShieldCheck
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function NewItem() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    description: "",
  });

  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  }

  function handlePhotoChange(event) {
    const file = event.target.files[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Format accepté : JPG, PNG ou WEBP.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("La photo ne doit pas dépasser 5 Mo.");
      return;
    }

    setError("");
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  }

  function removePhoto() {
    if (preview) URL.revokeObjectURL(preview);

    setPhoto(null);
    setPreview("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    if (!photo) {
      setError("Veuillez ajouter une photo de votre objet.");
      return;
    }

    const token = localStorage.getItem("access_token");

    if (!token) {
      navigate("/connexion");
      return;
    }

    const data = new FormData();

    data.append("name", formData.name);
    data.append("category", formData.category);
    data.append("description", formData.description);
    data.append("photo", photo);

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/items/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: data,
      });

      const result = await response.json().catch(() => ({}));

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("access_token");
        navigate("/connexion");
        return;
      }

      if (!response.ok) {
        throw new Error(
          typeof result.detail === "string"
            ? result.detail
            : "Impossible d'enregistrer cet objet."
        );
      }

      navigate("/dashboard");

    } catch (err) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="new-item-page">

      <div className="new-item-container">

        <Link to="/dashboard" className="new-item-back">
          <ArrowLeft size={18} />
          Retour au tableau de bord
        </Link>

        <header className="new-item-header">
          <div className="new-item-icon">
            <Package size={28} />
          </div>

          <span className="new-item-eyebrow">
            VOTRE COLLECTION
          </span>

          <h1>Enregistrer un objet.</h1>

          <p>
            Ajoutez les informations de votre bien pour lui attribuer
            son identité numérique RETROUVE.
          </p>
        </header>

        <form className="new-item-form" onSubmit={handleSubmit}>

          <div className="new-item-field">
            <label htmlFor="name">Nom de l'objet *</label>
            <input
              id="name"
              name="name"
              type="text"
              placeholder="Ex : Sac à dos, ordinateur, téléphone..."
              value={formData.name}
              onChange={handleChange}
              minLength={2}
              maxLength={150}
              required
            />
          </div>

          <div className="new-item-field">
            <label htmlFor="category">Catégorie *</label>
            <input
              id="category"
              name="category"
              type="text"
              placeholder="Ex : Électronique, accessoires, documents..."
              value={formData.category}
              onChange={handleChange}
              minLength={2}
              maxLength={100}
              required
            />
          </div>

          <div className="new-item-field">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              placeholder="Décrivez votre objet : couleur, marque, signes distinctifs..."
              value={formData.description}
              onChange={handleChange}
              rows={4}
            />
          </div>

          <div className="new-item-field">
            <label>Photo de l'objet *</label>

            {preview ? (
              <div className="new-item-preview">
                <img src={preview} alt="Aperçu de l'objet" />

                <button
                  type="button"
                  className="new-item-remove"
                  onClick={removePhoto}
                  aria-label="Supprimer la photo"
                >
                  <X size={18} />
                </button>
              </div>
            ) : (
              <label className="new-item-upload">
                <ImagePlus size={35} />
                <strong>Ajouter une photo</strong>
                <span>JPG, PNG ou WEBP · 5 Mo maximum</span>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange}
                  required
                  hidden
                />
              </label>
            )}
          </div>

          {error && (
            <div className="new-item-error" role="alert">
              {error}
            </div>
          )}

          <div className="new-item-security">
            <ShieldCheck size={20} />
            <span>
              Vos informations sont associées à votre compte personnel.
            </span>
          </div>

          <button
            type="submit"
            className="new-item-submit"
            disabled={loading}
          >
            {loading ? "Enregistrement en cours..." : "Enregistrer mon objet"}
          </button>

        </form>

      </div>
    </main>
  );
}

export default NewItem;
/* Création d'objet : collecte les informations et télécharge une photo valide. */
