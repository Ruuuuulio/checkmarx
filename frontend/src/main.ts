import { bootstrapApplication } from "@angular/platform-browser";
import { provideRouter, Routes } from "@angular/router";
import { provideHttpClient } from "@angular/common/http";
import { AppComponent } from "./app/app.component";
import { LoginComponent } from "./app/pages/login/login.component";
import { MainComponent } from "./app/pages/main/main.component";
import { ConfigurationComponent } from "./app/pages/configuration/configuration.component";

const routes: Routes = [
  { path: "", redirectTo: "/login", pathMatch: "full" },
  { path: "login", component: LoginComponent },
  { path: "main", component: MainComponent },
  { path: "configuration", component: ConfigurationComponent },
];

bootstrapApplication(AppComponent, {
  providers: [provideRouter(routes), provideHttpClient()],
}).catch((err) => console.error(err));
