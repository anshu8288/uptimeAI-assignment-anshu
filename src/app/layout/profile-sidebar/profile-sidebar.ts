import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { catchError, combineLatest, map, Observable, of, startWith } from 'rxjs';
import { GitHubService } from '../../services/github.service';
import { GitHubUserProfile } from '../../core/models/github-user.model';
import { GitHubOrganization } from '../../core/models/github-organization.model';
import { GitHubRepository } from '../../core/models/github-repository.model';
import { UserService } from '../../core/services/user.service';

interface Achievement {
  emoji: string;
  name: string;
}

interface SidebarViewModel {
  loading: boolean;
  error: string | null;
  user: GitHubUserProfile | null;
  organizations: GitHubOrganization[];
  organizationsLoading: boolean;
  achievements: Achievement[];
}

@Component({
  selector: 'app-profile-sidebar',
  imports: [AsyncPipe],
  templateUrl: './profile-sidebar.html',
  styleUrl: './profile-sidebar.scss',
})
export class ProfileSidebar {
  private readonly userService = inject(UserService);
  private readonly githubService = inject(GitHubService);
  private readonly username = this.userService.getUsername();

  private errorMessage: string | null = null;

  private readonly user$ = this.githubService.getUser(this.username).pipe(
    startWith(null),
    catchError((error) => {
      this.errorMessage = error instanceof Error ? error.message : 'Unable to load GitHub profile.';
      return of(null);
    })
  );

  private readonly organizations$ = this.githubService.getOrganizations(this.username).pipe(
    startWith([]),
    catchError((error) => {
      console.error('Profile sidebar - Error fetching organizations:', error);
      return of([]);
    })
  );

  private readonly repositories$ = this.githubService.getRepositories(this.username).pipe(
    startWith([]),
    catchError((error) => {
      console.error('Profile sidebar - Error fetching repositories:', error);
      return of([]);
    })
  );

  protected readonly vm$: Observable<SidebarViewModel> = combineLatest([
    this.user$,
    this.organizations$,
    this.repositories$
  ]).pipe(
    map(([user, organizations, repositories]) => {
      if (user === null) {
        return {
          loading: false,
          error: this.errorMessage ?? 'Unable to load GitHub profile. Please try again.',
          user: null,
          organizations: [],
          organizationsLoading: false,
          achievements: []
        };
      }
      return {
        loading: false,
        error: null,
        user,
        organizations: organizations || [],
        organizationsLoading: false,
        achievements: this.calculateAchievements(user, repositories || [])
      };
    }),
    startWith({
      loading: true,
      error: null,
      user: null,
      organizations: [],
      organizationsLoading: true,
      achievements: []
    })
  );

  private calculateAchievements(user: GitHubUserProfile, repositories: GitHubRepository[]): Achievement[] {
    const achievements: Achievement[] = [];

    // Star achievement - if user has repositories with stars
    const totalStars = repositories.reduce((sum, repo) => sum + repo.stargazers_count, 0);
    if (totalStars > 0) {
      achievements.push({ emoji: '⭐', name: 'Starred' });
    }

    // Fork achievement - if user has repositories with forks
    const totalForks = repositories.reduce((sum, repo) => sum + repo.forks_count, 0);
    if (totalForks > 0) {
      achievements.push({ emoji: '🦈', name: 'Forked' });
    }

    // Repository achievement - if user has public repositories
    if (user.public_repos > 0) {
      achievements.push({ emoji: '🏆', name: 'Repositories' });
    }

    // Follower achievement - if user has followers
    if (user.followers > 0) {
      achievements.push({ emoji: '👥', name: 'Followers' });
    }

    return achievements;
  }

}
