import { Router } from "express";
import { OpportunityStageChangeController } from "../controllers/OpportunityStageChangeController";
import { authenticate, authorize } from "../middlewares/Auth";

const router = Router({ mergeParams: true });

router.post("/", authenticate, authorize(["member"]), OpportunityStageChangeController.create);
router.get("/", authenticate, authorize(["member"]), OpportunityStageChangeController.getAll);

export default router;


