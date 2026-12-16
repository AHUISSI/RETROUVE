
/* Paramètres du compte : modification du profil et du mot de passe. */
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, UserRound, Mail, Phone, Lock,
  ShieldCheck, Save, Eye, EyeOff, LoaderCircle,
  CheckCircle2, AlertCircle
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function Settings() {
  const navigate = useNavigate();
  const token = localStorage.getItem("access_token");

  const [profile, setProfile] = useState({
    full_name: "",
    email: "",
    phone: ""
  });

  const [passwords, setPasswords] = useState({
    current_password: "",
    new_password: ""
  });

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      if (!token) {
        navigate("/connexion");
        return;
      }

      try {
        const response = await fetch(`${API_URL}/auth/me`, {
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
          throw new Error("Impossible de charger votre profil.");
        }

        const data = await response.json();

        setProfile({
          full_name: data.full_name || "",
          email: data.email || "",
          phone: data.phone || ""
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  async function handleProfileSubmit(event) {
    event.preventDefault();

    setMessage("");
    setError("");
    setSavingProfile(true);

    try {
      const response = await fetch(`${API_URL}/auth/me`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(profile)
      });

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("access_token");
        navigate("/connexion");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.detail || "Impossible de modifier votre profil."
        );
      }

      setProfile({
        full_name: data.full_name || "",
        email: data.email || "",
        phone: data.phone || ""
      });

      setMessage("Votre profil a été mis à jour avec succès.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (passwords.new_password.length < 8) {
      setPasswordError(
        "Le nouveau mot de passe doit contenir au moins 8 caractères."
      );
      return;
    }

    setSavingPassword(true);

    try {
      const response = await fetch(
        `${API_URL}/auth/change-password`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify(passwords)
        }
      );

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("access_token");
        navigate("/connexion");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.detail || "Impossible de modifier votre mot de passe."
        );
      }

      setPasswords({
        current_password: "",
        new_password: ""
      });

      setPasswordMessage(data.message);
    } catch (err) {
      setPasswordError(err.message);
    } finally {
      setSavingPassword(false);
    }
  }

  if (loading) {
    return (
      <div className="settings-loading">
        <LoaderCircle size={32} className="settings-spinner" />
        <p>Chargement de votre espace...</p>
      </div>
    );
  }

  return (
    <div className="settings-page">

      <header className="settings-topbar">
        <button
          className="settings-back"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft size={18} />
          Tableau de bord
        </button>

        <div className="settings-brand">
          RETROUVE<span>.</span>
        </div>
      </header>

      <main className="settings-main">

        <section className="settings-heading">
          <span className="settings-eyebrow">
            MON ESPACE PERSONNEL
          </span>

          <h1>Paramètres du compte<span>.</span></h1>

          <p>
            Gérez vos informations personnelles et sécurisez votre compte.
          </p>
        </section>

        <section className="settings-layout">

          {/* PROFIL PERSONNEL */}
          <article className="settings-card">

            <div className="settings-card-heading">
              <div className="settings-icon">
                <UserRound size={21} />
              </div>

              <div>
                <h2>Informations personnelles</h2>
                <p>Modifiez les informations de votre compte.</p>
              </div>
            </div>

            {message && (
              <div className="settings-alert success">
                <CheckCircle2 size={18} />
                {message}
              </div>
            )}

            {error && (
              <div className="settings-alert error">
                <AlertCircle size={18} />
                {error}
              </div>
            )}

            <form onSubmit={handleProfileSubmit}>

              <label className="settings-field">
                Nom complet

                <div className="settings-input-wrapper">
                  <UserRound size={18} />
                  <input
                    type="text"
                    value={profile.full_name}
                    onChange={e =>
                      setProfile({
                        ...profile,
                        full_name: e.target.value
                      })
                    }
                    minLength={2}
                    maxLength={150}
                    required
                  />
                </div>
              </label>

              <label className="settings-field">
                Adresse e-mail

                <div className="settings-input-wrapper">
                  <Mail size={18} />
                  <input
                    type="email"
                    value={profile.email}
                    onChange={e =>
                      setProfile({
                        ...profile,
                        email: e.target.value
                      })
                    }
                    required
                  />
                </div>
              </label>

              <label className="settings-field">
                Numéro de téléphone

                <div className="settings-input-wrapper">
                  <Phone size={18} />
                  <input
                    type="tel"
                    placeholder="+225 07 XX XX XX XX"
                    value={profile.phone}
                    onChange={e =>
                      setProfile({
                        ...profile,
                        phone: e.target.value
                      })
                    }
                  />
                </div>
              </label>

              <button
                className="settings-submit"
                type="submit"
                disabled={savingProfile}
              >
                {savingProfile ? (
                  <LoaderCircle size={18} className="settings-spinner" />
                ) : (
                  <Save size={18} />
                )}
                Enregistrer les modifications
              </button>

            </form>
          </article>

          {/* SÉCURITÉ */}
          <article className="settings-card">

            <div className="settings-card-heading">
              <div className="settings-icon">
                <ShieldCheck size={21} />
              </div>

              <div>
                <h2>Sécurité du compte</h2>
                <p>Modifiez votre mot de passe.</p>
              </div>
            </div>

            {passwordMessage && (
              <div className="settings-alert success">
                <CheckCircle2 size={18} />
                {passwordMessage}
              </div>
            )}

            {passwordError && (
              <div className="settings-alert error">
                <AlertCircle size={18} />
                {passwordError}
              </div>
            )}

            <form onSubmit={handlePasswordSubmit}>

              <label className="settings-field">
                Ancien mot de passe

                <div className="settings-input-wrapper">
                  <Lock size={18} />
                  <input
                    type={showCurrentPassword ? "text" : "password"}
                    value={passwords.current_password}
                    onChange={e =>
                      setPasswords({
                        ...passwords,
                        current_password: e.target.value
                      })
                    }
                    required
                  />

                  <button
                    type="button"
                    className="settings-eye"
                    onClick={() =>
                      setShowCurrentPassword(!showCurrentPassword)
                    }
                  >
                    {showCurrentPassword
                      ? <EyeOff size={18} />
                      : <Eye size={18} />}
                  </button>
                </div>
              </label>

              <label className="settings-field">
                Nouveau mot de passe

                <div className="settings-input-wrapper">
                  <Lock size={18} />
                  <input
                    type={showNewPassword ? "text" : "password"}
                    value={passwords.new_password}
                    onChange={e =>
                      setPasswords({
                        ...passwords,
                        new_password: e.target.value
                      })
                    }
                    minLength={8}
                    maxLength={128}
                    required
                  />

                  <button
                    type="button"
                    className="settings-eye"
                    onClick={() =>
                      setShowNewPassword(!showNewPassword)
                    }
                  >
                    {showNewPassword
                      ? <EyeOff size={18} />
                      : <Eye size={18} />}
                  </button>
                </div>

                <span className="settings-hint">
                  Minimum 8 caractères.
                </span>
              </label>

              <button
                className="settings-submit"
                type="submit"
                disabled={savingPassword}
              >
                {savingPassword ? (
                  <LoaderCircle size={18} className="settings-spinner" />
                ) : (
                  <ShieldCheck size={18} />
                )}
                Modifier mon mot de passe
              </button>

            </form>
          </article>

        </section>

        <footer className="settings-footer">
          <ShieldCheck size={17} />
          Vos informations personnelles sont protégées par RETROUVE.
        </footer>

      </main>
    </div>
  );
}

export default Settings;
/* Paramètres du compte : modification du profil et du mot de passe. */
