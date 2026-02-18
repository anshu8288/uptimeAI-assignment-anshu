import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { catchError, map, Observable, shareReplay, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { GitHubUserProfile } from '../core/models/github-user.model';
import { ContributionCalendarDay, ContributionsApiResponse } from '../core/models/github-contribution.model';
import { GitHubRepository } from '../core/models/github-repository.model';
import { GitHubOrganization } from '../core/models/github-organization.model';

@Injectable({
  providedIn: 'root'
})
export class GitHubService {
  private readonly apiBaseUrl = environment.api.githubUsersUrl;
  private readonly contributionsApiBaseUrl = environment.api.githubContributionsUrl;
  private readonly githubToken = environment.api.githubToken;

  private readonly userCache = new Map<string, Observable<GitHubUserProfile>>();
  private readonly repositoriesCache = new Map<string, Observable<GitHubRepository[]>>();
  private readonly organizationsCache = new Map<string, Observable<GitHubOrganization[]>>();
  private readonly contributionsCache = new Map<string, Observable<ContributionCalendarDay[]>>();

  constructor(private readonly http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    let headers = new HttpHeaders({
      Accept: 'application/vnd.github.v3+json'
    });

    if (this.githubToken?.trim()) {
      headers = headers.set('Authorization', `Bearer ${this.githubToken.trim()}`);
    }

    return headers;
  }

  private toApiError(error: HttpErrorResponse): Error {
    const apiMessage = error.error?.message ?? error.message ?? 'Request failed.';
    const isRateLimit =
      error.status === 403 &&
      typeof apiMessage === 'string' &&
      apiMessage.toLowerCase().includes('rate limit');

    if (isRateLimit) {
      return new Error('GitHub API rate limit exceeded. Add a personal access token in environment.api.githubToken.');
    }

    return new Error(typeof apiMessage === 'string' ? apiMessage : 'GitHub API request failed.');
  }

  getUser(username: string): Observable<GitHubUserProfile> {
    const cached = this.userCache.get(username);
    if (cached) {
      return cached;
    }

    const request$ = this.http.get<GitHubUserProfile>(`${this.apiBaseUrl}/${username}`, {
      headers: this.getHeaders()
    }).pipe(
      shareReplay(1),
      catchError((error: HttpErrorResponse) => {
        this.userCache.delete(username);
        return throwError(() => this.toApiError(error));
      })
    );

    this.userCache.set(username, request$);
    return request$;
  }

  getContributions(username: string): Observable<ContributionCalendarDay[]> {
    const cached = this.contributionsCache.get(username);
    if (cached) {
      return cached;
    }

    const request$ = this.http
      .get<ContributionsApiResponse>(`${this.contributionsApiBaseUrl}/${username}`)
      .pipe(
        map((response) => response.contributions),
        shareReplay(1),
        catchError((error: HttpErrorResponse) => {
          this.contributionsCache.delete(username);
          return throwError(() => this.toApiError(error));
        })
      );

    this.contributionsCache.set(username, request$);
    return request$;
  }

  getRepositories(username: string): Observable<GitHubRepository[]> {
    const cached = this.repositoriesCache.get(username);
    if (cached) {
      return cached;
    }

    const request$ = this.http.get<GitHubRepository[]>(`${this.apiBaseUrl}/${username}/repos`, {
      headers: this.getHeaders(),
      params: {
        sort: 'updated',
        per_page: '100'
      }
    }).pipe(
      shareReplay(1),
      catchError((error: HttpErrorResponse) => {
        this.repositoriesCache.delete(username);
        return throwError(() => this.toApiError(error));
      })
    );

    this.repositoriesCache.set(username, request$);
    return request$;
  }

  getOrganizations(username: string): Observable<GitHubOrganization[]> {
    const cached = this.organizationsCache.get(username);
    if (cached) {
      return cached;
    }

    const request$ = this.http.get<GitHubOrganization[]>(`${this.apiBaseUrl}/${username}/orgs`, {
      headers: this.getHeaders()
    }).pipe(
      shareReplay(1),
      catchError((error: HttpErrorResponse) => {
        this.organizationsCache.delete(username);
        return throwError(() => this.toApiError(error));
      })
    );

    this.organizationsCache.set(username, request$);
    return request$;
  }
}