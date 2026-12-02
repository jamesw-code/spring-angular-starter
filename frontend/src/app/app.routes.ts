import { Routes } from '@angular/router';
import { AccountPage } from './auth/account-page';
import { AuthPage } from './auth/auth-page';
import { Home } from './home/home';

export const routes: Routes = [
  { path: '', component: Home, title: 'Starter' },
  { path: 'account', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: AccountPage, title: 'Dashboard | Starter', data: { view: 'dashboard' } },
  { path: 'notes', component: AccountPage, title: 'Notes | Starter', data: { view: 'notes' } },
  { path: 'administration', component: AccountPage, title: 'Administration | Starter', data: { view: 'admin' } },
  { path: 'login', component: AuthPage, title: 'Sign in | Starter' },
  { path: 'register', component: AuthPage, title: 'Register | Starter', data: { registration: true } },
];
