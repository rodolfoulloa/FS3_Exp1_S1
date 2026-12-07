import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { LibroFacade } from '../../facades/libro-facade';
import { FacadeFalso, PRINCIPITO, RAYUELA } from '../../../testing/facade-falso';
import { LibroLista } from './libro-lista';

describe('LibroLista (vista del catálogo)', () => {
  let fixture: ComponentFixture<LibroLista>;
  let facade: FacadeFalso;
  let router: Router;
  let pagina: HTMLElement;

  beforeEach(async () => {
    facade = new FacadeFalso();
    facade.libros.next([RAYUELA, PRINCIPITO]);
    await TestBed.configureTestingModule({
      imports: [LibroLista],
      providers: [provideRouter([]), { provide: LibroFacade, useValue: facade }],
    }).compileComponents();
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
    fixture = TestBed.createComponent(LibroLista);
    pagina = fixture.nativeElement;
    await fixture.whenStable();
  });

  /** Escribe en el buscador y envía el formulario. */
  async function buscarId(valor: string): Promise<void> {
    const input = pagina.querySelector<HTMLInputElement>('#buscar-id')!;
    input.value = valor;
    input.dispatchEvent(new Event('input'));
    pagina.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  }

  it('al iniciar pide la lista de libros al facade (GET /libros)', () => {
    expect(facade.cargarLibros).toHaveBeenCalledTimes(1);
  });

  it('muestra una fila por libro y el total en la base de datos', () => {
    const filas = pagina.querySelectorAll('tbody tr');
    expect(filas.length).toBe(2);
    expect(filas[0].textContent).toContain('Rayuela');
    expect(filas[1].textContent).toContain('El Principito');
    expect(pagina.querySelector('.subtitulo')?.textContent).toContain('2 libros registrados');
  });

  it('usa el singular cuando hay un solo libro', async () => {
    facade.libros.next([RAYUELA]);
    await fixture.whenStable();

    expect(pagina.querySelector('.subtitulo')?.textContent).toContain('1 libro registrado');
  });

  it('se actualiza sola cuando el facade publica una lista nueva (Observer)', async () => {
    facade.libros.next([PRINCIPITO]);
    await fixture.whenStable();

    expect(pagina.querySelectorAll('tbody tr').length).toBe(1);
  });

  it('muestra el indicador mientras carga', async () => {
    facade.cargando.next(true);
    await fixture.whenStable();

    expect(pagina.textContent).toContain('Cargando libros');
  });

  it('sin libros no muestra la tabla', async () => {
    facade.libros.next([]);
    await fixture.whenStable();

    expect(pagina.querySelector('table')).toBeNull();
  });

  it('buscar con un ID válido lleva al detalle de ese libro', async () => {
    await buscarId('2');

    expect(router.navigate).toHaveBeenCalledWith(['/libros', 2]);
  });

  it('buscar sin ID marca el campo como inválido y no navega', async () => {
    await buscarId('');

    expect(router.navigate).not.toHaveBeenCalled();
    expect(pagina.querySelector('#buscar-id')!.classList).toContain('is-invalid');
  });

  it('buscar con un ID menor que 1 no navega', async () => {
    await buscarId('0');

    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('eliminar pide confirmación y, si se acepta, llama a DELETE por medio del facade', () => {
    const confirmar = spyOn(window, 'confirm').and.returnValue(true);

    pagina.querySelector<HTMLButtonElement>('button[aria-label="Eliminar Rayuela"]')!.click();

    expect(confirmar).toHaveBeenCalledWith('¿Eliminar el libro "Rayuela"?');
    expect(facade.eliminar).toHaveBeenCalledWith(1);
  });

  it('si no se confirma, no elimina', () => {
    spyOn(window, 'confirm').and.returnValue(false);

    pagina.querySelector<HTMLButtonElement>('button[aria-label="Eliminar Rayuela"]')!.click();

    expect(facade.eliminar).not.toHaveBeenCalled();
  });

  it('no intenta eliminar un libro sin ID', () => {
    const confirmar = spyOn(window, 'confirm');

    fixture.componentInstance.eliminar({ ...RAYUELA, id: undefined });

    expect(confirmar).not.toHaveBeenCalled();
    expect(facade.eliminar).not.toHaveBeenCalled();
  });
});
