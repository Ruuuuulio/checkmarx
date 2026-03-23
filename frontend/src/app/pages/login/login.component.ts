import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router } from "@angular/router";
import { AuthService } from "../../services/auth.service";
import { HttpClient } from "@angular/common/http";

@Component({
  selector: "app-login",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./login.component.html",
  styleUrls: ["./login.component.scss"],
})
export class LoginComponent {
  apiKey: string = "";
  errorMessage: string = "";
  isLoading: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private http: HttpClient,
  ) {
    this.loadDevApiKey();
  }

  loadDevApiKey() {
    // Load dev API key for easier testing (development only)
    this.http.get<any>("http://localhost:3000/api/config/dev-key").subscribe({
      next: (response) => {
        if (response.apiKey) {
          this.apiKey = response.apiKey;
        }
      },
      error: () => {
        // Silently fail - user will enter API key manually
      },
    });
  }

  onLogin() {
    if (!this.apiKey.trim()) {
      this.errorMessage = "Please enter your API Key";
      return;
    }

    this.isLoading = true;
    this.errorMessage = "";

    this.authService.login(this.apiKey).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(["/main"]);
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = "Login failed. Please check your API Key.";
        console.error(error);
      },
    });
  }
}
