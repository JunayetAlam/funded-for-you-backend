import httpStatus from "@/constants";
import catchAsync from "@/utils/catchAsync";
import sendResponse from "@/utils/sendResponse";
import { AssetsService } from "./assets.service";

const getAllAssets = catchAsync(async (req, res) => {
  const data = await AssetsService.getAllAssets(req.query);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Assets retrieved successfully",
    data: data,
  });
});

const getSingleAsset = catchAsync(async (req, res) => {
  const assetId = req.params.assetId;
  const data = await AssetsService.getSingleAsset(assetId);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Asset retrieved successfully",
    data: data,
  });
});

const createAsset = catchAsync(async (req, res) => {
  const data = await AssetsService.createAsset(req.body);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    message: "Asset created successfully",
    data: data,
  });
});

const updateAsset = catchAsync(async (req, res) => {
  const logoFile = req.file as Express.Multer.File;
  const assetId = req.params.assetId;
  const data = await AssetsService.updateAsset(assetId, req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Asset updated successfully",
    data: data,
  });
});

const deleteAsset = catchAsync(async (req, res) => {
  const assetId = req.params.assetId;
  const data = await AssetsService.deleteAsset(assetId);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Asset deleted successfully",
    data: data,
  });
});

export const AssetsController = {
  createAsset,
  deleteAsset,
  getAllAssets,
  getSingleAsset,
  updateAsset,
};
