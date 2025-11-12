import {
  attachUser,
  errorMiddleware,
  i18nextMiddleware,
  notFoundMiddleware,
  requestLogger,
  rootMiddleware,
} from "@/middlewares";
import router from "@/routes";
import { StripeWebHook } from "@/utils/stripeUtils";
import cookieParser from "cookie-parser";
import cors from "cors";
import express, { Application } from "express";
import helmet from "helmet";
import i18next from "i18next";
import I18NexFsBackend from "i18next-fs-backend";
import path from "path";

const app: Application = express();

// Security middlewares
app.use(helmet());
app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:3001"],
    credentials: true,
  })
);

// Parsers
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(cookieParser());

// Static folders
app.use("/public", express.static(path.join(process.cwd(), "public")));
app.use("/upload", express.static(path.join(process.cwd(), "upload")));

i18next.use(I18NexFsBackend).init({
  fallbackLng: "en",
  preload: ["en", "fr"],
  backend: {
    loadPath: path.join(process.cwd(), "src/locales/{{lng}}/translation.json"),
  },
});

// Webhooks (Stripe requires raw body)
app.post(
  "/api/v1/payments/webhook",
  express.raw({ type: "application/json" }),
  StripeWebHook
);

// API routes
app.use(i18nextMiddleware);
app.use(requestLogger);
app.use(attachUser);

app.get("/", rootMiddleware);

app.use("/api/v1", router);

// 404 Middleware
app.use(notFoundMiddleware);

// Global Error Handler
app.use(errorMiddleware);

export default app;
