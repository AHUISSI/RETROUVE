
/* Page d'accueil : présentation publique de RETROUVE et navigation principale. */
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useInView,
  useMotionValue,
  useTransform,
  animate
} from "framer-motion";
import {
  ArrowRight,
  ShieldCheck,
  QrCode,
  Smartphone,
  Package,
  Menu,
  X
} from "lucide-react";

function Counter({ value, suffix = "+" }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const count = useMotionValue(0);

  const rounded = useTransform(count, (latest) =>
    Math.round(latest).toLocaleString("fr-FR")
  );

  useEffect(() => {
    if (isInView) {
      const controls = animate(count, value, {
        duration: 2,
        ease: "easeOut"
      });

      return controls.stop;
    }
  }, [isInView, count, value]);

  return (
    <span ref={ref}>
      <motion.span>{rounded}</motion.span>
      {suffix}
    </span>
  );
}

const fadeUp = {
  hidden: { opacity: 0, y: 35 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: "easeOut" }
  }
};

function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <main>
      <nav className="navbar">
        <Link to="/" className="logo" onClick={() => setIsMenuOpen(false)}>
          RETROUVE<span>.</span>
        </Link>

        <div
          className={`nav-links${isMenuOpen ? " is-open" : ""}`}
          id="primary-navigation"
        >
          <a href="#fonctionnement" onClick={() => setIsMenuOpen(false)}>Comment ça marche</a>
          <a href="#avantages" onClick={() => setIsMenuOpen(false)}>Pourquoi RETROUVE</a>
          <a href="#contact" onClick={() => setIsMenuOpen(false)}>Contact</a>
          <div className="mobile-auth-links">
            <Link to="/connexion" onClick={() => setIsMenuOpen(false)}>Connexion</Link>
            <Link to="/inscription" onClick={() => setIsMenuOpen(false)}>Commencer</Link>
          </div>
        </div>

        <div className="nav-actions">
          <Link to="/connexion" className="login-link">
            Connexion
          </Link>
          <Link to="/inscription" className="nav-button">
            Commencer <ArrowRight size={16} />
          </Link>
        </div>

        <button
          className="mobile-menu"
          type="button"
          aria-label={isMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={isMenuOpen}
          aria-controls="primary-navigation"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </nav>

      <section className="hero">
        <div className="hero-glow" />

        <div className="hero-content">
          <motion.div
            className="hero-text"
            initial="hidden"
            animate="visible"
            variants={fadeUp}
          >
            <div className="eyebrow">
              <span className="pulse-dot" />
              LA TECHNOLOGIE AU SERVICE DE VOS OBJETS
            </div>

            <h1>
              Perdu aujourd'hui.
              <br />
              <span>Retrouvé demain.</span>
            </h1>

            <p>
              Vos objets ont une histoire. Donnez-leur une chance
              de retrouver leur chemin grâce à une simple étiquette
              QR code.
            </p>

            <div className="hero-buttons">
              <Link to="/inscription" className="primary-button">
                Protéger mes objets <ArrowRight size={18} />
              </Link>
              <a href="#fonctionnement" className="secondary-button">
                Découvrir le concept
              </a>
            </div>

            <div className="hero-trust">
              <ShieldCheck size={19} />
              Simple, accessible et pensé pour tous.
            </div>
          </motion.div>

          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, scale: 0.9, x: 30 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
          >
            <div className="image-frame">
              <img
                src="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1100&q=85"
                alt="Sac à dos prêt à être identifié"
              />

              <div className="image-overlay" />

              <div className="scan-card">
                <div className="scan-icon">
                  <QrCode size={25} />
                </div>
                <div>
                  <strong>Un simple scan.</strong>
                  <p>Une chance de retrouver son propriétaire.</p>
                </div>
              </div>

              <div className="floating-badge">
                <span className="green-indicator" />
                Identification intelligente
              </div>
            </div>

            <div className="visual-decoration decoration-one" />
            <div className="visual-decoration decoration-two" />
          </motion.div>
        </div>

        <div className="hero-bottom">
          <span>UNE NOUVELLE FAÇON DE RETROUVER</span>
          <span>01 — 03</span>
        </div>
      </section>

      <section className="stats-section" id="avantages">
        <motion.div
          className="stats-intro"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
        >
          <span className="section-label">NOTRE AMBITION</span>
          <h2>
            Chaque objet mérite
            <br />de retrouver son <span>propriétaire.</span>
          </h2>
        </motion.div>

        <div className="stats-grid">
          <div className="stat-item">
            <strong><Counter value={3} /></strong>
            <p>Étapes simples pour identifier un objet</p>
          </div>
          <div className="stat-item">
            <strong><Counter value={24} suffix="/7" /></strong>
            <p>Accès à la page publique de votre objet</p>
          </div>
          <div className="stat-item">
            <strong><Counter value={1} suffix=" QR" /></strong>
            <p>Un code unique pour chaque objet</p>
          </div>
        </div>
        <p className="stats-note">
          Ces chiffres décrivent le fonctionnement du service,
          pas des résultats statistiques d'utilisation.
        </p>
      </section>

      <section className="how-section" id="fonctionnement">
        <div className="section-heading">
          <span className="section-label">COMMENT ÇA MARCHE ?</span>
          <h2>
            Trois étapes.
            <br />
            <span>Une vraie différence.</span>
          </h2>
          <p>
            RETROUVE rend la restitution de vos objets plus simple
            grâce à la technologie QR.
          </p>
        </div>

        <div className="steps-grid">
          <motion.article
            className="step-card"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
          >
            <div className="step-image">
              <img
                src="https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=85"
                alt="Ordinateur portable"
              />
              <span className="step-number">01</span>
            </div>
            <div className="step-content">
              <Package size={22} />
              <h3>Enregistrez votre objet</h3>
              <p>
                Créez votre compte et ajoutez une photo ainsi que
                les informations de votre objet.
              </p>
            </div>
          </motion.article>

          <motion.article
            className="step-card"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            transition={{ delay: 0.15 }}
          >
            <div className="step-image">
              <img
                src="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=85"
                alt="Téléphone utilisé pour scanner un QR code"
              />
              <span className="step-number">02</span>
            </div>
            <div className="step-content">
              <QrCode size={22} />
              <h3>Collez votre QR code</h3>
              <p>
                Téléchargez votre QR code, imprimez-le et
                attachez-le à votre objet.
              </p>
            </div>
          </motion.article>

          <motion.article
            className="step-card"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            transition={{ delay: 0.3 }}
          >
            <div className="step-image">
              <img
                src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=85"
                alt="Personne utilisant un ordinateur"
              />
              <span className="step-number">03</span>
            </div>
            <div className="step-content">
              <Smartphone size={22} />
              <h3>Recevez un signalement</h3>
              <p>
                Une personne retrouve votre objet, scanne le code
                et vous transmet un message.
              </p>
            </div>
          </motion.article>
        </div>
      </section>

      <section className="final-cta" id="contact">
        <div className="cta-glow" />
        <span className="section-label">NE LAISSEZ PLUS LE HASARD DÉCIDER</span>
        <h2>
          Un petit QR code.
          <br />
          <span>Une grande tranquillité.</span>
        </h2>
        <p>
          Commencez à identifier vos objets dès aujourd'hui.
        </p>
        <Link to="/inscription" className="primary-button">
          Rejoindre RETROUVE <ArrowRight size={18} />
        </Link>
      </section>

      <footer className="footer">
        <Link to="/" className="logo">RETROUVE<span>.</span></Link>
        <p>© 2026 RETROUVE. Tous droits réservés.</p>
        <span>Conçu pour rapprocher les objets de leurs propriétaires.</span>
      </footer>
    </main>
  );
}

export default App;
/* Page d'accueil : présentation publique de RETROUVE et navigation principale. */
