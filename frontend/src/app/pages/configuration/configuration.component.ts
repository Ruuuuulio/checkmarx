import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router } from "@angular/router";
import { HttpClient } from "@angular/common/http";
import { AuthService } from "../../services/auth.service";

interface UserGroup {
  id: number;
  name: string;
  description: string;
  userCount: number;
}

interface User {
  id: number;
  name: string;
  email: string;
  assignedGroups: number[];
}

@Component({
  selector: "app-configuration",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./configuration.component.html",
  styleUrls: ["./configuration.component.scss"],
})
export class ConfigurationComponent implements OnInit {
  users: User[] = [];
  groups: UserGroup[] = [];
  selectedUser: User | null = null;
  isLoading: boolean = false;
  showApiKeyDetails: boolean = false;
  isApiKeyPresent: boolean = false;
  apiKeyLength: number = 0;
  apiKeyMasked: string = "";
  userInfo: any = null;
  showProfileTest: boolean = false;
  profileTestResult: any = null;
  profileTestError: string | null = null;
  profileTestLoading: boolean = false;

  // Mock data
  mockUsers: User[] = [
    {
      id: 1,
      name: "John Doe",
      email: "john@example.com",
      assignedGroups: [1, 2],
    },
    {
      id: 2,
      name: "Jane Smith",
      email: "jane@example.com",
      assignedGroups: [2],
    },
    {
      id: 3,
      name: "Bob Johnson",
      email: "bob@example.com",
      assignedGroups: [1],
    },
  ];

  mockGroups: UserGroup[] = [
    {
      id: 1,
      name: "Administrators",
      description: "Full access to reports",
      userCount: 2,
    },
    {
      id: 2,
      name: "Developers",
      description: "Can view reports",
      userCount: 2,
    },
    {
      id: 3,
      name: "Managers",
      description: "Can view and export reports",
      userCount: 0,
    },
  ];

  constructor(
    private authService: AuthService,
    private router: Router,
    private http: HttpClient,
  ) {}

  ngOnInit() {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(["/login"]);
      return;
    }
    this.loadData();
  }

  loadData() {
    this.users = JSON.parse(JSON.stringify(this.mockUsers));
    this.groups = JSON.parse(JSON.stringify(this.mockGroups));
  }

  selectUser(user: User) {
    this.selectedUser = JSON.parse(JSON.stringify(user));
  }

  toggleGroupAssignment(groupId: number) {
    if (this.selectedUser) {
      const index = this.selectedUser.assignedGroups.indexOf(groupId);
      if (index > -1) {
        this.selectedUser.assignedGroups.splice(index, 1);
      } else {
        this.selectedUser.assignedGroups.push(groupId);
      }
    }
  }

  saveChanges() {
    if (this.selectedUser) {
      this.isLoading = true;
      // Simulate API call
      setTimeout(() => {
        const userIndex = this.users.findIndex(
          (u) => u.id === this.selectedUser!.id,
        );
        if (userIndex > -1) {
          this.users[userIndex] = this.selectedUser!;
        }
        this.isLoading = false;
        this.selectedUser = null;
        alert("Changes saved successfully!");
      }, 500);
    }
  }

  cancel() {
    this.selectedUser = null;
  }

  goBack() {
    this.router.navigate(["/main"]);
  }

  isGroupAssigned(groupId: number): boolean {
    return this.selectedUser
      ? this.selectedUser.assignedGroups.includes(groupId)
      : false;
  }

  toggleApiKeyDetails() {
    this.showApiKeyDetails = !this.showApiKeyDetails;
    if (this.showApiKeyDetails) {
      this.updateApiKeyInfo();
    }
  }

  private updateApiKeyInfo() {
    const apiKey = this.authService.getApiKey();
    this.isApiKeyPresent = apiKey !== null && apiKey.trim() !== "";

    if (this.isApiKeyPresent && apiKey) {
      this.apiKeyLength = apiKey.length;
      // Affiche les 4 premiers et 4 derniers caractères
      if (apiKey.length <= 8) {
        this.apiKeyMasked = "****";
      } else {
        const first4 = apiKey.substring(0, 4);
        const last4 = apiKey.substring(apiKey.length - 4);
        this.apiKeyMasked = `${first4}...${last4}`;
      }
    }

    // Get user info
    this.userInfo = this.authService.getCachedUserInfo();
  }

  toggleProfileTest() {
    this.showProfileTest = !this.showProfileTest;
  }

  testProfileEndpoint() {
    this.profileTestLoading = true;
    this.profileTestError = null;
    this.profileTestResult = null;

    const headers = this.authService.getAuthHeaders();

    this.http
      .get<any>("http://localhost:3000/api/user/profile", { headers })
      .subscribe({
        next: (response) => {
          this.profileTestLoading = false;
          this.profileTestResult = response;
          this.profileTestError = null;
        },
        error: (error) => {
          this.profileTestLoading = false;
          this.profileTestResult = null;
          this.profileTestError =
            error.error?.error ||
            error.message ||
            `Error: ${error.status} - ${error.statusText}`;
        },
      });
  }
}
