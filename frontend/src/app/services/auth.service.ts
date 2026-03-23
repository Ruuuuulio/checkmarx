import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { BehaviorSubject, Observable } from "rxjs";
import { Router } from "@angular/router";

@Injectable({
  providedIn: "root",
})
export class AuthService {
  private apiKey$ = new BehaviorSubject<string | null>(null);
  private userInfo$ = new BehaviorSubject<any>(null);
  private apiUrl = "http://localhost:3000/api";

  constructor(
    private http: HttpClient,
    private router: Router,
  ) {
    this.loadApiKey();
    this.loadUserInfo();
  }

  private loadApiKey() {
    const apiKey = localStorage.getItem("checkmarx_api_key");
    if (apiKey) {
      this.apiKey$.next(apiKey);
    }
  }

  private loadUserInfo() {
    const userInfo = localStorage.getItem("checkmarx_user_info");
    if (userInfo) {
      this.userInfo$.next(JSON.parse(userInfo));
    }
  }

  login(apiKey: string): Observable<any> {
    // Store API key
    localStorage.setItem("checkmarx_api_key", apiKey);
    this.apiKey$.next(apiKey);

    // Fetch user info
    return this.getUserInfo();
  }

  getUserInfo(): Observable<any> {
    const headers = new HttpHeaders().set("x-api-key", this.getApiKey() || "");
    return new Observable((observer) => {
      this.http.get<any>(`${this.apiUrl}/user`, { headers }).subscribe({
        next: (userInfo) => {
          localStorage.setItem("checkmarx_user_info", JSON.stringify(userInfo));
          this.userInfo$.next(userInfo);
          observer.next(userInfo);
          observer.complete();
        },
        error: (error) => {
          observer.error(error);
        },
      });
    });
  }

  logout() {
    localStorage.removeItem("checkmarx_api_key");
    localStorage.removeItem("checkmarx_user_info");
    this.apiKey$.next(null);
    this.userInfo$.next(null);
    this.router.navigate(["/login"]);
  }

  getApiKey(): string | null {
    return this.apiKey$.value;
  }

  getCachedUserInfo(): any {
    return this.userInfo$.value;
  }

  isAuthenticated(): boolean {
    return this.apiKey$.value !== null;
  }

  getAuthHeaders(): HttpHeaders {
    let headers = new HttpHeaders();
    const apiKey = this.getApiKey();
    if (apiKey) {
      headers = headers.set("x-api-key", apiKey);
    }
    return headers;
  }
}
