# Monika

Monika est un bot Discord de lecture de musique. Cette version est une réécriture complète de l'ancien bot : le code a été réorganisé, les sources de musique ont été changées et la plupart des commandes ont été repensées pour donner des réponses plus claires.

## Ce que sait faire le bot

- Lire de la musique depuis YouTube, à partir d'un lien ou d'une simple recherche textuelle.
- Proposer des suggestions de titres pendant la saisie de la commande `/play`.
- Lire des pistes, des playlists et des albums depuis Deezer, y compris les liens courts `link.deezer.com`.
- Lire des pistes et des playlists depuis Spotify. Les titres Spotify sont convertis en liens YouTube, car la lecture passe toujours par le lecteur commun.
- Retrouver automatiquement la bonne vidéo YouTube pour un titre Spotify grâce à un système de score qui écarte les remix, versions lentes, reprises, karaokés et autres variantes.
- Mettre en cache les correspondances titre YouTube pour éviter de refaire la même recherche à chaque lecture.
- Afficher le titre, la pochette et les informations de la piste ou de la playlist dans des messages intégrés.
- Contrôler la lecture avec les commandes slash et avec les boutons placés sous le message de lecture : passer au titre suivant, mettre en pause ou reprendre, activer ou désactiver le mode aléatoire, et arrêter le lecteur.
- Suivre l'état de lecture de chaque serveur : inactif, en lecture ou en pause. Cet état sert à empêcher les actions sans lecture en cours et à arrêter l'ajout des titres d'une playlist Spotify si quelqu'un stoppe le bot pendant le chargement.
- Vérifier que l'utilisateur est dans un canal vocal et que ce canal est celui où le bot se trouve déjà avant d'accepter une action.
- Répondre par des messages éphémères pour les erreurs et les confirmations de contrôle, afin de ne pas polluer le canal.
- Afficher des messages d'erreur explicites quand une recherche échoue, qu'un lien n'est pas pris en charge ou qu'une vidéo est introuvable.

## Commandes disponibles

- `/play` : ajoute un titre ou une playlist à la file d'attente. Le paramètre accepte un lien YouTube, Spotify ou Deezer, ou un texte libre avec autocomplétion.
- `/pause` : met la lecture en pause.
- `/resume` : reprend la lecture après une pause.
- `/skip` : passe au titre suivant.
- `/shuffle` : active ou désactive la lecture aléatoire de la file.
- `/stop` : arrête le lecteur et vide la file d'attente.
- `/ping` : affiche la latence du bot, principalement pour le débogage.

Les boutons du message de lecture reprennent les mêmes actions que `/skip`, `/pause`, `/resume`, `/shuffle` et `/stop`.

## Organisation du code

- `index.js` : point d'entrée. Il charge les commandes et les événements depuis leurs dossiers, enregistre les extracteurs YouTube et Deezer, puis connecte le bot à Discord.
- `deploy.js` : enregistre les commandes slash auprès de Discord.
- `commands/` : une commande par fichier, séparée entre les commandes de musique et les commandes utilitaires.
- `events/` : gestion des événements Discord et des clics sur les boutons.
- `utils/helpers/url.js` : reconnaissance des liens YouTube, Spotify et Deezer et récupération des métadonnées.
- `utils/services/` : accès aux services Spotify et YouTube, avec le pont vers les vidéos YouTube.
- `utils/python_wrapper.js` : lance le script Python qui interroge Spotify et récupère les données des pistes et playlists.
- `utils/cache/cache.js` : cache des correspondances entre titres et vidéos YouTube.
- `utils/cache/session.js` : état de lecture par serveur.
- `utils/embed.js` : modèle commun des messages intégrés.
- `eslint.config.js` : règles de style et de qualité du code JavaScript.

## Installation

1. Installer Node.js 22 ou une version récente, ainsi que FFmpeg pour la lecture audio.
2. Installer les dépendances JavaScript avec `npm ci`.
3. Créer un environnement Python virtuel dans `.venv` et y installer `spotifyscraper`. Le bot appelle directement `.venv/bin/python`.
4. Créer un fichier `config.json` à la racine du projet. Il est volontairement ignoré par Git et ne doit jamais être publié.
5. Lancer `node deploy.js` une fois pour enregistrer les commandes slash, puis `node index.js` pour démarrer le bot.

Le fichier `config.json` doit contenir les champs suivants :

- `token` : le token du bot Discord.
- `clientId` : l'identifiant de l'application Discord.
- `deezerDecryptionKey` : la clé de déchiffrement utilisée par l'extracteur Deezer.
- `deezerARL` : le cookie ARL du compte Deezer utilisé pour lire le catalogue.

Cette version ne fournit pas de Dockerfile ni de serveur de santé HTTP : le lancement se fait directement avec les commandes ci-dessus.

## Limites connues

- La lecture Spotify depend des résultats de recherche YouTube. Une piste rare peut ne pas être trouvée, et le bot propose alors d'utiliser directement un lien YouTube.
- L'ajout d'une playlist Spotify se fait titre par titre pour respecter les limites des API. Cela peut prendre un peu de temps, et le bot affiche un message pendant ce chargement.
- Le bot ne rejoint que le canal vocal de la personne qui lance la commande, et refuse les commandes de contrôle venant d'un autre canal.
