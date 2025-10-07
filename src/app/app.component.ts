import { Component, computed, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './auth.service';
import { AdminPanelComponent } from "./admin-panel/admin-panel.component";

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, AdminPanelComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'student-auth-demo';

  usernameInput = signal("");
  passwordInput = signal("");

  private auth = inject(AuthService);

  currentUser = this.auth.currentUser;
  isAuthenticated = this.auth.isAuthenticated;
  isAdmin = this.auth.isAdmin;
  isLoading = this.auth.isLoading;
  errorMessage = this.auth.errorMessage;
  demoAccounts = this.auth.demoAccounts;

  canSubmit = computed(() => this.usernameInput().trim() !== "" && this.passwordInput().trim() !== "");

  submit(): void {
    if (!this.canSubmit() || this.isLoading()) return;
    this.auth.login(this.usernameInput().trim(), this.passwordInput().trim());
  }

  logout(): void {
    this.auth.logout();
  }
}
