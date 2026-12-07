import { BehaviorSubject, EMPTY, Observable, of } from 'rxjs';
import { Libro } from '../app/models/libro';

/**
 * Doble de prueba del LibroFacade para las pruebas de los componentes.
 * Expone el mismo estado observable (BehaviorSubject) y métodos espía de
 * Jasmine, así cada prueba controla qué "responde el microservicio" sin HTTP.
 */
export class FacadeFalso {
  readonly libros = new BehaviorSubject<Libro[]>([]);
  readonly cargando = new BehaviorSubject<boolean>(false);
  readonly error = new BehaviorSubject<string | null>(null);
  readonly seleccionado = new BehaviorSubject<Libro | null>(null);

  readonly libros$ = this.libros.asObservable();
  readonly cargando$ = this.cargando.asObservable();
  readonly error$ = this.error.asObservable();
  readonly seleccionado$ = this.seleccionado.asObservable();

  readonly cargarLibros = jasmine.createSpy('cargarLibros');
  readonly seleccionar = jasmine.createSpy('seleccionar');
  readonly limpiarError = jasmine.createSpy('limpiarError');
  /** Por defecto no responde (EMPTY); cada prueba define el libro que "devuelve el backend". */
  readonly obtener = jasmine.createSpy('obtener').and.returnValue(EMPTY);
  readonly agregar = jasmine.createSpy('agregar');
  readonly actualizar = jasmine.createSpy('actualizar');
  readonly eliminar = jasmine
    .createSpy('eliminar')
    .and.returnValue(of(undefined) as Observable<void>);
}

export const RAYUELA: Libro = {
  id: 1,
  titulo: 'Rayuela',
  autor: 'Julio Cortázar',
  anioPublicacion: 1963,
  genero: 'Novela',
};

export const PRINCIPITO: Libro = {
  id: 2,
  titulo: 'El Principito',
  autor: 'Antoine de Saint-Exupéry',
  anioPublicacion: 1943,
  genero: 'Fábula',
};
