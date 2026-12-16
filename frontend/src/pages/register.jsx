
/* Page d'inscription : crée un compte puis redirige vers la connexion. */
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, UserPlus } from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function Register() {
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          phone: formData.phone.trim() || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const detail = data.detail;

        throw new Error(
          typeof detail === "string"
            ? detail
            : "Impossible de créer votre compte. Vérifiez vos informations."
        );
      }

      setSuccess("Votre compte a été créé avec succès !");
      setFormData({
        full_name: "",
        email: "",
        phone: "",
        password: "",
      });
    } catch (err) {
      setError(
        err.message || "Impossible de contacter le serveur."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <Link to="/" className="auth-back">
        <ArrowLeft size={18} /> Retour à l'accueil
      </Link>

      <section className="auth-card">
        <div className="auth-logo">RETROUVE<span>.</span></div>

        <div className="auth-icon">
          <UserPlus size={28} />
        </div>

        <h1>Rejoignez RETROUVE.</h1>

        <p className="auth-description">
          Créez votre compte et donnez une seconde chance à vos objets perdus.
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="full_name">Nom complet</label>
          <input
            id="full_name"
            name="full_name"
            type="text"
            placeholder="Votre nom complet"
            value={formData.full_name}
            onChange={handleChange}
            required
          />

          <label htmlFor="email">Adresse e-mail</label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="exemple@email.com"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label htmlFor="phone">Téléphone</label>
          <input
            id="phone"
            name="phone"
            type="tel"
            placeholder="Votre numéro de téléphone"
            value={formData.phone}
            onChange={handleChange}
          />

          <label htmlFor="password">Mot de passe</label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="Choisissez un mot de passe"
            value={formData.password}
            onChange={handleChange}
            required
          />

          {error && <p className="auth-error">{error}</p>}
          {success && <p className="auth-success">{success}</p>}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? "Création en cours..." : "Créer mon compte"}
          </button>
        </form>

        <p className="auth-switch">
          Vous avez déjà un compte ? <Link to="/connexion">Se connecter</Link>
        </p>
      </section>
    </main>
  );
}

export default Register;
/* Page d'inscription : crée un compte puis redirige vers la connexion. */
