import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Contributions } from '../../features/contributions/contributions';

@Component({
  selector: 'app-profile-content',
  imports: [RouterOutlet, Contributions],
  templateUrl: './profile-content.html',
  styleUrl: './profile-content.scss',
})
export class ProfileContent {}
