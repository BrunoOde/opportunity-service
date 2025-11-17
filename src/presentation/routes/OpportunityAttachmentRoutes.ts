import { Router } from "express";
import { OpportunityAttachmentController } from "../controllers/OpportunityAttachmentController";
import { authenticate, authorize } from "../middlewares/Auth";

const router = Router({ mergeParams: true });

router.post("/", authenticate, authorize(["member"]), OpportunityAttachmentController.create);
router.get("/", authenticate, authorize(["member"]), OpportunityAttachmentController.getByOpportunity);
router.delete(
  "/:idAttachment",
  authenticate,
  authorize(["member"]),
  OpportunityAttachmentController.delete
);
router.post(
  "/upload-url",
  authenticate,
  authorize(["member"]),
  OpportunityAttachmentController.generateUploadUrl
);
router.get(
  "/:idAttachment/download-url",
  authenticate,
  authorize(["member"]),
  OpportunityAttachmentController.generateDownloadUrl
);

export default router;


