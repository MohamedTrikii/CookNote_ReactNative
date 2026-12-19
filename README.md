# CookNote

Application mobile de recettes, de liste de courses et de carnet de cuisine, réalisée en binôme pour le module Cross Platform React Native.

L'application est 100 % locale : elle n'a ni serveur ni appel à une API. Le catalogue de recettes est un fichier JSON intégré, et les données de l'utilisateur sont enregistrées sur le téléphone avec MMKV.

> Projet en cours de développement. Ce README est complété au fil des sprints.

## Type de projet : React Native CLI

Nous avons choisi **React Native CLI** plutôt qu'Expo pour trois raisons :

- l'application utilise plusieurs modules natifs : MMKV, VisionCamera, bootsplash et quick-crypto ;
- la CLI donne un contrôle direct sur les projets `android/` et `ios/` ;
- la configuration native (permissions, `MainActivity`, icône, écran de démarrage) fait partie de ce que nous voulons apprendre.

En contrepartie, la configuration initiale est plus longue et les projets natifs sont à maintenir nous-mêmes.

## Navigation : React Navigation

Nous avons choisi **React Navigation** plutôt qu'Expo Router :

- le projet n'utilise pas Expo, et Expo Router est conçu pour son environnement ;
- les navigateurs sont déclarés dans le code, ce qui rend explicite la séparation entre le flux public (connexion, inscription) et le flux privé (onglets) ;
- les paramètres de chaque écran sont typés avec une `ParamList`.

## Technologies

| Besoin | Choix |
| --- | --- |
| Langage | TypeScript strict |
| État global | Zustand |
| Stockage local | MMKV |
| Thème clair / sombre | Context API |
| Navigation | React Navigation (native-stack, bottom-tabs) |
| Caméra et QR code | VisionCamera |
| Galerie | react-native-image-picker |
| Hash du mot de passe | react-native-quick-crypto |
| Écran de démarrage | react-native-bootsplash |

## Prérequis

- Node.js 22.11 ou plus récent
- JDK 17
- Android SDK, pour compiler en local
- Un téléphone ou un émulateur sous Android 7.0 (API 24) ou plus récent

## Installation

```sh
git clone https://github.com/MohamedTrikii/CookNote_ReactNative.git
cd CookNote_ReactNative
npm ci
```

## Lancement

### Avec le SDK Android installé

```sh
npm start          # terminal 1 : Metro
npm run android    # terminal 2 : compile et installe l'application
```

### Sans SDK Android

GitHub Actions compile un APK à chaque push sur `main`, `develop` et les branches `feature/**`.

1. Ouvrir l'onglet **Actions** du dépôt, puis le dernier build réussi.
2. Télécharger l'APK dans la section **Artifacts**.
3. L'installer sur un téléphone Android 64 bits (arm64-v8a).

L'APK `release` fonctionne seul. L'APK `debug` a besoin de Metro (`npm start`) sur un PC connecté au même réseau Wi-Fi.

## Vérifications

```sh
npm run lint
npx tsc --noEmit
npm test
```

Ces trois commandes sont aussi exécutées par GitHub Actions avant chaque compilation.

## Architecture

```text
assets/data/       catalogue de recettes (JSON)
src/
  components/      atoms, molecules, organisms, templates (Atomic Design)
  screens/         écrans
  navigation/      navigateurs et types des routes
  repositories/    accès au catalogue
  store/           stores Zustand et stockage MMKV
  hooks/  theme/  types/  utils/
```

Les écrans n'accèdent jamais directement au JSON ni à MMKV : ils passent par les stores, qui utilisent le repository ou le middleware `persist`.

## Captures d'écran

À venir avec les premiers écrans.

## Répartition des tâches

| Membre | Responsabilités |
| --- | --- |
| [MohamedTrikii](https://github.com/MohamedTrikii) (A) | Initialisation du projet, dépendances, Git et README ; stockage MMKV, authentification, favoris, liste de courses et carnet ; navigation ; écrans Catégorie, Mes recettes, Courses, Carnet et Profil ; icône, bootsplash et scan QR |
| [Ibrahim5501](https://github.com/Ibrahim5501) (B) | Thème, composants et layout ; catalogue JSON, validation et repository ; store des recettes ; écrans Découvrir, Détail et Formulaire ; photo, galerie, stockage des images et permissions |
| Ensemble | Types métier |

## Organisation Git

- `main` : version stable, mise à jour à la fin de chaque sprint
- `develop` : intégration des tâches du sprint
- `feature/...` : une branche par tâche, fusionnée dans `develop` par une pull request relue par l'autre membre
- Messages de commit au format [Conventional Commits](https://www.conventionalcommits.org/)
