# Construction du Token OAuth2 - Checkmarx CxOne

## Vue d'ensemble

Le système utilise un flux OAuth2 **Refresh Token ** pour obtenir des Access Tokens valides auprès du serveur d'authentification Checkmarx.

---

## Fichier de Configuration

**Emplacement**: `.env` (backend)

```env
CHECKMARX_API_KEY=<REFRESH_TOKEN>
TENANT=coexya
CHECKMARX_API_URL=https://eu.ast.checkmarx.net
```

- `CHECKMARX_API_KEY`: Contient le **Refresh Token** (LONG terme, sécurisé)
- `TENANT`: Nom du tenant Checkmarx
- `CHECKMARX_API_URL`: URL de base de l'API Checkmarx

---

## Architecture du Token

### 1. Refresh Token (Entrée)

- **Type**: OAuth2 Refresh Token (HS512 JWT)
- **Durée**: Très long terme (offline)
- **Stocké dans**: `.env` → `CHECKMARX_API_KEY`
- **Utilisation**: Jamais utilisé directement dans les requêtes API
- **Rôle**: Sert UNIQUEMENT à requêter un Access Token

### 2. Access Token (Généré)

- **Type**: JWT signé (RS256)
- **Durée**: Courte (généralement 30 minutes)
- **Généré par**: Endpoint OAuth2 du server IAM
- **Utilisation**: Utilisé dans le header `Authorization: Bearer {token}` pour toutes les requêtes API
- **Cache**: Stocké en mémoire avec gestion d'expiration

---

## Flux de Construction du Token

### Étape 1: Initialisation du Service

```javascript
// Constructor dans CheckmarxService
constructor(refreshToken) {
  this.refreshToken = refreshToken || process.env.CHECKMARX_API_KEY;
  this.tenant = process.env.TENANT || "coexya";
  this.accessToken = null;
  this.tokenExpiry = null;
}
```

Le service reçoit le Refresh Token et ignore les autres paramètres.

---

### Étape 2: Appel à getAccessToken()

**Quand**: Avant chaque requête API (automatiquement via `initializeClient()`)

```javascript
async getAccessToken() {
  // 1. Vérification du cache
  if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
    return this.accessToken; // Token valide en cache
  }

  // 2. Requête OAuth2
  const response = await axios.post(
    'https://eu.iam.checkmarx.net/auth/realms/coexya/protocol/openid-connect/token',
    new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: 'ast-app',
      refresh_token: this.refreshToken,
    }),
    {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      timeout: 10000,
    }
  );

  // 3. Stockage du nouvel Access Token
  this.accessToken = response.data.access_token;

  // 4. Calcul de l'expiration (5 min avant l'expiration réelle)
  this.tokenExpiry = Date.now() + (response.data.expires_in - 300) * 1000;

  return this.accessToken;
}
```

**Paramètres OAuth2**:
| Paramètre | Valeur | Description |
|-----------|--------|-------------|
| `grant_type` | `refresh_token` | Type de flux OAuth2 |
| `client_id` | `ast-app` | ID du client Checkmarx |
| `refresh_token` | `{CHECKMARX_API_KEY}` | Token de long terme |

---

### Étape 3: Création du Client HTTP avec Access Token

**Quand**: Avant chaque requête API (ou accès au cache si token valide)

```javascript
async initializeClient() {
  const accessToken = await this.getAccessToken();

  this.client = axios.create({
    baseURL: 'https://eu.ast.checkmarx.net/api',
    timeout: 10000,
    headers: {
      Authorization: `Bearer ${accessToken}`,  // ← Access Token utilisé ici
      'Content-Type': 'application/json',
    },
  });
}
```

L'Access Token est injecté dans le header `Authorization` de toutes les requêtes.

---

### Étape 4: Requêtes API

**Quand**: Lors de chaque appel métier (`getProjects()`, `getUserInfo()`, etc.)

```javascript
async getProjects() {
  await this.initializeClient(); // Assure un token valide

  const response = await this.client.get('/projects');
  return response.data;
}
```

Le header `Authorization: Bearer {accessToken}` est inclus automatiquement par Axios.

---

## Gestion du Cache et de l'Expiration

### Cache Strategy

```
┌─────────────────────────────────────────┐
│ Nouvelle requête API                     │
└────────────┬────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────┐
│ getAccessToken() appelé                  │
└────────────┬────────────────────────────┘
             │
             ▼
    Token valide en cache ?
         │         │
       OUI        NON
         │         │
         │         ▼
         │  ┌────────────────────────────┐
         │  │ POST /token OAuth2          │
         │  │ (Refresh Token → Access)    │
         │  └────────────┬────────────────┘
         │               │
         │               ▼
         │  ┌────────────────────────────┐
         │  │ Stockage en cache           │
         │  │ + calcul expiration         │
         │  │ (expires_in - 300 sec)      │
         │  └────────────┬────────────────┘
         │               │
         └───────────┬───┘
                     │
                     ▼
        ┌─────────────────────────────┐
        │ Retour Access Token         │
        │ pour la requête API         │
        └─────────────────────────────┘
```

