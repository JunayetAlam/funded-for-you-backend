import { prisma } from "@/db";
import QueryBuilder from "@/helpers/prisma/query-builder";
import catchAsync from "@/utils/catchAsync";
import sendResponse from "@/utils/sendResponse";
import { Offer } from "@prisma/client";
import httpStatus from "http-status";

const createOffer = catchAsync(async (req, res) => {
  const data: Offer = req.body;
  await prisma.firm.findUniqueOrThrow({
    where: {
      id: data.firmId,
      isDeleted: false,
    },
    select: { id: true },
  });

  const result = await prisma.offer.create({
    data,
  });

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Offer created successfully",
    data: result,
  });
});

const updateOffer = catchAsync(async (req, res) => {
  const data: Offer = req.body;
  const id = req.params.id;
  console.log({ data, id });
  if (data.firmId) {
    await prisma.firm.findUniqueOrThrow({
      where: {
        id: data.firmId,
        isDeleted: false,
      },
      select: { id: true },
    });
  }
  const result = await prisma.offer.update({
    where: {
      id: id,
      isDeleted: false,
    },
    data,
  });

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Offer updated successfully",
    data: result,
  });
});

const deleteOffer = catchAsync(async (req, res) => {
  const id = req.params.id;
  const result = await prisma.offer.update({
    where: { id },
    data: { isDeleted: true },
  });

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Offer deleted successfully",
    data: result,
  });
});

const getSingleOffer = catchAsync(async (req, res) => {
  const id = req.params.id;
  const result = await prisma.offer.findUniqueOrThrow({
    where: { id, isDeleted: false },
  });

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Offer fetched successfully",
    data: result,
  });
});

const getOffersByFirmId = catchAsync(async (req, res) => {
  const id = req.params.id;
  const result = await prisma.firm.findUniqueOrThrow({
    where: {
      id,
      isDeleted: false,
    },
    select: {
      id: true,
      title: true,
      slug: true,
      logoUrl: true,
      offers: {
        where: {
          isDeleted: false,
        },
      },
    },
  });

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Offers fetched successfully",
    data: result,
  });
});

const getAllOffersByFirm = catchAsync(async (req, res) => {
  const query: Record<string, any> = req.query;
  query.offers = {
    some: {},
  };

  if (query.isExclusive === "true") {
    query.offers.some.isExclusive = true;
  }
  if (query.isCurrentMonth === "true") {
    const now = new Date();
    const endOfMonth = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
      23,
      59,
      59
    );
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    query.offers.some.createdAt = {
      gte: startOfMonth,
      lte: endOfMonth,
    };
  }
  delete query.isExclusive;
  delete query.isCurrentMonth;
  query.offers.some.isDeleted = false;
  query.isDeleted = false;

  const offerQuery = new QueryBuilder(prisma.firm, query);
  const result = await offerQuery
    .search(["title"])
    .sort()
    .paginate()
    .customFields({
      id: true,
      title: true,
      slug: true,
      logoUrl: true,
      offers: {
        where: {
          isDeleted: false,
        },
        select: {
          code: true,
          createdAt: true,
          endDate: true,
          id: true,
          offerPercentage: true,
        },
      },
    })
    .filter()
    .exclude()
    .execute();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Offers fetched successfully",
    ...result,
  });
});

export const OfferService = {
  createOffer,
  updateOffer,
  deleteOffer,
  getSingleOffer,
  getOffersByFirmId,
  getAllOffersByFirm,
};
