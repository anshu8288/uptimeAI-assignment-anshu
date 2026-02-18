import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { UserService } from '../../core/services/user.service';
import { GitHubService } from '../../services/github.service';
import { catchError, map, Observable, of, startWith } from 'rxjs';
import { GitHubUserProfile } from '../../core/models/github-user.model';
import { GitHubRepository } from '../../core/models/github-repository.model';

interface HeaderViewModel {
  username: string;
  user: GitHubUserProfile | null;
  repositoriesCount: number;
  loading: boolean;
}

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, AsyncPipe],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  private readonly userService = inject(UserService);
  private readonly githubService = inject(GitHubService);
  protected readonly username = this.userService.getUsername();

  private readonly user$ = this.githubService.getUser(this.username).pipe(
    startWith(null),
    catchError(() => of(null))
  );

  private readonly repositories$ = this.githubService.getRepositories(this.username).pipe(
    startWith([]),
    catchError(() => of([]))
  );

  protected readonly reposCount$ = this.repositories$.pipe(
    map((repos) => repos.length),
    startWith(0)
  );

  protected readonly vm$: Observable<HeaderViewModel> = this.user$.pipe(
    map((user) => ({
      username: this.username,
      user,
      repositoriesCount: 0,
      loading: user === null
    }))
  );
}
