# Exporter et installer KOANDA Ultimate Puzzle sur Android (.apk)

Cet environnement cloud exécute uniquement Node.js (sans JDK Java ni SDK Android) : il ne peut donc pas compiler directement un fichier `.apk` ici. Voici les **3 façons** d’installer le jeu sur votre téléphone Android :

---

## Option 1 — Installation immédiate sur Android sans PC (PWA hors ligne)

KOANDA Ultimate Puzzle est déjà une **PWA complète hors ligne** :
1. Ouvrez l’URL de l’application dans **Chrome** sur votre téléphone Android.
2. Appuyez sur le bouton **« Installer l’application »** affiché sur l’écran d’accueil (ou sur le menu `⋮` de Chrome → **Installer l’application** / **Ajouter à l’écran d’accueil**).
3. L’icône **KOANDA** apparaît sur votre téléphone et le jeu fonctionne **100 % hors ligne** sans barre de navigateur, exactement comme une application installée.

---

## Option 2 — Générer le fichier `.apk` automatiquement via GitHub Actions (sans installer Android Studio)

Ce projet contient déjà le workflow prêt à l’emploi `.github/workflows/build-android-apk.yml` :
1. Exportez / poussez le projet vers un dépôt **GitHub**.
2. Sur GitHub, ouvrez l’onglet **Actions** → **Build Android APK** → **Run workflow**.
3. À la fin du workflow (~2 min), téléchargez l’artefact **`KOANDA-Ultimate-Puzzle-debug`** contenant `app-debug.apk`.
4. Transférez `app-debug.apk` sur votre téléphone Android et ouvrez-le pour l’installer (autorisez l’installation depuis sources inconnues si demandé).

---

## Option 3 — Compiler l’APK localement sur votre ordinateur (Capacitor + Gradle)

### Prérequis
- Node.js 20+
- Java JDK 17+
- Android Studio & Android SDK (API 34+)

### Commandes

```bash
# 1. Installer les dépendances et compiler l'application web
npm install
npm run build

# 2. Ajouter Capacitor et la plateforme Android
npm install @capacitor/core @capacitor/android
npm install -D @capacitor/cli
npx cap add android
npx cap sync android

# 3. Compiler l'APK Debug installable sur smartphone
cd android
./gradlew assembleDebug
```

Le fichier APK généré se trouve dans :
`android/app/build/outputs/apk/debug/app-debug.apk`

Pour une version signée prête pour le Google Play Store :
```bash
cd android
./gradlew assembleRelease
```
Ou ouvrez le projet dans Android Studio avec `npx cap open android`.
