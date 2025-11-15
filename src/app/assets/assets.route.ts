import { authorize } from "@/middlewares";
import validateRequest from "@/middlewares/validate-request";
import express from "express";
import { AssetsController } from "./assets.controller";
import { AssetsValidation } from "./assets.validation";

const router = express.Router();

router.get("/", AssetsController.getAllAssets);

router.get(
  "/:assetId",
  validateRequest(AssetsValidation.getSingleAsset),
  AssetsController.getSingleAsset
);

router.post(
  "/",
  authorize("SUPER_ADMIN"),
  validateRequest(AssetsValidation.createAsset),
  AssetsController.createAsset
);

router.patch(
  "/:assetId",
  authorize("SUPER_ADMIN"),
  validateRequest(AssetsValidation.updateAsset),
  AssetsController.updateAsset
);

router.delete(
  "/:assetId",
  authorize("SUPER_ADMIN"),
  validateRequest(AssetsValidation.deleteAsset),
  AssetsController.deleteAsset
);

export const AssetRoutes = router;
