import { prisma } from "@/db";
import AppError from "@/helpers/errors/AppError";
import httpStatus from "http-status";

import QueryBuilder from "@/helpers/prisma/query-builder";
import { QueryT } from "@/types/index.types";
import { CreateAssetInput, UpdateAssetInput } from "./assets.validation";

export const getAllAssets = async (query: QueryT) => {
  const assetQuery = new QueryBuilder(prisma.asset, query);

  const { data, meta } = await assetQuery
    .search(["title", "id"])
    .sort()
    .customFields({
      id: true,
      title: true,
      createdAt: true,
    })
    .paginate()
    .execute();

  return { assets: data, meta };
};

const getSingleAsset = async (assetId: string) => {
  const asset = await prisma.asset.findUnique({
    where: { id: assetId },
    select: { id: true, title: true, createdAt: true },
  });

  if (!asset) {
    throw new AppError(httpStatus.NOT_FOUND, "Asset not found");
  }

  return { message: "Asset retrieved successfully", asset };
};

const createAsset = async (assetData: CreateAssetInput["body"]) => {
  const assetExists = await prisma.asset.findFirst({
    where: { title: assetData.title },
    select: { id: true },
  });

  if (assetExists) {
    throw new AppError(
      httpStatus.NOT_ACCEPTABLE,
      "Asset with this title already exists"
    );
  }

  const createdAsset = await prisma.asset.create({
    data: assetData,
  });

  return { message: "Asset created successfully", asset: createdAsset };
};

const updateAsset = async (
  assetId: string,
  assetData: UpdateAssetInput["body"]
) => {
  const assetExists = await prisma.asset.findUnique({
    where: { id: assetId },
    select: { id: true },
  });

  if (!assetExists) {
    throw new AppError(httpStatus.NOT_FOUND, "Asset not found");
  }

  const assetExistWithSameTitle = await prisma.asset.findFirst({
    where: {
      title: assetData.title,
      id: { not: assetId },
    },
  });

  if (assetExistWithSameTitle) {
    throw new AppError(
      httpStatus.NOT_ACCEPTABLE,
      "Another asset exists with this title"
    );
  }

  const updatedAsset = await prisma.asset.update({
    where: { id: assetId },
    data: assetData,
  });

  return { message: "Asset updated successfully", asset: updatedAsset };
};

const deleteAsset = async (assetId: string) => {
  const asset = await prisma.asset.findUnique({
    where: { id: assetId },
    select: { title: true },
  });

  if (!asset) {
    throw new AppError(httpStatus.NOT_FOUND, "Asset not found");
  }

  await prisma.asset.delete({
    where: { id: assetId },
  });

  return { message: `Asset '${asset.title}' deleted successfully` };
};

export const AssetsService = {
  createAsset,
  deleteAsset,
  getAllAssets,
  updateAsset,
  getSingleAsset,
};
