# Guide des APIs GitLab, SonarQube et Checkmarx

Ce document décrit comment utiliser les APIs pour vérifier si des pipelines SonarQube et Checkmarx ont été exécutés sur les branches d'un projet GitLab, et comment récupérer les résultats détaillés.

---

## 1. APIs GitLab - Vérifier le statut des pipelines

### 1.1 Pipelines API
```bash
# Lister tous les pipelines d'un projet
GET /projects/:id/pipelines

# Détails d'un pipeline spécifique
GET /projects/:id/pipelines/:pipeline_id
```
Permet de lister tous les pipelines d'un projet et voir leur statut (`success`, `failed`, `pending`, etc.).

### 1.2 Jobs API
```bash
# Lister les jobs d'un pipeline
GET /projects/:id/pipelines/:pipeline_id/jobs
```
Liste les jobs individuels d'un pipeline (si SonarQube/Checkmarx sont des jobs dédiés).

### 1.3 Commit Statuses API (le plus pertinent)
```bash
# Récupérer les statuts externes d'un commit
GET /projects/:id/repository/commits/:sha/statuses
```
Retourne les **statuts externes** postés sur un commit, y compris ceux de SonarQube et Checkmarx qui publient généralement leur résultat via cette API.

### 1.4 Branches API
```bash
# Informations sur une branche
GET /projects/:id/repository/branches/:branch
```
Permet de voir si une branche est protégée et les règles associées (ex: pipelines doivent passer).

### Exemple d'appel
```bash
# Récupérer les statuts d'un commit (inclut SonarQube, Checkmarx, etc.)
curl --header "PRIVATE-TOKEN: <token>" \
  "https://gitlab.example.com/api/v4/projects/:id/repository/commits/:sha/statuses"
```

### Exemple de réponse
```json
[
  {
    "name": "sonarqube",
    "status": "success",
    "description": "Quality Gate passed"
  },
  {
    "name": "checkmarx-sast",
    "status": "success",
    "description": "No new vulnerabilities"
  }
]
```

> **Note** : Le nom exact (`sonarqube`, `checkmarx-sast`, etc.) dépend de la configuration de ces outils dans votre CI/CD.

---

## 2. APIs SonarQube - Récupérer les résultats détaillés

### 2.1 Statut du Quality Gate
```bash
GET /api/qualitygates/project_status?projectKey=<project_key>

# Pour une branche spécifique
GET /api/qualitygates/project_status?projectKey=<project_key>&branch=<branch_name>
```

### 2.2 Métriques détaillées
```bash
# Métriques : bugs, vulnérabilités, code smells, couverture, duplication
GET /api/measures/component?component=<project_key>&metricKeys=bugs,vulnerabilities,code_smells,coverage,duplicated_lines_density

# Pour une branche spécifique
GET /api/measures/component?component=<project_key>&branch=<branch_name>&metricKeys=bugs,vulnerabilities,code_smells,coverage
```

### 2.3 Issues et vulnérabilités
```bash
# Liste des issues
GET /api/issues/search?componentKeys=<project_key>&types=VULNERABILITY,BUG&severities=CRITICAL,BLOCKER

# Issues sur une branche spécifique
GET /api/issues/search?componentKeys=<project_key>&branch=<branch_name>

# Filtrer par statut
GET /api/issues/search?componentKeys=<project_key>&statuses=OPEN,CONFIRMED
```

### 2.4 Historique des analyses
```bash
# Liste des analyses d'un projet
GET /api/project_analyses/search?project=<project_key>
```

### Exemple complet
```bash
# Authentification avec token
curl -u <token>: "https://sonarqube.example.com/api/qualitygates/project_status?projectKey=my-project&branch=main"
```

### Exemple de réponse Quality Gate
```json
{
  "projectStatus": {
    "status": "OK",
    "conditions": [
      {
        "status": "OK",
        "metricKey": "new_reliability_rating",
        "comparator": "GT",
        "errorThreshold": "1",
        "actualValue": "1"
      },
      {
        "status": "OK",
        "metricKey": "new_security_rating",
        "comparator": "GT",
        "errorThreshold": "1",
        "actualValue": "1"
      }
    ]
  }
}
```

---

## 3. APIs Checkmarx - Récupérer les résultats détaillés

### 3.1 Checkmarx One (nouvelle version)

#### Authentification
```bash
# Obtenir un token d'accès
POST /auth/realms/<tenant>/protocol/openid-connect/token
Content-Type: application/x-www-form-urlencoded

grant_type=client_credentials&client_id=<client_id>&client_secret=<client_secret>
```

#### Liste des scans
```bash
GET /api/scans?project-id=<project_id>

# Filtrer par branche
GET /api/scans?project-id=<project_id>&branch=<branch_name>
```

