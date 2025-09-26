import { Routes } from '@angular/router';

export const routes: Routes = [
    { path: 'machines', loadComponent: () => import('./components/machine-list/machine-list.component').then(c => c.MachineListComponent) },
    { path: 'machines/add', loadComponent: () => import('./components/machine-form/machine-form.component').then(c => c.MachineFormComponent) },
    { path: 'machines/:id/edit', loadComponent: () => import('./components/machine-form/machine-form.component').then(c => c.MachineFormComponent) },
    { path: '', redirectTo: '/machines', pathMatch: 'full' },
];
