#!/bin/sh
# Se ejecuta al arrancar el contenedor de nginx (carpeta /docker-entrypoint.d).
# Escribe config.js con la URL de la API que recibe en la variable API_URL.
#   API_URL vacía  -> el frontend usa /api/libros y nginx lo reenvía al backend.
#   API_URL=https://biblioteca-api.ulloa.cc/libros -> el navegador llama directo
#   al microservicio publicado (la misma URL que en Postman).
set -eu
DESTINO=/usr/share/nginx/html/config.js
URL=$(printf '%s' "${API_URL:-}" | sed 's/["\]//g')
printf "window.__BIBLIOTECA_CONFIG__ = { apiUrl: \"%s\" };\n" "$URL" > "$DESTINO"
echo "[config] API_URL='${URL:-/api/libros (proxy de nginx)}'"
