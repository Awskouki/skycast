# SkyCast — Tableau de bord météo 🌤️

> Application météo en temps réel, construite en HTML / CSS / JavaScript vanilla.

---

## 🔗 Démo en ligne

Ouvrez simplement `index.html` dans votre navigateur — aucune installation requise.

---

## 📁 Structure du projet

```
skycast/
├── index.html      → Structure HTML de l'interface
├── style.css       → Styles (variables CSS, responsive, animations)
├── app.js          → Logique JavaScript (modules, API, DOM)
└── README.md       → Documentation technique (ce fichier)
```

---

## ⚙️ Fonctionnalités

| Fonctionnalité | Description |
|---|---|
| 🔍 Recherche de ville | Géocodage via l'API Open-Meteo |
| 🌡️ Météo actuelle | Température, ressenti, humidité, vent, précipitations |
| 📅 Prévisions 7 jours | Icône, température max/min par jour |
| ⭐ Favoris | Ajout/suppression, persistance via `localStorage` |
| 🕐 Historique | 8 dernières recherches avec heure, suppression individuelle |
| °C / °F | Bascule d'unité en temps réel |
| 💾 localStorage | Sauvegarde des favoris, historique et unité préférée |
| 📱 Responsive | Adapté mobile et desktop |
| ♿ Accessibilité | Contraste, navigation clavier, sémantique HTML |

---

## 🏗️ Architecture JavaScript

Le code est organisé en **modules objets** séparés par responsabilité :

### `AppState`
État global de l'application (unité, ville courante, données météo).

### `Storage`
Toutes les opérations `localStorage` :
- `getHistory()` / `addToHistory()` / `deleteFromHistory()`
- `getFavorites()` / `isFavorite()` / `toggleFavorite()`
- `saveUnit()` / `loadUnit()`

### `API`
Appels réseau avec `fetch()` + `async/await` :
- `geocodeCity(name)` → convertit un nom de ville en coordonnées GPS
- `fetchWeather(lat, lon, unit)` → récupère météo actuelle + prévisions 7 jours

**APIs utilisées (gratuites, sans clé) :**
- [Open-Meteo Geocoding](https://geocoding-api.open-meteo.com) — géocodage
- [Open-Meteo Forecast](https://api.open-meteo.com) — données météo

### `Utils`
Fonctions utilitaires pures :
- `weatherCodeToEmoji(code)` — code WMO → emoji
- `weatherCodeToDesc(code)` — code WMO → description texte
- `getDayName(dateStr)` — date ISO → nom du jour
- `unitSymbol()` — retourne `°C` ou `°F`

### `Render`
Manipulation du DOM :
- `weather()` — affiche la carte météo principale
- `forecast()` — affiche les 7 jours de prévisions
- `history()` — met à jour la liste d'historique
- `favorites()` — met à jour la liste des favoris
- `showSpinner()` / `showBanner()` — feedback utilisateur

### Contrôleur
Fonctions globales orchestrant les modules :
- `searchCity(name)` — validation + géocodage + chargement météo
- `searchByCoords(lat, lon, name, country)` — chargement direct par coordonnées
- `loadWeatherForCity(city)` — pipeline complet de chargement
- `toggleFavorite()` / `deleteHistory()` / `removeFavorite()` / `setUnit()`

---

## 🚀 Lancement

1. Cloner le dépôt :
   ```bash
   git clone https://github.com/<votre-username>/skycast.git
   ```
2. Ouvrir `index.html` dans un navigateur moderne (Chrome, Firefox, Edge).
3. Aucune dépendance, aucun serveur requis.

> ⚠️ L'application nécessite une connexion internet pour appeler les APIs météo.

---

## 🛠️ Technologies utilisées

- **HTML5** — structure sémantique
- **CSS3** — variables CSS, Grid, Flexbox, animations, responsive design
- **JavaScript ES6+** — modules objets, `async/await`, `fetch()`, `localStorage`
- **Google Fonts** — DM Serif Display, DM Sans, DM Mono
- **Open-Meteo API** — données météo open source, sans clé API

---

## 📸 Aperçu de l'interface

```
┌─────────────────────────────────────────────────────┐
│  SkyCast  [°C] [°F]        [ Rechercher une ville ] │
├──────────────┬──────────────────────────────────────┤
│  ⭐ Favoris  │  Paris                    ⛅          │
│  Paris       │  France · Europe/Paris               │
│  Londres     │                                      │
│              │  22°C    ☆ Ajouter aux favoris       │
│  🕐 Historique│                                      │
│  Paris 14:32 │  Ressenti  Humidité  Vent  Pluie     │
│  Lyon  13:10 │  20°C      65%       18km/h  0mm     │
│              ├──────────────────────────────────────┤
│              │  Prévisions sur 7 jours              │
│              │  Lun  Mar  Mer  Jeu  Ven  Sam  Dim   │
└──────────────┴──────────────────────────────────────┘
```

---

## 👤 Auteur

Projet réalisé dans le cadre d'un cours JavaScript.
