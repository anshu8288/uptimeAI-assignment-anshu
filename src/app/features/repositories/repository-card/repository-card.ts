import { Component, Input } from '@angular/core';

export interface RepositoryCardData {
  name: string;
  source: string;
  description: string;
  language: string;
  languageColor: string;
  stars: number;
  forks: number;
}

@Component({
  selector: 'app-repository-card',
  imports: [],
  templateUrl: './repository-card.html',
  styleUrl: './repository-card.scss',
})
export class RepositoryCard {
  @Input({ required: true }) repository!: RepositoryCardData;
}
