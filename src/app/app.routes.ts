
import { Routes } from '@angular/router';
import { RemotoComponent } from './views/remoto/remoto.component';
import { ViejaComponent } from './views/vieja/vieja.component';
import { MyComponentComponent } from './views/my-component/my-component.component';
import { ListProductsComponent } from './views/products/list-products/list-products.component';
import { ListUserComponent } from './views/users/list-users/list-users.component';
import { UsersComponent } from './views/users/users/users/users.component';
import { Signals } from './views/signals/signals';
import { ParentComponent } from './views/parent/parent.component';
import { GeocercaGoogleComponent } from './views/geocerca-google/geocerca-google.component';
import { CotizadorVidaComponent } from './views/cotizador-vida/cotizador-vida.component';
import { ListQuotesComponent } from './views/sales/list-quotes/list-quotes.component';
export const routes: Routes = [
  {path: 'transferencia-apx', loadComponent: () => import('./views/transferencia-apx/transferencia-apx.component').then(m => m.TransferenciaApxComponent)},
    { path: '',  redirectTo: '/masteraspnet', pathMatch: 'full' },
 /*    {
        path: 'quotes',
        component: ListQuotesComponent,
      }, */
    {
        path: 'tronweb-vida',
        component: CotizadorVidaComponent,
      },
  {path: 'masteraspnet' , component: RemotoComponent},
  {path: 'remoto' , component: RemotoComponent},
  {path: 'vieja' , component: ViejaComponent},
  { path: 'component' , component: MyComponentComponent},
  { path: 'list-products' , component: ListProductsComponent},
  { path: 'list-users' , component: ListUserComponent},
  { path: 'users' , component: UsersComponent},
  { path: 'signals' , component: Signals},
  { path: 'parents' , component: ParentComponent},
  {path: 'google' , component: GeocercaGoogleComponent},
  {path:'emisiones', loadComponent: () => import('./views/emisiones/emisiones.component').then(m => m.EmisionesComponent) }
];
