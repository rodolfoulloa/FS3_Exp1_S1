import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of, throwError } from 'rxjs';
import { Libro, LibroDatos } from '../models/libro';
import { LibroApi } from '../services/libro-api';
import { LibroFacade } from './libro-facade';

describe('LibroFacade', () => {
  let facade: LibroFacade;
  let api: {
    listar: jasmine.Spy;
    obtenerPorId: jasmine.Spy;
    crear: jasmine.Spy;
    actualizar: jasmine.Spy;
    eliminar: jasmine.Spy;
  };

  const rayuela: Libro = {
    id: 1,
    titulo: 'Rayuela',
    autor: 'Julio Cortázar',
    anioPublicacion: 1963,
    genero: 'Novela',
  };
  const principito: Libro = {
    id: 2,
    titulo: 'El Principito',
    autor: 'Antoine de Saint-Exupéry',
    anioPublicacion: 1943,
    genero: 'Fábula',
  };

  /** Valor actual de la lista observada por las vistas. */
  const librosActuales = () => firstValueFrom(facade.libros$);
  const errorActual = () => firstValueFrom(facade.error$);

  beforeEach(() => {
    api = {
      listar: jasmine.createSpy('listar').and.callFake(() => of([rayuela, principito])),
      obtenerPorId: jasmine.createSpy('obtenerPorId'),
      crear: jasmine.createSpy('crear'),
      actualizar: jasmine.createSpy('actualizar'),
      eliminar: jasmine.createSpy('eliminar'),
    };
    TestBed.configureTestingModule({
      providers: [{ provide: LibroApi, useValue: api }],
    });
    facade = TestBed.inject(LibroFacade);
  });

  it('cargarLibros() publica la lista recibida del microservicio', async () => {
    facade.cargarLibros();

    expect(api.listar).toHaveBeenCalledTimes(1);
    expect(await librosActuales()).toEqual([rayuela, principito]);
    expect(await firstValueFrom(facade.cargando$)).toBe(false);
  });

  it('notifica a los observadores cada vez que cambia la lista', () => {
    const emisiones: Libro[][] = [];
    facade.libros$.subscribe((l) => emisiones.push(l));

    facade.cargarLibros();

    expect(emisiones).toEqual([[], [rayuela, principito]]);
  });

  it('agregar() suma el libro creado a la lista', async () => {
    facade.cargarLibros();
    const datos: LibroDatos = {
      titulo: 'Ficciones',
      autor: 'Jorge Luis Borges',
      anioPublicacion: 1944,
      genero: 'Cuento',
    };
    const creado: Libro = { id: 3, ...datos };
    api.crear.and.returnValue(of(creado));

    const resultado = await firstValueFrom(facade.agregar(datos));

    expect(api.crear).toHaveBeenCalledWith(datos);
    expect(resultado).toEqual(creado);
    expect(await librosActuales()).toEqual([rayuela, principito, creado]);
  });

  it('actualizar() reemplaza el libro en la lista', async () => {
    facade.cargarLibros();
    const cambios: LibroDatos = { ...rayuela, genero: 'Novela experimental' };
    const actualizado: Libro = { ...rayuela, genero: 'Novela experimental' };
    api.actualizar.and.returnValue(of(actualizado));

    await firstValueFrom(facade.actualizar(1, cambios));

    expect(api.actualizar).toHaveBeenCalledWith(1, cambios);
    expect(await librosActuales()).toEqual([actualizado, principito]);
  });

  it('eliminar() quita el libro de la lista', async () => {
    facade.cargarLibros();
    api.eliminar.and.returnValue(of(undefined));

    facade.eliminar(1).subscribe();

    expect(api.eliminar).toHaveBeenCalledWith(1);
    expect(await librosActuales()).toEqual([principito]);
  });

  it('seleccionar() publica el libro para la vista de detalle', async () => {
    api.obtenerPorId.and.returnValue(of(principito));

    facade.seleccionar(2);

    expect(api.obtenerPorId).toHaveBeenCalledWith(2);
    expect(await firstValueFrom(facade.seleccionado$)).toEqual(principito);
  });

  it('traduce el 404 del backend al mensaje del microservicio', async () => {
    api.obtenerPorId.and.returnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 404,
            error: { status: 404, error: 'No existe un libro con ID 99' },
          }),
      ),
    );

    facade.seleccionar(99);

    expect(await firstValueFrom(facade.seleccionado$)).toBeNull();
    expect(await errorActual()).toBe('No existe un libro con ID 99');
    expect(await firstValueFrom(facade.cargando$)).toBe(false);
  });

  it('no modifica la lista si eliminar() falla con 404', async () => {
    facade.cargarLibros();
    api.eliminar.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 404, error: { error: 'No existe un libro con ID 1' } })),
    );

    facade.eliminar(1).subscribe();

    expect(await librosActuales()).toEqual([rayuela, principito]);
    expect(await errorActual()).toBe('No existe un libro con ID 1');
  });

  it('traduce el 400 con el detalle de las validaciones', async () => {
    api.crear.and.returnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 400,
            error: { error: 'Datos inválidos', detalle: { titulo: 'El título es obligatorio' } },
          }),
      ),
    );

    facade.agregar({ ...rayuela, titulo: '' }).subscribe();

    expect(await errorActual()).toBe('Datos inválidos: El título es obligatorio.');
  });

  it('informa cuando el microservicio no está disponible', async () => {
    api.listar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 0 })));

    facade.cargarLibros();

    expect(await errorActual()).toContain('No se pudo conectar con el microservicio');
  });

  it('limpiarError() borra el mensaje de error', async () => {
    api.listar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 500 })));
    facade.cargarLibros();

    facade.limpiarError();

    expect(await errorActual()).toBeNull();
  });

  it('un error 500 se informa con su código', async () => {
    api.listar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 500 })));

    facade.cargarLibros();

    expect(await errorActual()).toBe('Error del servidor (500). Intenta nuevamente.');
  });

  it('traduce un error que no es HTTP a un mensaje genérico', async () => {
    api.listar.and.returnValue(throwError(() => new Error('fallo inesperado')));

    facade.cargarLibros();

    expect(await errorActual()).toBe('Ocurrió un error inesperado.');
  });

  it('un 400 sin detalle muestra solo "Datos inválidos."', async () => {
    api.crear.and.returnValue(throwError(() => new HttpErrorResponse({ status: 400, error: null })));

    facade.agregar({ titulo: '', autor: '', anioPublicacion: 1, genero: '' }).subscribe();

    expect(await errorActual()).toBe('Datos inválidos.');
  });

  it('un 404 sin cuerpo usa un mensaje por defecto', async () => {
    api.obtenerPorId.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 404, error: null })),
    );

    facade.seleccionar(99);

    expect(await errorActual()).toBe('El libro solicitado no existe.');
    expect(await firstValueFrom(facade.seleccionado$)).toBeNull();
  });

  it('actualizar() también refresca el libro que se está viendo en detalle', async () => {
    api.obtenerPorId.and.returnValue(of(rayuela));
    facade.seleccionar(1);
    const actualizado: Libro = { ...rayuela, genero: 'Novela experimental' };
    api.actualizar.and.returnValue(of(actualizado));

    facade.actualizar(1, actualizado).subscribe();

    expect(await firstValueFrom(facade.seleccionado$)).toEqual(actualizado);
  });

  it('actualizar() de otro libro no cambia el que se está viendo', async () => {
    api.obtenerPorId.and.returnValue(of(rayuela));
    facade.seleccionar(1);
    api.actualizar.and.returnValue(of({ ...principito, genero: 'Cuento' }));

    facade.actualizar(2, principito).subscribe();

    expect(await firstValueFrom(facade.seleccionado$)).toEqual(rayuela);
  });

  it('eliminar() del libro que se está viendo limpia el detalle', async () => {
    api.obtenerPorId.and.returnValue(of(rayuela));
    facade.seleccionar(1);
    api.eliminar.and.returnValue(of(undefined));

    facade.eliminar(1).subscribe();

    expect(await firstValueFrom(facade.seleccionado$)).toBeNull();
  });

  it('eliminar() de otro libro mantiene el detalle', async () => {
    api.obtenerPorId.and.returnValue(of(rayuela));
    facade.seleccionar(1);
    api.eliminar.and.returnValue(of(undefined));

    facade.eliminar(2).subscribe();

    expect(await firstValueFrom(facade.seleccionado$)).toEqual(rayuela);
  });
});
