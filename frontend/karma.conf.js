// Configuración de Karma (semana 7): ejecuta las pruebas unitarias con Jasmine en
// Chrome sin interfaz y genera la cobertura con Istanbul (karma-coverage).
// El reporte coverage/frontend/lcov.info es el que lee SonarQube
// (ver sonar-project.properties).
module.exports = function (config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine'],
    plugins: [
      require('karma-jasmine'),
      require('karma-chrome-launcher'),
      require('karma-coverage'),
    ],
    client: {
      jasmine: {
        random: true, // orden aleatorio: las pruebas no dependen unas de otras
      },
      clearContext: false,
    },
    coverageReporter: {
      dir: require('path').join(__dirname, './coverage/frontend'),
      subdir: '.',
      reporters: [
        { type: 'html' }, // coverage/frontend/index.html
        { type: 'lcovonly' }, // coverage/frontend/lcov.info -> SonarQube
        { type: 'text-summary' }, // resumen en la terminal
      ],
      // La entrega exige al menos 80 %: bajo ese umbral, las pruebas fallan
      check: {
        global: { statements: 80, branches: 80, functions: 80, lines: 80 },
      },
    },
    reporters: ['progress', 'coverage'],
    browsers: ['ChromeHeadlessSinSandbox'],
    customLaunchers: {
      ChromeHeadlessSinSandbox: {
        base: 'ChromeHeadless',
        flags: ['--no-sandbox'],
      },
    },
    restartOnFileChange: true,
  });
};
