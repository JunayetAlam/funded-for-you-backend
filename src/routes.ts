import express, { Application, Router } from "express";
import { AssetRoutes } from "./app/assets/assets.route";
import { AuthRoutes } from "./app/auth/auth.route";
import { BrokerRoutes } from "./app/broker/broker.route";
import { PaymentMethodRoutes } from "./app/payment-method/payment-method.route";
import { PlatformRoutes } from "./app/platform/platform.route";

const router: Router = express.Router();

const moduleRoutes: ModuleRoute[] = [
  {
    path: "/auth",
    route: AuthRoutes,
  },

  {
    path: "/brokers",
    route: BrokerRoutes,
  },

  {
    path: "/assets",
    route: AssetRoutes,
  },

  {
    path: "/platforms",
    route: PlatformRoutes,
  },

  {
    path: "/payment-methods",
    route: PaymentMethodRoutes,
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
