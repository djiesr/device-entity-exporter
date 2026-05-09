from __future__ import annotations

from homeassistant.components import frontend
from homeassistant.core import HomeAssistant

PANEL_URL = "device-entity-exporter"
PANEL_NAME = "Device Entity Exporter"


async def async_register_panel(hass: HomeAssistant) -> None:
    """Register a sidebar panel that loads our JS module."""
    frontend.async_register_built_in_panel(
        hass,
        component_name="custom",
        sidebar_title=PANEL_NAME,
        sidebar_icon="mdi:code-json",
        frontend_url_path=PANEL_URL,
        config={
            "_panel_custom": {
                "name": "device-entity-exporter",
                "js_url": "/device_entity_exporter_static/device-entity-exporter.js",
                "embed_iframe": False,
                "trust_external": False,
            }
        },
        require_admin=True,
    )

