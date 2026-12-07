/**
 * Configuración de la aplicación.
 *
 * La URL de la API se define AL ARRANCAR, no al compilar: la misma imagen Docker
 * sirve en local y en la nube.
 *  - public/config.js define `window.__BIBLIOTECA_CONFIG__ = { apiUrl: ... }`.
 *    En Docker, el contenedor reescribe ese archivo con la variable API_URL
 *    (docker/40-config-api.sh).
 *  - En la nube, API_URL es la URL pública del microservicio, la misma que se
 *    usa en Postman (ej: https://biblioteca-api.ulloa.cc/libros). El backend
 *    autoriza el origen del frontend con CORS.
 *  - Si no hay configuración (ng serve o pruebas), se usa la URL relativa
 *    /api/libros: proxy.conf.json (ng serve) o nginx (Docker local) la
 *    redirigen al microservicio en el mismo origen.
 */
export interface ConfiguracionApp {
  apiUrl?: string;
}

/** URL por defecto: mismo origen, a través del proxy. */
export const API_URL_POR_DEFECTO = '/api/libros';

/** Devuelve la URL de la API sin barra final, o la URL por defecto si no hay una válida. */
export function resolverApiUrl(config?: ConfiguracionApp | null): string {
  let url = config?.apiUrl?.trim() ?? '';
  // Se quitan las barras finales sin expresión regular (evita el backtracking
  // que SonarQube marca en /\/+$/).
  while (url.endsWith('/')) {
    url = url.slice(0, -1);
  }
  return url || API_URL_POR_DEFECTO;
}

declare global {
  interface Window {
    __BIBLIOTECA_CONFIG__?: ConfiguracionApp;
  }
}

export const environment = {
  apiUrl: resolverApiUrl(typeof window !== 'undefined' ? window.__BIBLIOTECA_CONFIG__ : undefined),
};
