package cl.duoc.biblioteca.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Permite que el frontend Angular, publicado en otro origen (otro dominio o puerto),
 * consuma la API de libros desde el navegador.
 *
 * <p>Los orígenes permitidos se leen de la propiedad {@code app.cors.origenes}
 * (variable de entorno {@code APP_CORS_ORIGENES}), separados por coma. Por ejemplo:
 * {@code https://biblioteca.ulloa.cc,http://localhost:4200}. Solo se aceptan los
 * métodos del CRUD.</p>
 */
@Configuration
public class CorsConfig implements WebMvcConfigurer {

    private final String[] origenes;

    public CorsConfig(@Value("${app.cors.origenes:http://localhost:4200}") String[] origenes) {
        this.origenes = origenes;
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOrigins(origenes)
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("Content-Type", "Accept")
                .maxAge(3600);
    }
}
