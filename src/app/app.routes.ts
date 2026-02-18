import { Routes } from '@angular/router';
import { Repositories } from './features/repositories/repositories';
import { Projects } from './features/projects/projects';
import { Packages } from './features/packages/packages';
import { Stars } from './features/stars/stars';

export const routes: Routes = [
	{ path: '', redirectTo: 'repositories', pathMatch: 'full' },
	{ path: 'overview', component: Repositories, data: { showContributions: true } },
	{ path: 'repositories', component: Repositories, data: { showContributions: true } },
	{ path: 'projects', component: Projects, data: { showContributions: false } },
	{ path: 'packages', component: Packages, data: { showContributions: false } },
	{ path: 'stars', component: Stars, data: { showContributions: false } },
	{ path: '**', redirectTo: 'repositories' }
];
