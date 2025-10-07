import { computed, effect, Injectable, signal } from '@angular/core';
import bcrypt from 'bcryptjs';

interface DemoUser {
  username: string;
  hash: string;
  role: "user" | "admin";
}

function hashPassword(plain: string): string {
  return bcrypt.hashSync(plain, 10);
}

const DEMO_USER: DemoUser[] = [
  {username: "user", hash: hashPassword("1234"), role: "user"},
  {username: "admin", hash: hashPassword("1234"), role: "admin"},
];



@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private _currentUser = signal<DemoUser | null>(null);
  private _isLoading = signal(false);
  private _errorMessage = signal<string | null>(null);

  currentUser = this._currentUser;
  isLoading = this._isLoading;
  errorMessage = this._errorMessage;

  isAuthenticated = computed(() => this._currentUser() !== null);
  isAdmin = computed(() => this._currentUser()?.role === "admin");

  demoAccounts = DEMO_USER.map((u) => ({username: u.username, role: u.role,}));

constructor() {
  const raw = localStorage.getItem("demo-current-user");
  if (raw){
    try {
      const parsed = JSON.parse(raw) as {
        username: string;
        role: "user" | "admin";
      };
      const match = DEMO_USER.find(
        (u) => u.username === parsed.username && u.role === parsed.role);
        if (match) this._currentUser.set(match);
    } catch {

    }
  }

  effect(() => {
    const cu = this._currentUser();
    if (cu) {
      localStorage.setItem(
        "demo-current-user",
        JSON.stringify({ username: cu.username, role: cu.role })
      );
    } else {
      localStorage.removeItem("demo-current-user");
    }
  });

  console.log(
    "[AuthService] Initialized. Restored User:",
    this._currentUser()?.username ?? null
  );
}

login(username: string, password: string): void {
  if (this._isLoading()) return;
  this._errorMessage.set(null);
  this._isLoading.set(true);

  console.log("[AuthService] login failed for:", username);

  setTimeout(() => {
    const foundUser = DEMO_USER.find((d)=> d.username === username);
    if (foundUser && bcrypt.compareSync(password, foundUser.hash)) {

      this._currentUser.set(foundUser);
      console.log("[AuthService] login success:", foundUser.username);
    } else {
      this._errorMessage.set("Invalid username or password");
        this._currentUser.set(null);
        console.warn("[AuthService] login failed for:", username);
    }
    this._isLoading.set(false);
  }, 650);
}

logout(): void {
  this._currentUser.set(null);
  console.log("[AuthService] logout() user cleared");
  }
}
