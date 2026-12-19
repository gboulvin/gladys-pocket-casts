# Pocket Casts

Compte Pocket Casts : nombre d'épisodes de podcasts non lus.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Pocket Casts** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration** et saisissez l'**e-mail** et le **mot de passe** de votre compte Pocket Casts (le mot de passe est stocké comme secret et jamais journalisé), et si besoin l'intervalle de rafraîchissement (10 minutes par défaut). Le bouton **Tester le compte** les vérifie. L'intégration n'a besoin que d'Internet (cloud) : elle interroge les serveurs Pocket Casts.

## Utilisation

Découvrez l'appareil **Pocket Casts** : il expose le nombre d'**épisodes non lus** (nouveautés pas encore écoutées) et d'**épisodes en cours**.

## Scènes et tableaux de bord

- **Déclencheur** _Nouveaux épisodes_ : se déclenche quand le nombre d'épisodes non lus augmente. Variables : `unplayed`, `new_count`, `latest_title`, `latest_podcast`.
- **Action** _Actualiser Pocket Casts_ : lit le compte immédiatement, renvoie `unplayed` et `in_progress`.
- **Widget** _Podcasts_ : les deux compteurs et un bouton d'actualisation.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-pocket-casts/issues). Pocket Casts n'a pas d'API publique officielle : l'intégration utilise l'API du lecteur web, comme Home Assistant.
