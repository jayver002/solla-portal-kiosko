/* ============================================
   config.js - Read and parse credential.dax
   ============================================ */

const AppConfig = (function () {
    let _config = {};
    let _loaded = false;

    async function load() {
        if (_loaded) return _config;

        try {
            const response = await fetch('./credential.dax');
            if (!response.ok) {
                throw new Error('No se pudo cargar credential.dax (HTTP ' + response.status + ')');
            }

            const text = await response.text();
            const lines = text.split('\n');

            for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed || trimmed.startsWith('#')) continue;

                const eqIndex = trimmed.indexOf('=');
                if (eqIndex === -1) continue;

                const key = trimmed.substring(0, eqIndex).trim();
                const value = trimmed.substring(eqIndex + 1).trim();
                _config[key] = value;
            }

            _loaded = true;
            return _config;
        } catch (err) {
            console.error('Error cargando configuración:', err);
            throw err;
        }
    }

    function get(key) {
        return _config[key] || null;
    }

    function isLoaded() {
        return _loaded;
    }

    function isMockMode() {
        var backendUrl = get('BACKEND_URL');
        return !backendUrl || backendUrl.indexOf('your-') !== -1 || backendUrl.indexOf('placeholder') !== -1;
    }

    return { load, get, isLoaded, isMockMode };
})();
