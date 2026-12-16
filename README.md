# RETROUVE

RETROUVE est une API FastAPI dédiée à l'identification d'objets perdus ou trouvés
à partir d'un jeton associé à un QR code.

## Architecture

Le backend est organisé autour de trois couches principales :

* `backend/app/main.py` — création de l'application FastAPI et définition des routes.
* `backend/app/core/config.py` — lecture et validation des variables d'environnement.
* `backend/app/db/session.py` — création du moteur PostgreSQL, des sessions SQLAlchemy
  et de la classe de base des modèles.
* `backend/app/models/` — modèles de données SQLAlchemy : utilisateur, objet et
  déclaration d'objet trouvé.
* `backend/migrations/` — migrations de schéma Alembic.

## Prérequis

* Python 3.10 ou supérieur.
* PostgreSQL.

## Installation

Depuis la racine du projet :

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
copy .env.example .env
```

Modifier ensuite les valeurs du fichier `backend/.env` pour correspondre à
l'installation PostgreSQL locale.

## Configuration

Variables prises en charge :

| Variable | Description | Défaut |
|---|---|---|
| `APP_NAME` | Nom affiché dans l'application | `RETROUVE` |
| `APP_ENV` | Environnement d'exécution ; affiche les requêtes SQL en développement | `development` |
| `DB_HOST` | Adresse du serveur PostgreSQL | obligatoire |
| `DB_PORT` | Port PostgreSQL | `5432` |
| `DB_NAME` | Nom de la base | obligatoire |
| `DB_USER` | Utilisateur PostgreSQL | obligatoire |
| `DB_PASSWORD` | Mot de passe PostgreSQL | obligatoire |

## Démarrage

Depuis le dossier `backend` :

```powershell
uvicorn app.main:app --reload
```

L'API est disponible sur `http://127.0.0.1:8000` et la documentation interactive
Swagger sur `http://127.0.0.1:8000/docs`.

## Routes actuelles

| Méthode | Route | Description |
|---|---|---|
| `GET` | `/` | Retourne l'état général de l'application. |
| `GET` | `/db-check` | Teste une requête minimale sur PostgreSQL. |
| `POST` | `/auth/register` | Crée un compte utilisateur. |
| `POST` | `/auth/login` | Authentifie un utilisateur et retourne un jeton JWT. |
| `GET` | `/auth/me` | Retourne le profil de l'utilisateur authentifié. |

Une erreur HTTP 503 est retournée par `/db-check` lorsqu'une erreur SQLAlchemy
empêche la connexion à la base.

## Modèle de données

* **User** : compte propriétaire des objets. Un utilisateur peut posséder plusieurs
  objets.
* **Item** : objet enregistré par un utilisateur. Chaque objet possède un identifiant
  UUID, un jeton QR unique et un statut.
* **FoundReport** : déclaration associée à un objet. Elle contient les coordonnées
  facultatives du déclarant, un message, le lieu où l'objet a été trouvé et son statut.

Les suppressions sont propagées : la suppression d'un utilisateur supprime ses objets,
et la suppression d'un objet supprime ses déclarations.

## Migrations

Depuis le dossier `backend` :

```powershell
alembic revision --autogenerate -m "description"
alembic upgrade head
```

Pour revenir en arrière :

```powershell
alembic downgrade -1
```

## Tests

Le dépôt ne contient pas encore de suite de tests automatisés. Toute modification
des modèles ou des routes doit être vérifiée avec l'application démarrée et une
base PostgreSQL disponible.
