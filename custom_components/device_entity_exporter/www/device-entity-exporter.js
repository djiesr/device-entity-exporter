/* global customElements, HTMLElement */

const PANEL_TAG = "device-entity-exporter";

function getDeviceIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("device_id") || "";
}

function downloadText(filename, text) {
  const blob = new Blob([text], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

class DeviceEntityExporterPanel extends HTMLElement {
  set hass(hass) {
    this._hass = hass;
    if (!this._rendered) {
      this._rendered = true;
      this._render();
      this._load();
    }
  }

  get hass() {
    return this._hass;
  }

  connectedCallback() {
    if (!this._rendered) {
      this._rendered = true;
      this._render();
    }
  }

  _render() {
    this.innerHTML = `
      <style>
        .wrap { padding: 16px; max-width: 1100px; margin: 0 auto; }
        .row { display:flex; gap: 12px; align-items:center; flex-wrap: wrap; }
        .title { font-size: 20px; font-weight: 600; margin: 0 0 12px; }
        .hint { color: var(--secondary-text-color); margin: 8px 0 12px; }
        .input { width: 520px; max-width: 100%; padding: 8px 10px; border-radius: 8px;
                 border: 1px solid var(--divider-color); background: var(--card-background-color);
                 color: var(--primary-text-color); }
        button { padding: 8px 10px; border-radius: 10px; border: 1px solid var(--divider-color);
                 background: var(--secondary-background-color); color: var(--primary-text-color);
                 cursor: pointer; }
        button.primary { background: var(--primary-color); border-color: var(--primary-color); color: white; }
        button:disabled { opacity: .6; cursor: not-allowed; }
        textarea { width: 100%; height: 62vh; min-height: 320px; resize: vertical; padding: 12px;
                   border-radius: 12px; border: 1px solid var(--divider-color);
                   background: var(--card-background-color); color: var(--primary-text-color);
                   font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
                   font-size: 12px; line-height: 1.5; }
        .status { margin-left: auto; color: var(--secondary-text-color); }
        .err { color: var(--error-color); white-space: pre-wrap; }
        .chip { padding: 4px 8px; border-radius: 999px; border: 1px solid var(--divider-color);
                background: var(--secondary-background-color); font-size: 12px; }
      </style>
      <div class="wrap">
        <div class="title">Export JSON — entités d’un appareil</div>
        <div class="row">
          <input class="input" id="deviceId" placeholder="device_id (ex: 6290...)" />
          <button class="primary" id="loadBtn">Charger</button>
          <button id="copyBtn" disabled>Copier</button>
          <button id="dlBtn" disabled>Télécharger</button>
          <span class="status" id="status"></span>
        </div>
        <div class="hint">
          Astuce : ouvre <span class="chip">/device-entity-exporter?device_id=...</span> depuis une page Appareil.
        </div>
        <div class="err" id="error"></div>
        <textarea id="out" spellcheck="false" placeholder="Le JSON apparaîtra ici…"></textarea>
      </div>
    `;

    this._els = {
      deviceId: this.querySelector("#deviceId"),
      loadBtn: this.querySelector("#loadBtn"),
      copyBtn: this.querySelector("#copyBtn"),
      dlBtn: this.querySelector("#dlBtn"),
      status: this.querySelector("#status"),
      error: this.querySelector("#error"),
      out: this.querySelector("#out"),
    };

    this._els.loadBtn.addEventListener("click", () => this._load());
    this._els.copyBtn.addEventListener("click", () => this._copy());
    this._els.dlBtn.addEventListener("click", () => this._download());
  }

  async _load() {
    try {
      this._setError("");
      const deviceId = (this._els.deviceId.value || getDeviceIdFromUrl()).trim();
      this._els.deviceId.value = deviceId;
      if (!deviceId) {
        this._setError("device_id manquant. Ajoute ?device_id=... dans l’URL ou colle-le dans le champ.");
        return;
      }
      if (!this.hass) {
        this._setError("Home Assistant n’est pas prêt (hass indisponible). Réessaie après chargement.");
        return;
      }

      this._setStatus("Récupération des registres…");

      const [entityRegistry, states] = await Promise.all([
        this.hass.callWS({ type: "config/entity_registry/list" }),
        this.hass.callWS({ type: "get_states" }),
      ]);

      const stateByEntityId = new Map(states.map((s) => [s.entity_id, s]));
      const entitiesForDevice = entityRegistry.filter((e) => e.device_id === deviceId);

      this._setStatus(`Entités: ${entitiesForDevice.length}`);

      const payload = {
        device_id: deviceId,
        exported_at: new Date().toISOString(),
        count: entitiesForDevice.length,
        entities: entitiesForDevice
          .map((reg) => {
            const st = stateByEntityId.get(reg.entity_id);
            return {
              entity_id: reg.entity_id,
              registry: reg,
              state: st ? { state: st.state, attributes: st.attributes, last_changed: st.last_changed } : null,
            };
          })
          .sort((a, b) => a.entity_id.localeCompare(b.entity_id)),
      };

      const json = JSON.stringify(payload, null, 2);
      this._els.out.value = json;
      this._els.copyBtn.disabled = false;
      this._els.dlBtn.disabled = false;
    } catch (err) {
      this._setStatus("");
      this._els.copyBtn.disabled = true;
      this._els.dlBtn.disabled = true;
      this._setError(this._formatErr(err));
    }
  }

  async _copy() {
    const text = this._els.out.value || "";
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      this._setStatus("Copié.");
      setTimeout(() => this._setStatus(""), 1200);
    } catch (err) {
      this._setError("Impossible de copier (clipboard). Sélectionne le texte et fais Ctrl+C.");
    }
  }

  _download() {
    const deviceId = (this._els.deviceId.value || "device").trim() || "device";
    const text = this._els.out.value || "";
    if (!text) return;
    downloadText(`device-${deviceId}-entities.json`, text);
  }

  _setStatus(s) {
    if (this._els?.status) this._els.status.textContent = s;
  }

  _setError(s) {
    if (this._els?.error) this._els.error.textContent = s;
  }

  _formatErr(err) {
    if (!err) return "Erreur inconnue.";
    if (typeof err === "string") return err;
    if (err && err.message) return err.message;
    try {
      return JSON.stringify(err, null, 2);
    } catch (_) {
      return String(err);
    }
  }
}

customElements.define(PANEL_TAG, DeviceEntityExporterPanel);
