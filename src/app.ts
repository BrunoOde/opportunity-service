import express from "express";
import cors from "cors";
import "reflect-metadata";
import "./config/injector/inversify.config";
import { HttpError as HttpErrorClass } from "./presentation/Exceptions/HttpErrors";

(global as any).HttpError = HttpErrorClass;

import opportunityRoutes from "./presentation/routes/OpportunityRoutes";
import { HealthController } from "./presentation/controllers/HealthController";

const app = express();

const corsOptions = {
  origin: [
    process.env.FRONTEND_URL || "http://localhost:4200",
    `${process.env.API_URL || "http://localhost"}:${process.env.API_PORT || 3003}`,
  ],
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "x-api-key"],
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

(global as any).HttpError = HttpErrorClass;

app.use("/opportunities", opportunityRoutes);
app.get("/health", HealthController.check);

export default app;


