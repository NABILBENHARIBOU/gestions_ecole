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

## Details du frontend

Le frontend est une application React avec TypeScript, construite avec Vite. Il utilise React Router pour la navigation, Tailwind CSS pour le style, shadcn/ui pour les composants d'interface et lucide-react pour les icones.

### Organisation du dossier `frontend/src`

```text
frontend/src/
├── App.tsx                 # Point d'entree de l'application
├── main.tsx                # Montage React dans le DOM
├── routes/                 # Configuration des routes et protection par role
├── pages/                  # Pages principales par espace utilisateur
├── components/             # Composants reutilisables
├── components/ui/          # Composants UI de base
├── lib/                    # Fonctions utilitaires et authentification
├── hooks/                  # Hooks React reutilisables
└── types/                  # Types TypeScript
```

### Espaces utilisateur

L'application contient plusieurs espaces selon le role de l'utilisateur connecte :

- Admin : gestion des eleves, parents, enseignants, comptables, classes, matieres, cours, annees scolaires, emplois du temps et paiements
- Enseignant : consultation du tableau de bord, cours, presences, notes, emploi du temps et profil
- Eleve : consultation du tableau de bord, notes, presences, emploi du temps et profil
- Parent : consultation du tableau de bord, profil et paiements
- Comptable : gestion des paiements, types de frais, tableau de bord et profil

### Authentification frontend

L'authentification est geree dans :

```text
frontend/src/lib/auth.ts
```

Ce fichier contient :

- l'URL de base de l'API avec `VITE_API_BASE_URL`
- la connexion avec `/api/auth/connexion/`
- l'inscription avec `/api/auth/inscription/`
- la deconnexion avec `/api/auth/deconnexion/`
- le stockage de la session JWT dans `localStorage`
- une fonction `apiRequest` pour appeler l'API avec le token `Bearer`

Les routes protegees utilisent :

```text
frontend/src/routes/RequireAuth.tsx
```

Ce composant verifie si l'utilisateur est connecte et si son role est autorise pour acceder a la page demandee.

### Routage frontend

Les routes sont configurees dans :

```text
frontend/src/routes/AppRouter.tsx
```

Les principales routes sont :

- `/` : page d'accueil
- `/login` : connexion
- `/register` : inscription
- `/dashboard` : redirection/tableau de bord general
- `/admin` : tableau de bord administrateur
- `/admin/eleves` : gestion des eleves
- `/admin/parents` : gestion des parents
- `/admin/enseignants` : gestion des enseignants
- `/admin/comptables` : gestion des comptables
- `/admin/classes` : gestion des classes
- `/admin/cours` : gestion des cours
- `/admin/matieres` : gestion des matieres
- `/admin/annees-scolaires` : gestion des annees scolaires
- `/admin/emplois-du-temps` : gestion des emplois du temps
- `/admin/paiements` : gestion des paiements
- `/enseignant` : tableau de bord enseignant
- `/enseignant/cours` : cours de l'enseignant
- `/enseignant/presences` : gestion des presences
- `/enseignant/notes` : gestion des notes
- `/enseignant/emploi-du-temps` : emploi du temps enseignant
- `/eleve` : tableau de bord eleve
- `/eleve/notes` : notes de l'eleve
- `/eleve/presences` : presences de l'eleve
- `/eleve/emploi-du-temps` : emploi du temps eleve
- `/parent` : tableau de bord parent
- `/parent/paiements` : paiements lies aux enfants
- `/comptable` : tableau de bord comptable
- `/comptable/paiements` : gestion des paiements
- `/comptable/types-frais` : gestion des types de frais

### Composants importants

- `components/app-sidebar.tsx` : barre laterale de navigation
- `components/site-header.tsx` : en-tete de l'application
- `components/data-table.tsx` : tableau de donnees reutilisable
- `components/section-cards.tsx` : cartes de statistiques ou resume
- `components/chart-area-interactive.tsx` : graphique interactif
- `components/ui/` : boutons, cartes, tableaux, formulaires, menus, dialogues et composants UI de base

### Appels API

Les appels API du frontend doivent passer par `apiRequest` quand une route necessite une authentification :

```ts
apiRequest("/eleves/liste/")
apiRequest("/enseignants/cours/")
apiRequest("/paiements/")
```

Cette fonction ajoute automatiquement le header :

```text
Authorization: Bearer <token>
```

### Build du frontend

Pour generer une version de production :

```powershell
cd frontend
npm run build
```

Le resultat est genere dans :

```text
frontend/dist/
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
