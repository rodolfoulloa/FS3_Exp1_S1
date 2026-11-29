package cl.duoc.biblioteca.config;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import cl.duoc.biblioteca.controller.LibroController;
import cl.duoc.biblioteca.factory.LibroFactory;
import cl.duoc.biblioteca.service.LibroService;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

/**
 * Pruebas de CORS: el navegador solo deja que el frontend consuma la API si la
 * respuesta autoriza su origen.
 */
@WebMvcTest(LibroController.class)
@Import({LibroFactory.class, CorsConfig.class})
@TestPropertySource(properties = "app.cors.origenes=https://biblioteca.ulloa.cc,http://localhost:4200")
class CorsConfigTest {

    private static final String FRONTEND = "https://biblioteca.ulloa.cc";

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private LibroService servicio;

    @Test
    void preflightDesdeElFrontendPermiteLosMetodosDelCrud() throws Exception {
        mockMvc.perform(options("/libros/1")
                        .header("Origin", FRONTEND)
                        .header("Access-Control-Request-Method", "PUT")
                        .header("Access-Control-Request-Headers", "Content-Type"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", FRONTEND))
                .andExpect(header().string("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS"));
    }

    @Test
    void getDesdeElFrontendIncluyeElOrigenPermitido() throws Exception {
        when(servicio.listar()).thenReturn(List.of());

        mockMvc.perform(get("/libros").header("Origin", FRONTEND))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", FRONTEND));
    }

    @Test
    void origenNoPermitidoEsRechazado() throws Exception {
        mockMvc.perform(options("/libros")
                        .header("Origin", "https://sitio-ajeno.com")
                        .header("Access-Control-Request-Method", "DELETE"))
                .andExpect(status().isForbidden());
    }

    @Test
    void metodoFueraDelCrudEsRechazado() throws Exception {
        mockMvc.perform(options("/libros/1")
                        .header("Origin", FRONTEND)
                        .header("Access-Control-Request-Method", "PATCH"))
                .andExpect(status().isForbidden());
    }
}
