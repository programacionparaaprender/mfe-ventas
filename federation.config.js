const { withNativeFederation, shareAll } = require('@angular-architects/native-federation/config');

module.exports = withNativeFederation({
  name: 'mfe-ventas',

  exposes: {
    './Component': './src/app/app.ts',
    './TransferenciaApxComponent':'./src/app/views/transferencia-apx/transferencia-apx.component.ts',
    './ListQuotesComponent':'./src/app/views/sales/list-quotes/list-quotes.component.ts',
    './CotizadorVidaComponent':'./src/app/views/cotizador-vida/cotizador-vida.component.ts',
    './EmisionesComponent':'./src/app/views/emisiones/emisiones.component.ts',
    './GeocercaGoogleComponent': './src/app/views/geocerca-google/geocerca-google.component.ts',
    './RemotoComponent': './src/app/views/remoto/remoto.component.ts',
    './ViejaComponent': './src/app/views/vieja/vieja.component.ts',
    './ServicioPrueba': './src/app/shared/services/servicio-prueba.ts',
    './MyComponentComponent': './src/app/views/my-component/my-component.component.ts',
    './ListUserComponent': './src/app/views/users/list-users/list-users.component.ts',
    './UsersComponent': './src/app/views/users/users/users/users.component.ts',
    './Signals': './src/app/views/signals/signals.ts',
    './ParentComponent': './src/app/views/parent/parent.component.ts',
  },

  shared: {
    ...shareAll({ singleton: true, strictVersion: true, requiredVersion: 'auto' }),
  },

  skip: [
    'rxjs/ajax',
    'rxjs/fetch',
    'rxjs/testing',
    'rxjs/webSocket',
    // Add further packages you don't need at runtime
  ],

  // Please read our FAQ about sharing libs:
  // https://shorturl.at/jmzH0

  features: {
    // New feature for more performance and avoiding
    // issues with node libs. Comment this out to
    // get the traditional behavior:
    ignoreUnusedDeps: true
  }
});
