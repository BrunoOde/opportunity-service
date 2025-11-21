import { Router } from "express";
import attachmentRoutes from "./OpportunityAttachmentRoutes";
import stageChangeRoutes from "./OpportunityStageChangeRoutes";
import { OpportunityController } from "../controllers/OpportunityController";
import { authenticate, authorize } from "../middlewares/Auth";
import { authenticateApiKey } from "../middlewares/AuthApiKey";

const router = Router();

router.get("/range", authenticateApiKey, OpportunityController.getByStageInDateRange);
router.get("/sales-count-by-account", authenticateApiKey, OpportunityController.getSalesCountByAccount);

// Ruta interna para servicios (notification-service, etc.)
router.get("/internal/:idOpportunity", authenticateApiKey, OpportunityController.getByIdInternal);

router.post("/", authenticate, authorize(["member"]), OpportunityController.create);
router.get("/", authenticate, authorize(["member"]), OpportunityController.getAll);
router.get("/:idOpportunity", authenticate, authorize(["member"]), OpportunityController.getById);
router.delete(
  "/:idOpportunity",
  authenticate,
  authorize(["member"]),
  OpportunityController.delete
);

router.use("/:idOpportunity/attachments", attachmentRoutes);
router.use("/:idOpportunity/stagechanges", stageChangeRoutes);

export default router;


