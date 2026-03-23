# Docker Setup Guide - Checkmarx Project

## Prérequis

- Docker (version 20.10+)
- Docker Compose (version 1.29+)
- `.env` file avec vos identifiants Checkmarx

## Configuration

### 1. Copier et configurer le fichier .env

```bash
cp .env.example .env
```

Éditez `.env` et remplacez les valeurs:

```env
CHECKMARX_API_KEY=your_refresh_token_here  # Votre Refresh Token Checkmarx
TENANT=coexya                               # Votre tenant (généralement coexya)
CHECKMARX_API_URL=https://eu.ast.checkmarx.net  # URL de l'API (EU ou US)
```

## Lancement du Projet

### Mode Développement (Recommandé)

Démarre les deux services (backend + frontend) avec hot-reload:

```bash
docker-compose up -d
```

**Accès:**

- Frontend: http://localhost:4200
- Backend API: http://localhost:3000
- Health check: http://localhost:3000/health

### Logs

Pour voir les logs du backend:

```bash
docker-compose logs -f backend
```

Pour voir les logs du frontend:

```bash
docker-compose logs -f frontend
```

Pour tous les logs:

```bash
docker-compose logs -f
```

### Arrêt

```bash
docker-compose down
```

Pour arrêter ET supprimer les volumes:

```bash
docker-compose down -v
```

## Modifying Code

Les volumes sont configurés pour le hot-reload:

- **Backend**: Changez les fichiers dans `backend/src/` → redémarrage automatique
- **Frontend**: Changez les fichiers dans `frontend/src/` → rechargement automatique du navigateur

## Reconstruire les Images

Si vous avez changé les dépendances (package.json):

```bash
docker-compose down
docker-compose up -d --build
```

## Mode Production

Pour un déploiement en production:

```bash
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

## Troubleshooting

### Backend refuse de démarrer

Vérifiez que le port 3000 n'est pas occupé:

```bash
docker ps
lsof -i :3000
```

### Frontend ne compile pas

Vérifiez les logs Angular:

```bash
docker-compose logs frontend
```

### Connexion impossible entre frontend et backend

Vérifiez:

1. Que les deux containers sont sur le même réseau: `docker network ls`
2. Que le backend a démarré complètement (health check): `docker-compose ps`
3. Que le frontend pointe vers `http://localhost:3000` (pas 127.0.0.1)

### Token expiration

Assurez-vous que votre `.env` contient un Refresh Token valide. Les Access Tokens sont générés automatiquement.

## Structure des Volumes

```
checkmarx/
├── backend/
│   ├── src/           → Hot-reload
│   ├── node_modules/  → Cache persistant
│   └── Dockerfile
├── frontend/
│   ├── src/           → Hot-reload (via Angular CLI)
│   ├── node_modules/  → Cache persistant
│   └── Dockerfile
└── docker-compose.yml
```

## Commandes Utiles

Réinitialiser complètement:

```bash
docker-compose down -v
docker system prune -a
docker-compose up -d --build
```

Nettoyer les logs Docker:

```bash
docker container prune
docker image prune -a
```

Entrer dans un container (debug):

```bash
docker exec -it checkmarx-backend sh
docker exec -it checkmarx-frontend sh
```

## Notes

- Les `.env` ne sont **jamais** commitées. Tous les développeurs doivent avoir leur propre `.env`
- Le `.env` est chargé automatiquement par le backend et passé en variables d'environnement
- Les tokens d'accès restent en cache en mémoire du backend pendant 25 minutes
- Les ports par défaut: Backend 3000, Frontend 4200
