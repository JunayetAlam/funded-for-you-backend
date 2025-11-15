import validateRequest from "@/middlewares/validate-request";
import express from "express";
import { FAQController } from "./faq.controller";
import { FAQValidation } from "./faq.validation";
const router = express.Router();

router.get("/", FAQController.getAllFaq);

router.get(
  "/:faqId",
  validateRequest(FAQValidation.getSingleFaq),
  FAQController.getSingleFaq
);

router.post(
  "/",
  validateRequest(FAQValidation.createFAQ),
  FAQController.createFaq
);

router.delete(
  "/:faqId",
  validateRequest(FAQValidation.deleteFAQ),
  FAQController.deleteFaq
);

router.patch(
  "/:faqId",
  validateRequest(FAQValidation.updateFAQ),
  FAQController.updateFaq
);
export const FAQRoutes = router;
