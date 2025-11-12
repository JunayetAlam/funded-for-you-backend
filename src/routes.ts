import express, { Application, Router } from "express";
import { AuthRoutes } from "./app/auth/auth.route";

const router: Router = express.Router();

const moduleRoutes: ModuleRoute[] = [
  {
    path: "/auth",
    route: AuthRoutes,
  },
];

// Register all module routes
moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;

// Corrected type
type ModuleRoute = {
  path: string;
  route: Router | Application; // Router or Application is fine
};
