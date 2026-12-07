import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { EMPTY, of } from 'rxjs';
import { LibroFacade } from '../../facades/libro-facade';
import { FacadeFalso, RAYUELA } from '../../../testing/facade-falso';
import { LibroForm } from './libro-form';

describe('LibroForm (vista para crear y editar)', () => {
  let fixture: ComponentFixture<LibroForm>;
  let facade: FacadeFalso;
  let router: Router;
  let pagina: HTMLElement;

  beforeEach(async () => {
    facade = new FacadeFalso();
    facade.obtener.and.returnValue(of(RAYUELA));
    await TestBed.configureTestingModule({
      imports: [LibroForm],
      providers: [provideRouter([]), { provide: LibroFacade, useValue: facade }],
    }).compileComponents();
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
    fixture = TestBed.createComponent(LibroForm);
    pagina = fixture.nativeElement;
  });

  /** Escribe un valor en un campo del formulario. */
  function escribir(id: string, valor: string): void {
    const input = pagina.querySelector<HTMLInputElement>(`#${id}`)!;
    input.value = valor;
    input.dispatchEvent(new Event('input'));
  }

  /** Completa el formulario con un libro válido (con espacios de sobra). */
  function completar(): void {
    escribir('titulo', '  Cien años de soledad ');
    escribir('autor', ' Gabriel García Márquez ');
    escribir('anio', '1967');
    escribir('genero', ' Realismo mágico ');
  }

  async function enviar(): Promise<void> {
    pagina.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  }

  describe('modo crear (/libros/nuevo)', () => {
    beforeEach(async () => {
      await fixture.whenStable();
    });

    it('muestra el título y el botón para agregar', () => {
      expect(pagina.querySelector('h2')?.textContent).toContain('Nuevo libro');
      expect(pagina.querySelector('button[type="submit"]')?.textContent).toContain('Agregar libro');
      expect(facade.obtener).not.toHaveBeenCalled();
    });

    it('con el formulario vacío marca los campos obligatorios y no llama al backend', async () => {
      await enviar();

      expect(facade.agregar).not.toHaveBeenCalled();
      expect(pagina.querySelectorAll('.is-invalid').length).toBe(4);
    });

    it('rechaza un año fuera del rango 0 a 2100', async () => {
      completar();
      escribir('anio', '2101');
      await enviar();

      expect(facade.agregar).not.toHaveBeenCalled();
      expect(pagina.querySelector('#anio')!.classList).toContain('is-invalid');
    });

    it('un campo editado y vacío se marca como inválido sin enviar', async () => {
      escribir('titulo', 'x');
      escribir('titulo', '');
      await fixture.whenStable();

      expect(pagina.querySelector('#titulo')!.classList).toContain('is-invalid');
    });

    it('con datos válidos crea el libro (POST) sin espacios de sobra y va a su detalle', async () => {
      facade.agregar.and.returnValue(of({ id: 61, titulo: 'Cien años de soledad' }));
      completar();
      await enviar();

      expect(facade.agregar).toHaveBeenCalledWith({
        titulo: 'Cien años de soledad',
        autor: 'Gabriel García Márquez',
        anioPublicacion: 1967,
        genero: 'Realismo mágico',
      });
      expect(router.navigate).toHaveBeenCalledWith(['/libros', 61]);
    });

    it('si el backend falla, no navega (el facade muestra el error)', async () => {
      facade.agregar.and.returnValue(EMPTY);
      completar();
      await enviar();

      expect(facade.agregar).toHaveBeenCalled();
      expect(router.navigate).not.toHaveBeenCalled();
    });
  });

  describe('modo editar (/libros/:id/editar)', () => {
    beforeEach(async () => {
      fixture.componentRef.setInput('id', '1');
      await fixture.whenStable();
    });

    it('carga el libro (GET /libros/1) y rellena el formulario', () => {
      expect(facade.obtener).toHaveBeenCalledWith(1);
      expect(pagina.querySelector<HTMLInputElement>('#titulo')!.value).toBe('Rayuela');
      expect(pagina.querySelector<HTMLInputElement>('#autor')!.value).toBe('Julio Cortázar');
      expect(pagina.querySelector('h2')?.textContent).toContain('Editar libro');
      expect(pagina.querySelector('button[type="submit"]')?.textContent).toContain('Guardar cambios');
    });

    it('guardar actualiza el libro (PUT /libros/1) y vuelve a su detalle', async () => {
      facade.actualizar.and.returnValue(of({ ...RAYUELA, genero: 'Novela experimental' }));
      escribir('genero', 'Novela experimental');
      await enviar();

      expect(facade.actualizar).toHaveBeenCalledWith(1, {
        titulo: 'Rayuela',
        autor: 'Julio Cortázar',
        anioPublicacion: 1963,
        genero: 'Novela experimental',
      });
      expect(facade.agregar).not.toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(['/libros', 1]);
    });
  });
});
