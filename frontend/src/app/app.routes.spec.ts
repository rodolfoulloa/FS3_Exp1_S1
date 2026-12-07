import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Title } from '@angular/platform-browser';
import { appConfig } from './app.config';
import { LibroDetalle } from './components/libro-detalle/libro-detalle';
import { LibroForm } from './components/libro-form/libro-form';
import { LibroLista } from './components/libro-lista/libro-lista';
import { LibroFacade } from './facades/libro-facade';
import { FacadeFalso } from '../testing/facade-falso';

/**
 * Rutas de la aplicación, probadas con la configuración real (appConfig):
 * cada URL debe mostrar la vista correcta del arquetipo MVC.
 */
describe('Rutas de la aplicación (app.routes + app.config)', () => {
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, { provide: LibroFacade, useValue: new FacadeFalso() }],
    });
    harness = await RouterTestingHarness.create();
  });

  const urlActual = () => TestBed.inject(Router).url;
  const tituloActual = () => TestBed.inject(Title).getTitle();

  it('la raíz redirige al catálogo', async () => {
    await harness.navigateByUrl('/');

    expect(urlActual()).toBe('/libros');
    expect(harness.routeDebugElement?.componentInstance).toEqual(jasmine.any(LibroLista));
  });

  it('/libros muestra el catálogo', async () => {
    const vista = await harness.navigateByUrl('/libros', LibroLista);

    expect(vista).toBeTruthy();
    expect(tituloActual()).toBe('Libros | Biblioteca');
  });

  it('/libros/nuevo muestra el formulario vacío', async () => {
    await harness.navigateByUrl('/libros/nuevo', LibroForm);

    expect(tituloActual()).toBe('Nuevo libro | Biblioteca');
  });

  it('/libros/:id muestra el detalle y recibe el :id como input', async () => {
    const vista = await harness.navigateByUrl('/libros/7', LibroDetalle);

    expect(vista.id()).toBe('7');
  });

  it('/libros/:id/editar muestra el formulario en modo edición', async () => {
    const vista = await harness.navigateByUrl('/libros/7/editar', LibroForm);

    expect(vista.id()).toBe('7');
  });

  it('una ruta desconocida vuelve al catálogo', async () => {
    await harness.navigateByUrl('/no-existe');

    expect(urlActual()).toBe('/libros');
  });
});
