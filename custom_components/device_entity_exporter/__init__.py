"""Device Entity Exporter integration."""

from __future__ import annotations

from pathlib import Path

from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant

DOMAIN = "device_entity_exporter"
DATA_INIT = "init_done"


async def async_setup(hass: HomeAssistant, config: dict) -> bool:
    """Set up via YAML."""
    await _async_setup(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry) -> bool:
    """Set up via UI config entry (not used)."""
    await _async_setup(hass)
    return True


async def _async_setup(hass: HomeAssistant) -> None:
    """Register static frontend assets and sidebar panel once."""
    domain_data = hass.data.setdefault(DOMAIN, {})
    if domain_data.get(DATA_INIT):
        return

    www_dir = Path(__file__).parent / "www"
    await hass.http.async_register_static_paths(
        [
            StaticPathConfig(
                "/device_entity_exporter_static",
                str(www_dir.resolve()),
                cache_headers=False,
            )
        ]
    )

    from .panel import async_register_panel

    await async_register_panel(hass)
    domain_data[DATA_INIT] = True
