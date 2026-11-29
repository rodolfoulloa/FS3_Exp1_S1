import { API_URL_POR_DEFECTO, resolverApiUrl } from './environment';

describe('resolverApiUrl', () => {
  it('sin configuración usa /api/libros (proxy en el mismo origen)', () => {
    expect(resolverApiUrl(undefined)).toBe(API_URL_POR_DEFECTO);
    expect(resolverApiUrl(null)).toBe('/api/libros');
  });

  it('con apiUrl vacía o solo espacios usa la URL por defecto', () => {
    expect(resolverApiUrl({ apiUrl: '' })).toBe('/api/libros');
    expect(resolverApiUrl({ apiUrl: '   ' })).toBe('/api/libros');
  });

  it('usa la URL pública del microservicio, la misma de Postman', () => {
    expect(resolverApiUrl({ apiUrl: 'https://biblioteca-api.ulloa.cc/libros' }))
      .toBe('https://biblioteca-api.ulloa.cc/libros');
  });

  it('quita la barra final para no generar //libros/1', () => {
    expect(resolverApiUrl({ apiUrl: 'https://biblioteca-api.ulloa.cc/libros/' }))
      .toBe('https://biblioteca-api.ulloa.cc/libros');
  });
});
