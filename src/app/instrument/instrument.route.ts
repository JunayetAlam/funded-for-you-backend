import { authorize } from "@/middlewares";
import validateRequest from "@/middlewares/validate-request";
import express from "express";
import { InstrumentsController } from "./instrument.controller";
import { InstrumentsValidation } from "./instrument.validation";

const router = express.Router();

router.get("/", InstrumentsController.getAllInstruments);

router.get(
  "/:instrumentId",
  validateRequest(InstrumentsValidation.getSingleInstrument),
  InstrumentsController.getSingleInstrument
);

router.post(
  "/",
  authorize("SUPER_ADMIN"),
  validateRequest(InstrumentsValidation.createInstrument),
  InstrumentsController.createInstrument
);

router.patch(
  "/:instrumentId",
  authorize("SUPER_ADMIN"),
  validateRequest(InstrumentsValidation.updateInstrument),
  InstrumentsController.updateInstrument
);

router.delete(
  "/:instrumentId",
  authorize("SUPER_ADMIN"),
  validateRequest(InstrumentsValidation.deleteInstrument),
  InstrumentsController.deleteInstrument
);

export const InstrumentRoutes = router;