#### Résultats d'un scan
```bash
# Résultats détaillés
GET /api/results?scan-id=<scan_id>

# Résumé des vulnérabilités
GET /api/results/summary?scan-id=<scan_id>
```

#### Exemple de réponse (résumé)
```json
{
  "scanId": "abc123",
  "status": "Completed",
  "resultsOverview": {
    "high": 2,
    "medium": 5,
    "low": 12,
    "info": 3
  }
}
```

### 3.2 Checkmarx SAST (version classique)

#### Authentification
```bash
POST /cxrestapi/auth/identity/connect/token
Content-Type: application/x-www-form-urlencoded

username=<user>&password=<password>&grant_type=password&scope=sast_rest_api&client_id=resource_owner_client&client_secret=014DF517-39D1-4453-B7B3-9930C563627C
```

#### Liste des scans
```bash
# Récupérer les scans d'un projet
GET /cxrestapi/sast/scans?projectId=<project_id>

# Dernier scan uniquement
GET /cxrestapi/sast/scans?projectId=<project_id>&last=1
```

#### Statistiques d'un scan
```bash
GET /cxrestapi/sast/scans/{scanId}/resultsStatistics
```

#### Générer et télécharger un rapport
```bash
# 1. Demander la génération du rapport
POST /cxrestapi/reports/sastScan
Content-Type: application/json

{
  "reportType": "PDF",
  "scanId": <scan_id>
}

# 2. Vérifier le statut
GET /cxrestapi/reports/sastScan/{reportId}/status

# 3. Télécharger le rapport
GET /cxrestapi/reports/sastScan/{reportId}
```

---

## 4. Workflow complet : GitLab → SonarQube/Checkmarx

```
┌─────────────────────────────────────────────────────────────┐
│  1. GITLAB - Identifier les analyses effectuées             │
├─────────────────────────────────────────────────────────────┤
│  GET /projects/:id/repository/commits/:sha/statuses         │
│  → Récupère: project_key (SonarQube) ou scan_id (Checkmarx) │
└─────────────────────────────────────────────────────────────┘
                              ↓
        ┌─────────────────────┴─────────────────────┐
        ↓                                           ↓
┌───────────────────────────┐       ┌───────────────────────────┐
│  2. SONARQUBE             │       │  3. CHECKMARX             │
├───────────────────────────┤       ├───────────────────────────┤
│  GET /api/qualitygates/   │       │  GET /api/results/summary │
│  project_status?          │       │  ?scan-id=xxx             │
│  projectKey=xxx           │       │                           │
│                           │       │                           │
│  → Statut Quality Gate    │       │  → Vulnérabilités par     │
│  → Métriques détaillées   │       │    sévérité               │
└───────────────────────────┘       └───────────────────────────┘
```

### Lien entre GitLab et les outils

Le **commit SHA** ou le **nom de branche** sont généralement utilisés comme référence commune :

| Outil | Paramètre de liaison |
|-------|---------------------|
| SonarQube | `branch` ou `pullRequest` dans les requêtes |
| Checkmarx | Le scan est lié au commit via les métadonnées du projet |

---

## 5. Exemples de scripts

### Script Bash - Vérification complète
```bash
#!/bin/bash

GITLAB_URL="https://gitlab.example.com"
GITLAB_TOKEN="<gitlab_token>"
PROJECT_ID="123"
COMMIT_SHA="abc123def"

SONAR_URL="https://sonarqube.example.com"
SONAR_TOKEN="<sonar_token>"
SONAR_PROJECT="my-project"

CX_URL="https://checkmarx.example.com"
CX_TOKEN="<cx_token>"

# 1. Récupérer les statuts GitLab
echo "=== Statuts GitLab ==="
curl -s --header "PRIVATE-TOKEN: $GITLAB_TOKEN" \
  "$GITLAB_URL/api/v4/projects/$PROJECT_ID/repository/commits/$COMMIT_SHA/statuses" | jq .

# 2. Récupérer le statut SonarQube
echo "=== Quality Gate SonarQube ==="
curl -s -u "$SONAR_TOKEN:" \
  "$SONAR_URL/api/qualitygates/project_status?projectKey=$SONAR_PROJECT" | jq .

# 3. Récupérer les résultats Checkmarx (adapter selon la version)
echo "=== Résultats Checkmarx ==="
curl -s --header "Authorization: Bearer $CX_TOKEN" \
  "$CX_URL/api/results/summary?scan-id=<scan_id>" | jq .
```

---

## 6. Ressources et documentation

- **GitLab API** : https://docs.gitlab.com/ee/api/
- **SonarQube Web API** : https://docs.sonarqube.org/latest/extension-guide/web-api/
- **Checkmarx One API** : https://checkmarx.com/resource/documents/en/34965-68611-checkmarx-one-api-guide.html
- **Checkmarx SAST API** : https://checkmarx.com/resource/documents/en/34965-46720-cxsast-rest-api.html
