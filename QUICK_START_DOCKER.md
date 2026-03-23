# Quick Start - Docker

## 5 minutes pour lancer le projet

### Étape 1: Configurer l'environnement

```bash
# Copier le fichier d'exemple
cp .env.example .env

# Éditer avec vos credentials Checkmarx
# Dans .env, remplacer:
# CHECKMARX_API_KEY=your_refresh_token_here
```

### Étape 2: Lancer avec Docker

**Sur Windows (PowerShell ou CMD):**

```bash
docker-launcher.bat up
```

**Sur Mac/Linux:**

```bash
chmod +x docker-launcher.sh
./docker-launcher.sh up
```

**Ou directement avec docker-compose:**

```bash
docker-compose up -d
```

### Étape 3: Accéder à l'application

- **Frontend**: http://localhost:4200
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health

## Commandes Utiles

| Commande                      | Description             |
| ----------------------------- | ----------------------- |
| `docker-launcher.bat up`      | Démarrer les services   |
| `docker-launcher.bat down`    | Arrêter les services    |
| `docker-launcher.bat logs`    | Voir les logs en direct |
| `docker-launcher.bat rebuild` | Reconstruire les images |
| `docker-launcher.bat clean`   | Nettoyer complètement   |
| `docker-launcher.bat ps`      | État des services       |

## Architecture Docker

```
┌─────────────────────────────────────┐
│      Docker Compose Network         │
├─────────────────────────────────────┤
│                                     │
│  ┌──────────────────────────────┐  │
│  │  Frontend Container          │  │
│  │  (Node.js + Angular CLI)     │  │
│  │  Port: 4200                  │  │
│  │  Volume: ./frontend/src      │  │
│  └──────────────────────────────┘  │
│              ↓                      │
│  ┌──────────────────────────────┐  │
│  │  Backend Container           │  │
│  │  (Node.js + Express)         │  │
│  │  Port: 3000                  │  │
│  │  Volume: ./backend/src       │  │
│  │                              │  │
│  │  ├─ CheckmarxService         │  │
│  │  │  └─ OAuth2 Token Cache    │  │
│  │  └─ Routes API               │  │
│  └──────────────────────────────┘  │
│              ↓                      │
│      Checkmarx CxOne API            │
│   (https://eu.ast.checkmarx.net)   │
│                                     │
└─────────────────────────────────────┘
```

## Troubleshooting

### Port 3000 ou 4200 déjà utilisé ?

Arrêtez les services existants:

```bash
docker-launcher.bat down
```

### Modifier le code et voir les changements ?

Les changements sont **détectés automatiquement** (hot-reload):

- **Backend**: Modifiez `backend/src/` → rechargement auto
- **Frontend**: Modifiez `frontend/src/` → rechargement auto dans le navigateur

### Accès au shell du container ?

```bash
# Backend
docker exec -it checkmarx-backend sh

# Frontend
docker exec -it checkmarx-frontend sh
```

### Réinitialiser complètement ?

```bash
docker-launcher.bat clean
docker-launcher.bat up
```

## Développement

Les images Docker incluent les dépendances et le code source. Modifiez:

- `backend/src/` pour changer la logique serveur
- `frontend/src/` pour changer l'interface

Aucune reconstruction nécessaire - les changements prennent effet instantanément!

## Production

Pour un build production optimisé:

```bash
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

Cela utilise:

- **Backend**: Node.js optimisé (sans dev dependencies)
- **Frontend**: Build Angular avec Nginx (compression gzip)

## Fichiers Créés

- `docker-compose.yml` - Configuration développement
- `docker-compose.prod.yml` - Overrides production
- `backend/Dockerfile` - Dev image
- `backend/Dockerfile.prod` - Production image
- `frontend/Dockerfile` - Dev image
- `frontend/Dockerfile.prod` - Production image
- `frontend/nginx.conf` - Nginx config pour production
- `docker-launcher.bat` - Script launcher Windows
- `docker-launcher.sh` - Script launcher Mac/Linux
- `.dockerignore` - Optimisation des builds
- `DOCKER_README.md` - Documentation complète
