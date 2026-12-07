# Changelog

Todos los cambios relevantes del proyecto. El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y las versiones usan [versionado semántico](https://semver.org/lang/es/).

## [3.1.0] - 2026-12-06 · Semana 7: "Aplicando pruebas unitarias a nuestro desarrollo"

### Agregado
- **Integración con SonarQube** (`frontend/sonar-project.properties`): cobertura de Istanbul (lcov) y resultados de las pruebas. El scanner es una dependencia de desarrollo (`@sonar/scan`, `npm run sonar`) y el token se entrega en `SONAR_TOKEN`.
- `frontend/karma-sonar-reporter.js`: reporter de Karma que escribe los resultados en el formato *Generic Test Execution*, para que SonarQube muestre las pruebas unitarias.
- Pruebas de `LibroLista`, `LibroForm`, `LibroDetalle`, las rutas con `appConfig` y las ramas pendientes del facade: **de 23 a 61 pruebas**. Doble de prueba del facade en `src/testing/`.
- Evidencias de Karma, del reporte de cobertura y de SonarQube.

### Cambiado
- **Las pruebas del frontend usan Karma + Jasmine** (builder `@angular/build:karma`) en lugar de Vitest, como pide la pauta. `karma.conf.js` corre en Chrome sin interfaz, en orden aleatorio, y exige al menos 80 % de cobertura.
- Script `npm run test:ci` (pruebas con cobertura, sin modo vigilancia).

### Corregido
- Hallazgos de SonarQube: expresión regular con *backtracking* en `environment.ts` y promesas de `router.navigate()` sin manejar.

### Resultado
- Karma: 61 pruebas aprobadas. Istanbul: 100 % de sentencias, funciones y líneas, y 97,14 % de ramas.
- SonarQube: 99,3 % de cobertura, 61 pruebas, 0 bugs, 0 vulnerabilidades, 0 code smells y Quality Gate aprobado.

## [3.0.1] - 2026-11-29

### Agregado
- README: sección **Cumplimiento de la pauta** de la semana 6, que relaciona cada uno de los 5 criterios con su evidencia.

## [3.0.0] - 2026-11-29 · Semana 6: "Integrando el FrontEnd con el BackEnd de nuestras aplicaciones"

### Agregado
- **Despliegue en la nube:** imágenes `rodolfoulloa/biblioteca-backend` y `rodolfoulloa/biblioteca-frontend` en Docker Hub, ejecutadas con `docker-compose.cloud.yml` en un servidor propio publicado con Cloudflare Tunnel.
  - Aplicación web: https://biblioteca.ulloa.cc
  - Microservicio: https://biblioteca-api.ulloa.cc/libros
- **CORS en el backend** (`CorsConfig`): orígenes permitidos por `APP_CORS_ORIGENES` y solo los métodos del CRUD. 4 pruebas nuevas (26 en total).
- Entorno Postman **Biblioteca · Nube**: la colección pasa completa contra la URL pública (15 solicitudes y 30 aserciones).
- Evidencias del CRUD hecho desde el frontend en la nube y verificado en la tabla `LIBROS` de Oracle.

### Cambiado
- **El frontend consume la URL pública del microservicio**, la misma que se usa en Postman. La URL se define al arrancar el contenedor (`API_URL` → `config.js`), así la misma imagen sirve en local y en la nube. Sin configuración sigue usando `/api/libros` por el proxy. 4 pruebas nuevas (23 en total).
- El pool de conexiones a Oracle se limita a 3 (`DB_POOL_MAX`): la base Always Free admite unas 30 sesiones y la comparten varios proyectos.

### Seguridad
- **Ruptura de compatibilidad (versión mayor):** el backend ya no acepta solicitudes de navegador desde cualquier origen; hay que declarar el frontend en `APP_CORS_ORIGENES`.

## [2.1.1] - 2026-11-15

### Corregido
- Diagramas Mermaid del README que GitHub no podía mostrar: la etiqueta `@EventListener` causaba un error de sintaxis. Ahora las etiquetas con caracteres especiales van entre comillas, y los 5 diagramas se validaron con mermaid-cli.

## [2.1.0] - 2026-11-15 · Mejoras de diseño según comentarios del profesor

### Cambiado
- **Mejoras de diseño según los comentarios del profesor:** el frontend ahora usa Bootstrap 5.3.9 y Bootstrap Icons, personalizados con un tema CSS propio (`frontend/src/styles.css`).
  - Paleta verde profundo `#173B2E`, oro mate `#C6A563` y hueso `#F1EADD`.
  - Tipografías Playfair Display y Source Sans 3.
  - Vistas rediseñadas: catálogo con tabla e íconos de acción, ficha de detalle con portada, formulario con validación de Bootstrap y estados de carga y de libro no encontrado.
  - Diseño responsive para móviles.

## [2.0.0] - 2026-11-15 · Semana 4: "Implementando lineamientos empresariales"

### Agregado
- **Arquetipo Maven propio** `cl.duoc.arquetipos:microservicio-arquetipo:1.0.0` (`arquetipo/microservicio-arquetipo`).
  - Se generó con `archetype:create-from-project` desde un proyecto base y se parametrizó con `entidad`, `recurso` y `tabla`, validados con expresiones regulares.
  - La plantilla trae arquitectura en capas y los patrones Template Method, Observer, Builder, Factory y Singleton.
  - Incluye Maven Wrapper, Dockerfile, `.gitignore` (lo renombra un script post-generación) y 20 pruebas.
  - Tiene una prueba de integración: al instalar, genera un microservicio de ejemplo y ejecuta `mvn verify` sobre él.
- Endpoint `GET /auditoria` con los últimos eventos del CRUD (patrón Observer).
- Colección Postman v2: 15 solicitudes y 30 aserciones. Cubre el CRUD, las validaciones y errores 400/404, y la auditoría.
- Lineamientos de versionado (Git Flow + Conventional Commits) documentados en el README.

### Cambiado
- **El microservicio de libros se volvió a programar a partir del arquetipo** (`backend/`, `biblioteca` 2.0.0).
  - `LibroServiceImpl` se reemplazó por `LibroService`, que extiende `AbstractCrudService` (Template Method).
  - Se agregaron DTOs (`LibroRequest` y `LibroResponse`) y `LibroFactory`. La entidad `Libro` ahora tiene Builder.
  - Los errores se construyen con `ErrorResponse.builder()`.
  - Las pruebas pasaron de 6 a 22.
- La API mantiene el mismo contrato (rutas, JSON y mensajes de error), así que el frontend de la semana 3 funciona sin cambios.

### Corregido
- Un JSON malformado o un ID no numérico ahora responden 400 con un mensaje claro, en vez de un error genérico.

## [1.1.0] - 2026-11-08 · Semana 3: "Aplicando un patrón de diseño a nuestro desarrollo"

### Agregado
- Frontend Angular 22 (`frontend/`) con arquetipo MVC y patrones Singleton, Observer, Facade y Decorator.
- Docker Compose para levantar el frontend (nginx) y el backend en el mismo origen.

### Cambiado
- El microservicio se movió a la carpeta `backend/`.

## [1.0.0] - 2026-10-25 · Semana 1: "Desarrollando nuestro microservicio"

### Agregado
- Microservicio Spring Boot 3 con el CRUD de libros (`/libros`) sobre Oracle Autonomous Database con wallet.
- Script SQL de la tabla `LIBROS` y colección Postman.

[3.1.0]: https://github.com/rodolfoulloa/FS3_Exp1_S1/compare/v3.0.1...v3.1.0
[3.0.1]: https://github.com/rodolfoulloa/FS3_Exp1_S1/compare/v3.0.0...v3.0.1
[3.0.0]: https://github.com/rodolfoulloa/FS3_Exp1_S1/compare/v2.1.1...v3.0.0
[2.1.1]: https://github.com/rodolfoulloa/FS3_Exp1_S1/compare/v2.1.0...v2.1.1
[2.1.0]: https://github.com/rodolfoulloa/FS3_Exp1_S1/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/rodolfoulloa/FS3_Exp1_S1/compare/v1.1.0...v2.0.0
[1.1.0]: https://github.com/rodolfoulloa/FS3_Exp1_S1/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/rodolfoulloa/FS3_Exp1_S1/releases/tag/v1.0.0
