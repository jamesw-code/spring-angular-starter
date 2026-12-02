import { Routes } from '@angular/router';
import { AccountPage } from './auth/account-page';
import { AuthPage } from './auth/auth-page';
import { WorkspacePage } from './dashboard/workspace-page';
import { Home } from './home/home';
import { NotFound } from './not-found';
import { PublicLayout } from './public-layout';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    component: PublicLayout,
    children: [{ path: '', component: Home, title: 'Starter' }],
  },
  { path: 'account', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: '',
    component: AccountPage,
    children: [
      { path: 'dashboard', component: WorkspacePage, title: 'Dashboard | Starter', data: { view: 'dashboard' } },
      { path: 'notes', component: WorkspacePage, title: 'Notes | Starter', data: { view: 'notes' } },
      { path: 'administration', component: WorkspacePage, title: 'Administration | Starter', data: { view: 'admin' } },
    ],
  },
  {
    path: '',
    component: PublicLayout,
    children: [
      { path: 'login', component: AuthPage, title: 'Sign in | Starter' },
      { path: 'register', component: AuthPage, title: 'Register | Starter', data: { registration: true } },
      { path: '**', component: NotFound, title: 'Page not found | Starter' },
    ],
  },
];
