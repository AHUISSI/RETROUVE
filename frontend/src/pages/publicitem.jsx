
/* Fiche publique : affiche un objet par QR token et permet un signalement. */
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Search,
  ShieldCheck,
  MapPin,
  User,
  Phone,
  MessageSquare,
  Package,
  CheckCircle2,
  AlertCircle,
  LoaderCircle
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function PublicItem() {
  const { qrToken } = useParams();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [finderName, setFinderName] = useState("");
  const [finderContact, setFinderContact] = useState("");
  const [foundLocation, setFoundLocation] = useState("");
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    async function loadItem() {
      try {
        const response = await fetch(
          `${API_URL}/public/items/${qrToken}`
        );

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error("Cet objet est introuvable ou indisponible.");
          }

          throw new Error("Impossible de charger les informations de l'objet.");
        }

        const data = await response.json();
        setItem(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadItem();
  }, [qrToken]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch(
        `${API_URL}/public/items/${qrToken}/reports`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            finder_name: finderName.trim(),
            finder_contact: finderContact.trim(),
            found_location: foundLocation.trim() || null,
            message: message.trim()
          })
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Impossible de transmettre votre déclaration."
        );
      }

      setSuccess(true);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="public-state-page">
        <LoaderCircle size={35} className="public-spinner" />
        <p>Identification de l'objet...</p>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="public-state-page">
        <div className="public-state-icon public-error-icon">
          <AlertCircle size={35} />
        </div>
        <h1>Objet introuvable</h1>
        <p>{error || "Cet objet n'est pas disponible."}</p>
        <a href="/" className="public-home-link">
          Retour à RETROUVE
        </a>
      </div>
    );
  }

  return (
    <div className="public-item-page">
      <header className="public-header">
        <a href="/" className="public-logo">
          RETROUVE<span>.</span>
        </a>

        <div className="public-secure-label">
          <ShieldCheck size={17} />
          Plateforme sécurisée
        </div>
      </header>

      <main className="public-main">
        <div className="public-intro">
          <div className="public-success-badge">
            <Search size={16} />
            OBJET IDENTIFIÉ
          </div>

          <h1>
            Vous avez trouvé
            <br />
            <span>cet objet ?</span>
          </h1>

          <p>
            Merci de prendre quelques instants pour aider son propriétaire
            à le retrouver.
          </p>
        </div>

        <section className="public-item-card">
          <div className="public-item-photo">
            {item.photo_url ? (
              <img
                src={`${API_URL}${item.photo_url}`}
                alt={item.name}
              />
            ) : (
              <Package size={55} />
            )}
          </div>

          <div className="public-item-details">
            <span className="public-item-category">{item.category}</span>
            <h2>{item.name}</h2>
            <p>
              {item.description || "Aucune description disponible."}
            </p>
          </div>
        </section>

        <section className="public-form-section">
          {success ? (
            <div className="public-success-card">
              <div className="public-success-icon">
                <CheckCircle2 size={42} />
              </div>

              <h2>Déclaration transmise !</h2>

              <p>
                Merci pour votre geste. Votre déclaration a bien été
                enregistrée. Le propriétaire pourra consulter les
                informations transmises depuis son espace RETROUVE.
              </p>

              <div className="public-privacy-note">
                <ShieldCheck size={18} />
                Vos informations ont été transmises de manière sécurisée.
              </div>
            </div>
          ) : (
            <>
              <div className="public-form-heading">
                <span className="public-step-label">DÉCLARATION</span>
                <h2>Signaler cet objet trouvé</h2>
                <p>
                  Renseignez vos informations afin que le propriétaire
                  puisse organiser la récupération de son objet.
                </p>
              </div>

              <form className="public-found-form" onSubmit={handleSubmit}>
                <label>
                  Votre nom complet
                  <div className="public-input-wrapper">
                    <User size={18} />
                    <input
                      type="text"
                      placeholder="Ex : Jean Kouassi"
                      value={finderName}
                      onChange={(event) => setFinderName(event.target.value)}
                      minLength={2}
                      maxLength={150}
                      required
                    />
                  </div>
                </label>

                <label>
                  Votre contact
                  <div className="public-input-wrapper">
                    <Phone size={18} />
                    <input
                      type="text"
                      placeholder="Téléphone ou adresse e-mail"
                      value={finderContact}
                      onChange={(event) => setFinderContact(event.target.value)}
                      minLength={5}
                      maxLength={255}
                      required
                    />
                  </div>
                </label>

                <label>
                  Où avez-vous trouvé l'objet ?
                  <div className="public-input-wrapper">
                    <MapPin size={18} />
                    <input
                      type="text"
                      placeholder="Ex : Cocody, Abidjan"
                      value={foundLocation}
                      onChange={(event) => setFoundLocation(event.target.value)}
                      maxLength={255}
                    />
                  </div>
                </label>

                <label>
                  Votre message
                  <div className="public-textarea-wrapper">
                    <MessageSquare size={18} />
                    <textarea
                      placeholder="Décrivez les circonstances de la découverte et indiquez comment le propriétaire peut vous joindre..."
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      minLength={5}
                      maxLength={2000}
                      rows={5}
                      required
                    />
                  </div>
                </label>

                {submitError && (
                  <div className="public-submit-error">
                    <AlertCircle size={17} />
                    {submitError}
                  </div>
                )}

                <div className="public-privacy-note">
                  <ShieldCheck size={18} />
                  Vos coordonnées ne seront pas affichées publiquement.
                </div>

                <button
                  type="submit"
                  className="public-submit-button"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <LoaderCircle size={19} className="public-spinner" />
                      Transmission en cours...
                    </>
                  ) : (
                    "Transmettre ma déclaration"
                  )}
                </button>
              </form>
            </>
          )}
        </section>
      </main>

      <footer className="public-footer">
        <a href="/" className="public-logo">
          RETROUVE<span>.</span>
        </a>
        <p>Un objet perdu mérite une seconde chance.</p>
        <span>© {new Date().getFullYear()} RETROUVE</span>
      </footer>
    </div>
  );
}

export default PublicItem;
/* Fiche publique : affiche un objet par QR token et permet un signalement. */
