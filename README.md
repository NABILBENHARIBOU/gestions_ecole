# Gestion Ecole

Gestion Ecole est une application web de gestion scolaire composee d'une API Django REST et d'une interface React. Elle permet de gerer les utilisateurs, les eleves, les enseignants, les classes, les cours, les notes, les presences, les emplois du temps et les paiements.

## Technologies

- Backend : Django 6, Django REST Framework, Simple JWT, SQLite
- Frontend : React, TypeScript, Vite, Tailwind CSS, shadcn/ui
- Authentification : JWT avec roles utilisateur

## Structure du projet

```text
gestion_ecole/
├── backend/        # API Django
│   ├── backend/    # Configuration Django
│   ├── authentification/
│   ├── eleves/
│   ├── enseignants/
│   ├── emploi_du_temps/
│   ├── notes/
│   ├── paiements/
│   └── presences/
└── frontend/       # Application React + Vite
    └── src/
```

## Fonctionnalites principales

- Connexion, inscription, deconnexion et profil utilisateur
- Gestion des roles : admin, enseignant, eleve, parent et comptable
- Gestion des eleves, parents, enseignants et comptables
- Gestion des classes et annees scolaires
- Gestion des matieres et des cours
- Suivi des notes et des presences
- Gestion des emplois du temps
- Gestion des paiements et types de frais
- Tableaux de bord adaptes a chaque role

## Prerequis

- Python 3.14 ou version compatible avec Django 6
- Node.js et npm
- Git, si le projet est clone depuis un depot distant

## Installation du backend

Depuis la racine du projet :

```powershell
cd backend
python -m venv env
.\env\Scripts\Activate.ps1
pip install Django djangorestframework djangorestframework-simplejwt django-cors-headers django-filter pillow python-dotenv
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

L'API sera disponible sur :

```text
http://localhost:8000/api/
```

L'administration Django sera disponible sur :

```text
http://localhost:8000/admin/
```

## Installation du frontend

Dans un deuxieme terminal, depuis la racine du projet :

```powershell
cd frontend
npm install
npm run dev
```

L'application sera disponible sur :

```text
http://localhost:5173/
```

Par defaut, le frontend appelle l'API sur `http://localhost:8000/api`. Pour changer cette URL, creer un fichier `.env` dans `frontend/` :

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

## Routes principales du frontend

- `/` : page d'accueil
- `/login` : connexion
- `/register` : inscription
- `/admin` : tableau de bord administrateur
- `/enseignant` : tableau de bord enseignant
- `/eleve` : tableau de bord eleve
- `/parent` : tableau de bord parent
- `/comptable` : tableau de bord comptable

## Endpoints API principaux

- `POST /api/auth/connexion/` : connexion
- `POST /api/auth/inscription/` : inscription
- `POST /api/auth/refresh/` : rafraichissement du token JWT
- `POST /api/auth/deconnexion/` : deconnexion
- `GET /api/auth/mon-profil/` : profil de l'utilisateur connecte
- `/api/eleves/` : eleves, classes et annees scolaires
- `/api/enseignants/` : enseignants, matieres et cours
- `/api/emploi_du_temps/` : emplois du temps
- `/api/notes/` : notes
- `/api/paiements/` : paiements
- `/api/presences/` : presences

## Scripts utiles

Backend :

```powershell
python manage.py makemigrations
python manage.py migrate
python manage.py runserver
python manage.py test
```

Frontend :

```powershell
npm run dev
npm run build
npm run lint
npm run preview
```

## Base de donnees

Le projet utilise SQLite en developpement. Le fichier de base de donnees se trouve ici :

```text
backend/db.sqlite3
```

## Notes de configuration

- Le backend autorise actuellement les requetes CORS depuis `http://localhost:5173`.
- L'authentification API utilise le header `Authorization: Bearer <token>`.
- Les routes protegees du frontend redirigent selon le role de l'utilisateur connecte.

