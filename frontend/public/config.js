// Configuración en tiempo de ejecución del frontend.
// En Docker, el contenedor reescribe este archivo con la variable API_URL
// (ver docker/40-config-api.sh). Vacío = usar /api/libros a través del proxy.
window.__BIBLIOTECA_CONFIG__ = { apiUrl: '' };
