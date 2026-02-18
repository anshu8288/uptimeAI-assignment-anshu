import { Component } from '@angular/core';
import { Header } from './layout/header/header';
import { ProfileSidebar } from './layout/profile-sidebar/profile-sidebar';
import { ProfileContent } from './layout/profile-content/profile-content';

@Component({
  selector: 'app-root',
  imports: [Header, ProfileSidebar, ProfileContent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {}
