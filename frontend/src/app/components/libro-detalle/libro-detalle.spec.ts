import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LibroFacade } from '../../facades/libro-facade';
import { FacadeFalso, PRINCIPITO, RAYUELA } from '../../../testing/facade-falso';
import { LibroDetalle } from './libro-detalle';

describe('LibroDetalle (vista de un libro)', () => {
  let fixture: ComponentFixture<LibroDetalle>;
  let facade: FacadeFalso;
  let pagina: HTMLElement;

  beforeEach(async () => {
    facade = new FacadeFalso();
    await TestBed.configureTestingModule({
      imports: [LibroDetalle],
      providers: [provideRouter([]), { provide: LibroFacade, useValue: facade }],
    }).compileComponents();
    fixture = TestBed.createComponent(LibroDetalle);
    pagina = fixture.nativeElement;
    fixture.componentRef.setInput('id', '1');
    await fixture.whenStable();
  });

  it('pide al facade el libro del :id de la URL (GET /libros/1)', () => {
    expect(facade.seleccionar).toHaveBeenCalledWith(1);
  });

  it('muestra los datos del libro seleccionado', async () => {
    facade.seleccionado.next(RAYUELA);
    await fixture.whenStable();

    expect(pagina.querySelector('h3')?.textContent).toContain('Rayuela');
    expect(pagina.textContent).toContain('Julio Cortázar');
    expect(pagina.textContent).toContain('1963');
    expect(pagina.querySelector('a[href="/libros/1/editar"]')).not.toBeNull();
  });

  it('al cambiar el :id consulta el libro nuevo', async () => {
    fixture.componentRef.setInput('id', '2');
    facade.seleccionado.next(PRINCIPITO);
    await fixture.whenStable();

    expect(facade.seleccionar).toHaveBeenCalledWith(2);
    expect(pagina.querySelector('h3')?.textContent).toContain('El Principito');
  });

  it('muestra el indicador mientras carga', async () => {
    facade.cargando.next(true);
    await fixture.whenStable();

    expect(pagina.querySelector('[role="status"]')).not.toBeNull();
  });
});
