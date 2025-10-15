Salary → Shares


Une application web pour simuler des plans d'investissement mensuels à partir de votre salaire net. Transformez votre revenu en actions/ETF avec des projections à 10 ans, graphiques, et export CSV.
Fonctionnalités

Authentification : Inscription et connexion sécurisées (email/mot de passe hashé avec bcrypt, JWT pour sessions).
Saisie Salaire : Indiquez votre salaire net mensuel.
Répartition Investissement : Choisissez des % pour actions/ETF (ex: AAPL 50%, SPY 50%).
Simulation Rendement : Calcul projeté à 10 ans avec intérêts composés (7% annuel moyen).
Tableau de Bord : Graphiques interactifs (Recharts), prix live via API Finnhub.
Historique & Export : Visualisez l'historique des simulations et exportez en CSV.
Backend API : Routes sécurisées pour auth, investissements, et données marché.
Base de Données : SQLite pour stockage persistant (users, investments, history).

Technologies

Frontend : Next.js (React), Tailwind CSS, Recharts, Axios, Lucide Icons.
Backend : Node.js, Express, SQLite, JWT, Bcrypt, Node-Fetch.
API Externe : Finnhub (ou Yahoo Finance) pour prix actions/ETF en temps réel.

Prérequis

Node.js (v20+ recommandé).
Compte Finnhub gratuit pour clé API.

Installation

Clonez le repository :
textgit clone https://github.com/votreusername/salary-to-shares.git
cd salary-to-shares

Installez les dépendances :

Backend :
textcd backend
npm install

Frontend :
textcd ../frontend
npm install



Configurez l'environnement (backend/.env) :
textPORT=5000
JWT_SECRET=super_secret_changez_moi
FINNHUB_API_KEY=votre_clé_finnhub
DATABASE_PATH=./database.sqlite

Lancez les serveurs :

Backend (dans un terminal) :
textcd backend
node src/server.js

Frontend (dans un autre terminal) :
textcd frontend
npm run dev



Ouvrez http://localhost:3000 dans votre navigateur.

Utilisation

Inscrivez-vous ou connectez-vous.
Sur le dashboard : Entrez salaire, répartition (total 100%), simulez.
Visualisez projection, prix live, graphique historique.
Exportez vos simulations en CSV.

Développement

Tests : Lancez backend et frontend, simulez plusieurs investissements.
Améliorations : Ajoutez plus d'ETF, dark mode toggle, ou PostgreSQL pour prod.
Déploiement : Frontend sur Vercel, Backend sur Render/Heroku.

Licence
MIT License. Voir LICENSE pour détails.