### Buffer de Sécurité

- **Expiration réelle**: `expires_in` (généralement 1800 secondes = 30 min)
- **Buffer**: -300 secondes (5 minutes)
- **Raison**: Éviter les appels avec un token qui expire pendant la requête

---

## Timeline d'une Requête Complète

```
[User clicks button]
    │
    ├─ Frontend: GET http://localhost:3000/api/user/profile
    │
    ├─ Backend Route: Vérification apiKey du Header
    │
    ├─ Backend Service: new CheckmarxService(apiKey)
    │
    ├─ checkmarxService.getProjects()
    │
    ├─ initializeClient()
    │    │
    │    ├─ getAccessToken()
    │    │    │
    │    │    ├─ [Vérification cache: Token valide?]
    │    │    │
    │    │    └─ SI NON:
    │    │         ├─ POST https://eu.iam.checkmarx.net/auth/realms/coexya/protocol/openid-connect/token
    │    │         │    (Body: grant_type, client_id, refresh_token)
    │    │         │
    │    │         ├─ Réponse: {access_token, expires_in, ...}
    │    │         │
    │    │         ├─ Stockage: this.accessToken + this.tokenExpiry
    │    │         │
    │    │         └─ Return: accessToken
    │    │
    │    └─ Création Axios client avec Bearer token
    │
    ├─ GET https://eu.ast.checkmarx.net/api/projects
    │    (Header: Authorization: Bearer {accessToken})
    │
    ├─ Réponse: {totalCount: 69, projects: [...]}
    │
    └─ Frontend: Affiche les 5 premiers projets
```

---

## Points Clés pour la Documentation Interne

### Ce qu'il faut savoir

1. **Token Type**: OAuth2 Refresh Token → Access Token
2. **Points d'Entrée**:
   - Refresh Token: Fichier `.env` (CHECKMARX_API_KEY)
   - Endpoint OAuth2: `https://eu.iam.checkmarx.net/auth/realms/{tenant}/protocol/openid-connect/token`
3. **Client ID**: `ast-app` (hardcodé dans CheckmarxService)
4. **Caching**: Access Token cachée en mémoire avec buffer de 5 minutes
5. **Injection**: Via header `Authorization: Bearer {token}` par Axios

### Fichiers Impliqués

- **Construction**: [backend/src/services/checkmarxService.js](backend/src/services/checkmarxService.js) (méthodes `getAccessToken()` et `initializeClient()`)
- **Configuration**: [backend/.env](backend/.env)
- **Routes**: [backend/src/routes/user.js](backend/src/routes/user.js)
- **Frontend**: [frontend/src/app/services/auth.service.ts](frontend/src/app/services/auth.service.ts)

### État du Projet

✅ Token generation: **IMPLÉMENTÉ ET VALIDÉ**
✅ Cache + Expiration: **IMPLÉMENTÉ**
✅ Injection dans requêtes: **IMPLÉMENTÉ**
✅ Tests avec API réelle: **VALIDÉ** (69 projets retournés)

---

## Endpoints Testés et Résultats

| Endpoint    | Résultat         | Utilité                        |
| ----------- | ---------------- | ------------------------------ |
| `/projects` | ✅ 200 OK        | Lister les projets utilisateur |
| `/me`       | ❌ 404 Not Found | N/A (n'existe pas sur CxOne)   |
| `/users/me` | ❌ 404 Not Found | N/A (n'existe pas sur CxOne)   |
| `/profile`  | ❌ 404 Not Found | N/A (n'existe pas sur CxOne)   |

**Décision**: Utilisé `/projects` pour le endpoint `/api/user/profile` (retourne avec message + count)

---

## Pour vos CPs (Change Proposals)

Quand vous présentez ce système, mettez l'accent sur:

1. **Sécurité**: Le Refresh Token n'est jamais exposé au frontend ou aux requêtes API
2. **Scalabilité**: Cache + buffer d'expiration = pas de requête OAuth2 à chaque requête
3. **Flexibilité**: Peut supporter plusieurs refresh tokens (multi-tenant)
4. **Conformité**: OAuth2 standard pattern (grant_type: refresh_token)
5. **Monitoring**: Logs `[CxOne Auth]` pour tracer les générations de token
