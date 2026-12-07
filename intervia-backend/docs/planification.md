# 🧭 Intervia — Planification Jira

> Une organisation claire du travail, du cahier des charges à la livraison du MVP.

**Projet :** Intervia · **Clé Jira :** `IN` · **Durée prévue au cahier des charges :** 35 heures

[**Ouvrir le tableau Jira →**](https://mehdikarbitou-1769453505855.atlassian.net/jira/software/projects/IN/boards/267) · [Consulter le backlog](https://mehdikarbitou-1769453505855.atlassian.net/jira/software/projects/IN/boards/267/backlog)

---

## Objectif

Jira centralise les besoins, le découpage technique et le suivi de réalisation d’Intervia : une application de gestion d’interventions de maintenance géolocalisées, avec deux parcours, **Client** et **Technicien**.

Le backlog reprend les **13 user stories du cahier des charges** et leurs critères d’acceptation. Une story complémentaire, **US14**, formalise les objectifs de préparation et de livraison.

## Organisation du backlog

| Type de ticket | Rôle |
| --- | --- |
| **Epic** | Regrouper un ensemble cohérent de fonctionnalités ou de livrables. |
| **Story** | Décrire un besoin utilisateur et son résultat attendu. |
| **Task** | Suivre un travail technique ou transversal. |
| **Subtask** | Décomposer une story ou une tâche en actions concrètes et vérifiables. |

Les stories fonctionnelles sont rattachées à leurs epics et décomposées en sous-tâches. Les travaux transversaux disposent également de tâches techniques sous l’epic de livraison.

```mermaid
flowchart LR
    A["Cahier des charges"] --> B["Epic"]
    B --> C["Story"]
    B --> D["Task technique"]
    C --> E["Sous-tâches"]
    D --> F["Sous-tâches"]
    E --> G["Vérification des critères"]
    F --> G
```

## Les epics du projet

| Epic | Périmètre | Stories |
| --- | --- | --- |
| [IN-1 — Authentification et accès](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-1) | Connexion, déconnexion et accès selon le rôle. | US01 |
| [IN-2 — Secteurs et sites clients](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-2) | Consultation des secteurs, création et modification des sites. | US02–US04 |
| [IN-3 — Signalement et suivi client](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-3) | Déclaration des pannes, filtres et consultation des interventions. | US05–US06 |
| [IN-4 — Géolocalisation et interventions terrain](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-4) | Position, disponibilité, recherche de proximité et cycle des missions. | US07–US10 |
| [IN-5 — Journal et statistiques](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-5) | Observations, historique et indicateurs par secteur. | US11–US13 |
| [IN-6 — Socle technique et livraison](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-6) | Architecture, configuration, documentation et préparation de la livraison. | US14 et tâches transversales |

<details>
<summary><strong>Voir les user stories et leurs tickets</strong></summary>

Les intitulés ci-dessous résument les besoins ; les formulations complètes et les critères d’acceptation restent consultables dans Jira.

| Référence | Besoin | Ticket |
| --- | --- | --- |
| US01 | Se connecter et se déconnecter. | [IN-7](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-7) |
| US02 | Consulter les secteurs actifs et ses sites. | [IN-8](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-8) |
| US03 | Créer un site localisé. | [IN-9](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-9) |
| US04 | Modifier les informations de son site. | [IN-10](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-10) |
| US05 | Signaler une panne. | [IN-11](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-11) |
| US06 | Retrouver ses signalements. | [IN-12](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-12) |
| US07 | Enregistrer la dernière position du technicien. | [IN-13](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-13) |
| US08 | Rechercher les demandes proches. | [IN-14](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-14) |
| US09 | Prendre en charge une demande. | [IN-15](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-15) |
| US10 | Consulter et traiter ses missions. | [IN-16](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-16) |
| US11 | Ajouter une observation. | [IN-17](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-17) |
| US12 | Consulter l’historique d’une intervention. | [IN-18](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-18) |
| US13 | Consulter ses indicateurs par secteur. | [IN-19](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-19) |
| US14 | Disposer d’un MVP documenté, modélisé et prêt à être présenté. | [IN-65](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-65) |

</details>

## Préparation de l’environnement

La tâche [**IN-59 — Architecture et environnement de développement MERN**](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-59) suit cet ordre :

| Étape | Sous-tâche | Résultat attendu |
| --- | --- | --- |
| **01 · Backend** | [IN-73 — Structurer l’architecture backend en couches](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-73) | Dossiers et fichiers répartis entre routes, validations, contrôleurs, services, repositories et modèles. |
| **02 · Frontend** | [IN-74 — Structurer l’architecture frontend React](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-74) | Emplacements des pages, composants, layouts, services API et état de session. |
| **03 · Configuration** | [IN-75 — Installer les dépendances et configurer l’environnement local](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-75) | Packages, scripts, variables d’environnement et instructions de lancement. |
| **04 · Docker** | [IN-76 — Conteneuriser l’environnement de développement MERN](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-76) | Services frontend, backend et MongoDB orchestrés avec Docker Compose. |

Les étapes d’architecture préparent les fichiers et leurs responsabilités. Les fonctionnalités sont ensuite implémentées dans les user stories correspondantes.

## Conventions de suivi

- **Labels :** `intervia` et `mvp` pour le projet ; labels de domaine ou de travail comme `backend`, `frontend`, `testing`, `documentation` et `docker` selon le ticket.
- **Traçabilité :** référencer la clé Jira dans les branches, commits et pull requests concernés.
- **Validation :** vérifier les critères propres au ticket avant sa clôture. Une structure de dossiers se valide par son organisation ; une fonctionnalité se valide par son comportement.
- **Avancement :** consulter le tableau Jira pour les statuts, affectations et sprints actuels.

Exemple de commit :

```text
feat: IN-73 structurer l’architecture backend en couches
```

## Livrables transversaux

| Travail | Ticket |
| --- | --- |
| Maquettes Figma et diagrammes UML | [IN-60](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-60) |
| Jeu de données d’initialisation | [IN-61](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-61) |
| Documentation du projet | [IN-62](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-62) |
| Liaison Jira–GitHub, conventions de commits et automatisation | [IN-63](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-63) |
| Recette et préparation de la soutenance | [IN-64](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-64) |

---

**Références :** cahier des charges GeoAssist / Intervia et backlog Jira du projet `IN`. Cette page décrit l’organisation du travail ; **Jira reste la référence pour son avancement**.
