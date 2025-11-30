import { prisma } from "@/db";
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
      id: data.id,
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

// const getOffersByFirmId = catchAsync(async (req, res) => {
//     const id = req.params.id;

//     sendResponse(res, {
//         statusCode: httpStatus.OK,
//         message: "Offers fetched successfully",
//         data: result,
//     });
// });

export const OfferService = {
  createOffer,
  updateOffer,
  deleteOffer,
};
