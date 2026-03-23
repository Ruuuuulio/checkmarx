import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router } from "@angular/router";
import {
  CheckmarxService,
  Report,
  Scan,
} from "../../services/checkmarx.service";
import { AuthService } from "../../services/auth.service";

@Component({
  selector: "app-main",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./main.component.html",
  styleUrls: ["./main.component.scss"],
})
export class MainComponent implements OnInit {
  scans: Scan[] = [];
  reports: Report[] = [];
  selectedScanId: string | null = null;
  projectNameFilter: string = "";
  branchNameFilter: string = "";
  isLoading: boolean = false;
  errorMessage: string = "";

  constructor(
    private checkmarxService: CheckmarxService,
    private authService: AuthService,
    private router: Router,
  ) {}

  ngOnInit() {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(["/login"]);
      return;
    }
    this.loadScans();
  }

  loadScans() {
    this.isLoading = true;
    this.errorMessage = "";
    this.reports = [];
    this.selectedScanId = null;

    this.checkmarxService.getScans(10).subscribe({
      next: (data) => {
        this.scans = data.scans || [];
        this.isLoading = false;

        if (this.scans.length === 0) {
          this.errorMessage = data.message || "No scans available";
          return;
        }

        // Auto-select first scan if available
        if (this.scans.length > 0 && !this.selectedScanId) {
          this.selectedScanId = this.scans[0].id;
          this.loadReportsForScan(this.selectedScanId);
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = "Failed to load scans";
        console.error(error);
        this.scans = [];
      },
    });
  }

  onScanSelected(scanId: string) {
    this.selectedScanId = scanId;
    this.loadReportsForScan(scanId);
  }

  loadReportsForScan(scanId: string) {
    this.isLoading = true;
    this.errorMessage = "";

    this.checkmarxService.getResultsForScan(scanId).subscribe({
      next: (data) => {
        // Handle response structure
        if (data && data.results) {
          this.reports = data.results;
        } else if (Array.isArray(data)) {
          this.reports = data;
        } else {
          this.reports = [];
        }
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = "Failed to load scan results";
        console.error(error);
        this.reports = [];
      },
    });
  }

  onFilter() {
    // Filter reports locally (or make new API call if needed)
    // For now, reload the selected scan
    if (this.selectedScanId) {
      this.loadReportsForScan(this.selectedScanId);
    }
  }

  clearFilters() {
    this.projectNameFilter = "";
    this.branchNameFilter = "";
    this.onFilter();
  }

  logout() {
    this.authService.logout();
  }

  navigateToConfiguration() {
    this.router.navigate(["/configuration"]);
  }
}
