import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { catchError, map, Observable, of, startWith } from 'rxjs';
import { RepositoryCard, RepositoryCardData } from './repository-card/repository-card';
import { GitHubService } from '../../services/github.service';
import { GitHubRepository } from '../../core/models/github-repository.model';
import { UserService } from '../../core/services/user.service';

interface RepositoriesViewModel {
  loading: boolean;
  error: string | null;
  repositories: RepositoryCardData[];
}

@Component({
  selector: 'app-repositories',
  imports: [RepositoryCard, AsyncPipe],
  templateUrl: './repositories.html',
  styleUrl: './repositories.scss',
})
export class Repositories {
  private readonly userService = inject(UserService);
  private readonly githubService = inject(GitHubService);
  private readonly username = this.userService.getUsername();

  protected readonly vm$: Observable<RepositoriesViewModel> = this.githubService.getRepositories(this.username).pipe(
    map((repositories) => {
      const topRepositories = [...repositories]
        .sort((left, right) => right.stargazers_count - left.stargazers_count)
        .slice(0, 6)
        .map((repository) => this.toRepositoryCardData(repository));

      return {
        loading: false,
        error: null,
        repositories: topRepositories
      };
    }),
    startWith({
      loading: true,
      error: null,
      repositories: []
    }),
    catchError((error) => {
      const message = error instanceof Error
        ? error.message
        : 'Unable to load repositories. Please check your internet connection and try again.';
      return of({
        loading: false,
        error: message,
        repositories: []
      });
    })
  );

  private toRepositoryCardData(repository: GitHubRepository): RepositoryCardData {
    const language = repository.language ?? 'Unknown';

    return {
      name: repository.name,
      source: repository.full_name,
      description: repository.description ?? 'No description provided.',
      language,
      languageColor: this.getLanguageColor(language),
      stars: repository.stargazers_count,
      forks: repository.forks_count
    };
  }

  private getLanguageColor(language: string): string {
    const languageColorMap: Record<string, string> = {
      TypeScript: '#3178c6',
      JavaScript: '#f1e05a',
      Python: '#3572A5',
      Dart: '#00b4ab',
      Shell: '#89e051',
      'Jupyter Notebook': '#da5b0b'
    };

    return languageColorMap[language] ?? '#8b949e';
  }

}
