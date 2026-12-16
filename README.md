# RETROUVE

RETROUVE est une application web de gestion d'objets perdus ou retrouvés.
Elle associe chaque objet enregistré à un jeton unique utilisé pour générer
un QR code public, recevoir des signalements et notifier son propriétaire.

## Fonctionnalités

- création et connexion de comptes utilisateurs ;
- authentification JWT avec mots de passe protégés par Argon2 ;
- ajout, modification, consultation et suppression d'objets ;
- téléchargement et validation de photos JPG, PNG ou WEBP jusqu'à 5 Mo ;
- génération d'un QR code pointant vers la fiche publique de l'objet ;
- signalement public d'un objet trouvé avec coordonnées et localisation ;
- gestion des signalements par statut : `pending`, `in_progress`, `recovered` ;
- notifications de nouveaux signalements, notifications lues et suppression ;
- modification du profil et changement du mot de passe ;
- interface responsive React et navigation protégée par JWT.

## Architecture

```text
RETROUVE/
├── backend/
│   ├── app/
│   │   ├── api/routes/       Routes FastAPI
│   │   ├── core/             Configuration, JWT et sécurité
│   │   ├── db/               Connexion SQLAlchemy
│   │   ├── models/           Modèles PostgreSQL
│   │   └── schemas/          Schémas de validation Pydantic
│   ├── migrations/           Migrations Alembic
│   ├── uploads/items/        Photos enregistrées
│   └── requirements.txt
├── frontend/
│   ├── src/pages/            Pages React
│   ├── src/App.jsx           Routes et protection des pages
│   └── src/index.css         Styles globaux et dashboard
├── alembic.ini               Configuration Alembic
└── README.md
```

## Prérequis

- Windows PowerShell ;
- Python 3.10 ou supérieur ;
- Node.js 18 ou supérieur ;
- PostgreSQL ;
- npm.

## Installation du backend

Depuis la racine :

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
copy .env.example .env
```

Renseignez ensuite `backend/.env` avec les informations PostgreSQL locales.

## Configuration backend

| Variable | Description | Défaut |
|---|---|---|
| `APP_NAME` | Nom de l'application | `RETROUVE` |
| `APP_ENV` | Environnement ; active les requêtes SQL en console | `development` |
| `SECRET_KEY` | Clé utilisée pour signer les jetons JWT | obligatoire |
| `ALGORITHM` | Algorithme de signature JWT | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Durée de validité du jeton | `30` |
| `DB_HOST` | Hôte PostgreSQL | obligatoire |
| `DB_PORT` | Port PostgreSQL | `5432` |
| `DB_NAME` | Nom de la base | obligatoire |
| `DB_USER` | Utilisateur PostgreSQL | obligatoire |
| `DB_PASSWORD` | Mot de passe PostgreSQL | obligatoire |
| `PUBLIC_BASE_URL` | URL publique du backend utilisée dans le QR code | `http://127.0.0.1:8000` |

Une configuration PostgreSQL minimale peut être créée ainsi :

```sql
CREATE USER retrouve_user WITH PASSWORD 'change-me';
CREATE DATABASE retrouve_db OWNER retrouve_user;
```

## Installation et démarrage du frontend

Depuis une autre invite PowerShell :

```powershell
cd frontend
npm install
npm run dev
```

L'application React est disponible par défaut sur
`http://127.0.0.1:5173`.

## Démarrage du backend

Depuis `backend` :

```powershell
alembic upgrade head
uvicorn app.main:app --reload
```

Le backend répond sur `http://127.0.0.1:8000`.
La documentation Swagger est disponible sur `http://127.0.0.1:8000/docs`.

## Principales routes API

### Authentification

| Méthode | Route | Description |
|---|---|---|
| `POST` | `/auth/register` | Crée un compte |
| `POST` | `/auth/login` | Retourne un jeton JWT |
| `GET` | `/auth/me` | Consulte le profil connecté |
| `PATCH` | `/auth/me` | Modifie le profil connecté |
| `PATCH` | `/auth/change-password` | Modifie le mot de passe |

### Objets et signalements

| Méthode | Route | Description |
|---|---|---|
| `POST` | `/items/` | Ajoute un objet avec sa photo |
| `GET` | `/items/` | Liste les objets du propriétaire |
| `GET` | `/items/{item_id}` | Consulte un objet |
| `PUT` | `/items/{item_id}` | Modifie un objet |
| `DELETE` | `/items/{item_id}` | Supprime un objet |
| `GET` | `/items/{item_id}/qrcode` | Télécharge le QR code PNG |
| `GET` | `/items/reports` | Liste tous les signalements reçus |
| `PATCH` | `/items/reports/{report_id}` | Change le statut d'un signalement |
| `DELETE` | `/items/reports/{report_id}` | Supprime un signalement |

### Accès public

| Méthode | Route | Description |
|---|---|---|
| `GET` | `/public/items/{qr_token}` | Affiche la fiche publique d'un objet actif |
| `POST` | `/public/items/{qr_token}/reports` | Déclare que l'objet a été retrouvé |

Toutes les routes protégées attendent l'en-tête :
`Authorization: Bearer <access_token>`.

## Modèle de données

- **User** : propriétaire, identifiant, nom, email, téléphone, mot de passe et état.
- **Item** : objet, photo, catégorie, description, jeton QR et statut.
- **FoundReport** : signalement, informations du déclarant, lieu et statut.
- **Notification** : alerte liée à un propriétaire, un objet et un signalement.

Les clés étrangères utilisent la suppression en cascade. La suppression d'un
objet retire ses signalements, et la suppression d'un utilisateur retire ses
objets et notifications.

## Migrations Alembic

Depuis `backend` :

```powershell
alembic revision --autogenerate -m "description"
alembic upgrade head
alembic downgrade -1
```

La configuration du dépôt utilise `backend/alembic.ini` ou la configuration
racine `alembic.ini` selon le répertoire d'exécution.

## Vérification

Backend :

```powershell
cd backend
uvicorn app.main:app --reload
```

Frontend :

```powershell
cd frontend
npm run lint
npm run build
```

Le dépôt ne contient pas encore de suite de tests automatisés. Une vérification
fonctionnelle doit utiliser PostgreSQL, démarrer les deux applications et tester
inscription, connexion, ajout d'objet, QR code et signalement public.
