import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly username = 'shreeramk';

  getUsername(): string {
    return this.username;
  }
}
