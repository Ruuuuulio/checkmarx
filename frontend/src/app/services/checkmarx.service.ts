import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { AuthService } from "./auth.service";

export interface Project {
  id: string;
  name: string;
  alertCount: number;
  lastScanDate?: string;
  criticality?: "low" | "medium" | "high" | "critical";
  teamId?: string;
}

export interface Scan {
  id: string;
  projectId?: string;
  projectName?: string;
  branchName?: string;
  status: string;
  createdDate: string;
  updatedDate?: string;
  resultsStatistics?: {
    highCount?: number;
    mediumCount?: number;
    lowCount?: number;
    infoCount?: number;
  };
}

export interface Report {
  id: string;
  projectName: string;
  branchName: string;
  severity: "Low" | "Medium" | "High" | "Critical";
  type: string;
  count: number;
  status: "Open" | "Resolved" | "Ignored";
  scanId?: string;
  cxOneScore?: string;
  firstDetectionDate?: string;
  lastDetectionDate?: string;
}

export interface ScanResponse {
  scanCount: number;
  limit: number;
  scans: Scan[];
  message?: string;
}

export interface ResultsResponse {
  scanId: string;
  resultCount: number;
  results: Report[];
}

@Injectable({
  providedIn: "root",
})
export class CheckmarxService {
  private apiUrl = "http://localhost:3000/api";

  constructor(
    private http: HttpClient,
    private authService: AuthService,
  ) {}

  getProjects(): Observable<Project[]> {
    const headers = this.authService.getAuthHeaders();
    return this.http.get<Project[]>(`${this.apiUrl}/projects`, { headers });
  }

  getScans(limit: number = 10): Observable<ScanResponse> {
    const headers = this.authService.getAuthHeaders();
    return this.http.get<ScanResponse>(`${this.apiUrl}/scans?limit=${limit}`, {
      headers,
    });
  }

  getResultsForScan(scanId: string): Observable<ResultsResponse> {
    const headers = this.authService.getAuthHeaders();
    return this.http.get<ResultsResponse>(
      `${this.apiUrl}/scans/${scanId}/results`,
      { headers },
    );
  }

  getReports(
    projectName?: string,
    branchName?: string,
  ): Observable<Report[] | any> {
    const headers = this.authService.getAuthHeaders();
    let url = `${this.apiUrl}/reports`;
    const params = new URLSearchParams();

    if (projectName) {
      params.append("projectName", projectName);
    }
    if (branchName) {
      params.append("branchName", branchName);
    }

    if (params.toString()) {
      url += "?" + params.toString();
    }

    return this.http.get<Report[] | any>(url, { headers });
  }
}
