import express, { Application, Router } from "express";
import { AssetRoutes } from "./app/assets/assets.route";
import { AuthRoutes } from "./app/auth/auth.route";
import { BrokerRoutes } from "./app/broker/broker.route";
import { ContactUsRoutes } from "./app/contact-us/contact-us.route";
import { FAQRoutes } from "./app/faq/faq.route";
import { FirmRoutes } from "./app/firm/firm.route";
import { InstrumentRoutes } from "./app/instrument/instrument.route";
import { NewsLetterRoutes } from "./app/news-letter/news-letter.route";
import { PaymentMethodRoutes } from "./app/payment-method/payment-method.route";
import { PlatformRoutes } from "./app/platform/platform.route";
import { UsersRoutes } from "./app/users/users.route";
import { SpreadRoutes } from "./app/spread/spread.route";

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

  {
    path: "/instruments",
    route: InstrumentRoutes,
  },

  {
    path: "/contact-us",
    route: ContactUsRoutes,
  },

  {
    path: "/faqs",
    route: FAQRoutes,
  },

  {
    path: "/news-letter",
    route: NewsLetterRoutes,
  },

  {
    path: "/users",
    route: UsersRoutes,
  },

  {
    path: "/firms",
    route: FirmRoutes,
  },
  {
    path: "/spreads",
    route: SpreadRoutes,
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
