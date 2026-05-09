# Device Entity Exporter

[![hacs_badge](https://img.shields.io/badge/HACS-Custom-orange.svg)](https://github.com/hacs/integration)

Home Assistant custom integration that adds a sidebar panel to export **all entities linked to a device** as **JSON** (copy or download).

---

## English

### Features

- Adds a panel at `/device-entity-exporter?device_id=<ID>`
- Shows a text area with JSON containing:
  - `entity_registry` entries for the given `device_id`
  - Current `state` and `attributes` for each entity (when available)
- Buttons: **Load**, **Copy**, **Download (.json)**
- Panel is **admin-only** (`require_admin=True`)

### Requirements

- Home Assistant **2024.7** or newer (uses `async_register_static_paths` for bundled frontend assets)

### Installation

#### HACS (recommended)

1. Open HACS → **Integrations** → **⋮** → **Custom repositories**
2. Add repository: `https://github.com/djiesr/device-entity-exporter`  
   Category: **Integration**
3. Install **Device Entity Exporter** and restart Home Assistant
4. Add to `configuration.yaml`:

```yaml
device_entity_exporter:
```

5. Restart Home Assistant (or reload YAML). The sidebar entry **Device Entity Exporter** appears for administrators.

#### Manual

Copy the folder `custom_components/device_entity_exporter/` into your configuration directory, then follow steps 4–5 above.

### Usage

1. Open a device page, for example:  
   `/config/devices/device/<device_id>`
2. In a new tab, open:  
   `/device-entity-exporter?device_id=<device_id>`

The `device_id` is filled from the query string when present.

### Bookmarklet

Create a browser bookmark with this URL to open the exporter for the device page you are viewing:

```text
javascript:(()=>{const m=location.pathname.match(/\/config\/devices\/device\/([^/]+)/);if(!m){alert('Open a device page (Settings > Devices).');return;}window.open('/device-entity-exporter?device_id='+encodeURIComponent(m[1]),'_blank','noopener');})();
```

### Repository

- Source and issues: [github.com/djiesr/device-entity-exporter](https://github.com/djiesr/device-entity-exporter)


<img width="1090" height="1009" alt="image" src="https://github.com/user-attachments/assets/d29b4646-1251-4f74-b10d-8d8e81be93e2" />


## Français

### Fonctionnalités

- Ajoute une page : `/device-entity-exporter?device_id=<ID>`
- Affiche un **éditeur texte** avec un JSON contenant :
  - les entrées `entity_registry` liées au `device_id`
  - l’état courant (`state`) et les `attributes` de chaque entité (si disponibles)
- Boutons : **Charger**, **Copier**, **Télécharger (.json)**
- Panneau réservé aux **administrateurs**

### Prérequis

- Home Assistant **2024.7** ou plus récent

### Installation

#### HACS (recommandé)

1. HACS → **Intégrations** → **⋮** → **Dépôts personnalisés**
2. Ajouter le dépôt : `https://github.com/djiesr/device-entity-exporter`  
   Catégorie : **Intégration**
3. Installer **Device Entity Exporter** et redémarrer Home Assistant
4. Ajouter dans `configuration.yaml` :

```yaml
device_entity_exporter:
```

5. Redémarrer Home Assistant (ou recharger la config). Le menu latéral affiche **Device Entity Exporter** pour les administrateurs.

#### Manuel

Copier le dossier `custom_components/device_entity_exporter/` dans le répertoire de configuration, puis suivre les étapes 4–5 ci-dessus.

### Utilisation

1. Ouvrir une page appareil, par ex. :  
   `/config/devices/device/<device_id>`
2. Dans un nouvel onglet :  
   `/device-entity-exporter?device_id=<device_id>`

Le `device_id` est pris dans l’URL lorsqu’il est présent.

### Favori (bookmarklet)

Créer un favori avec cette URL :

```text
javascript:(()=>{const m=location.pathname.match(/\/config\/devices\/device\/([^/]+)/);if(!m){alert('Ouvre une page Appareil (Paramètres > Appareils).');return;}window.open('/device-entity-exporter?device_id='+encodeURIComponent(m[1]),'_blank','noopener');})();
```

### Dépôt

- Code et tickets : [github.com/djiesr/device-entity-exporter](https://github.com/djiesr/device-entity-exporter)
