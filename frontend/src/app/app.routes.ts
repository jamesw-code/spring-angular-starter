import { Routes } from '@angular/router';
import { AccountPage } from './auth/account-page';
import { AuthPage } from './auth/auth-page';
import { Home } from './home/home';

export const routes: Routes = [
  { path: '', component: Home, title: 'Starter' },
  { path: 'account', component: AccountPage, title: 'Account | Starter' },
  { path: 'login', component: AuthPage, title: 'Sign in | Starter' },
  { path: 'register', component: AuthPage, title: 'Register | Starter', data: { registration: true } },
];
