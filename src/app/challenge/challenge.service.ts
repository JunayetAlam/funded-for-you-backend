import { prisma } from "@/db";
import QueryBuilder from "@/helpers/prisma/query-builder";
import catchAsync from "@/utils/catchAsync";
import sendResponse from "@/utils/sendResponse";
import httpStatus from "http-status";

const createChallenge = catchAsync(async (req, res) => {
  const data = req.body;
  await prisma.firm.findUniqueOrThrow({ where: { id: data.firmId } });
  const result = await prisma.challenge.create({ data });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Challenge created successfully",
    data: result,
  });
});

const updateChallenge = catchAsync(async (req, res) => {
  const data = req.body;
  const id = req.params.id;
  if (data.firmId) {
    await prisma.firm.findUniqueOrThrow({ where: { id: data.firmId } });
  }
  const result = await prisma.challenge.update({ where: { id }, data });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Challenge updated successfully",
    data: result,
  });
});

const deleteChallenge = catchAsync(async (req, res) => {
  const id = req.params.id;
  const result = await prisma.challenge.update({
    where: { id },
    data: { isDeleted: true },
  });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Challenge deleted successfully",
    data: result,
  });
});

const getAllChallenge = catchAsync(async (req, res) => {
  const query: Record<string, any> = req.query;
  query.isDeleted = false;

  console.log(query);
  if (query["firm.range_yearsInOperation"]) {
    const range = query["firm.range_yearsInOperation"].split("-");
    //range_yearsInOperation= 1-2 || 2-5 || 5+
    console.log(query["firm.range_yearsInOperation"]);
    const isPlus = range[0].includes("+");
    const firstYearNumber =
      range.length === 1 ? (isPlus ? Number(range[0]) : 0) : Number(range[0]);
    const secondYearNumber =
      range.length === 1 ? (isPlus ? 0 : Number(range[0])) : Number(range[1]);

    const currentYear = new Date().getFullYear();
    const firstYear = currentYear - firstYearNumber;
    const lastYear = currentYear - secondYearNumber;
    ((query["firm.dateEstablished"] = {
      ...(isPlus ||
        (range.length > 1 && {
          lte: new Date(new Date().setFullYear(firstYear)),
        })),
      ...(!isPlus && {
        gte: new Date(
          new Date().setFullYear(
            lastYear,
            new Date().getMonth() <= 5 ? 0 : 6,
            1,
          ),
        ),
      }),
    }),
      console.log(query));
    delete query["firm.range_yearsInOperation"];
  }
  const firmQuery = new QueryBuilder(prisma.challenge, query);
  const result = await firmQuery
    .search(["id", "title", "firm", "affiliateLink"])
    .customFields({
      id: true,
      accountSize: true,
      copyTrading: true,
      createdAt: true,
      dailyLoss: true,
      EAs: true,
      maxLeverage: true,
      maxLoss: true,
      maxLostType: true,
      minTradingDays: true,
      newsTrading: true,
      overnightHolding: true,
      affiliateLink: true,
      payoutFrequency: true,
      payoutFrequencyArabic: true,
      profitSplit: true,
      price: true,
      resetType: true,
      profitTarget: true,
      refundableFee: true,
      steps: true,
      stopLossRequired: true,
      timeLimit: true,
      weekend: true,
      title: true,
      updatedAt: true,
      firmId: true,
      firm: {
        select: {
          id: true,
          slug: true,
          title: true,
          logoUrl: true,
          platforms: true,
          programTypes: true,
          maxAllocation: true,
          country: true,
        },
      },
    })
    .filter()
    .sort()
    .paginate()
    .exclude()
    .execute();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Challenge fetched successfully",
    ...result,
  });
});

const getSingleChallenge = catchAsync(async (req, res) => {
  const id = req.params.id;
  const result = await prisma.challenge.findUniqueOrThrow({
    where: {
      id,
      isDeleted: false,
    },
    select: {
      id: true,
      accountSize: true,
      copyTrading: true,
      createdAt: true,
      dailyLoss: true,
      affiliateLink: true,
      EAs: true,
      maxLeverage: true,
      maxLoss: true,
      maxLostType: true,
      minTradingDays: true,
      newsTrading: true,
      overnightHolding: true,
      payoutFrequency: true,
      payoutFrequencyArabic: true,
      profitSplit: true,
      price: true,
      resetType: true,
      profitTarget: true,
      refundableFee: true,
      steps: true,
      stopLossRequired: true,
      timeLimit: true,
      weekend: true,
      title: true,
      updatedAt: true,
      firmId: true,
      firm: {
        select: {
          id: true,
          title: true,
          logoUrl: true,
          platforms: true,
          programTypes: true,
          maxAllocation: true,
          country: true,
        },
      },
    },
  });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Challenge fetched successfully",
    data: result,
  });
});

export const ChallengeService = {
  createChallenge,
  updateChallenge,
  deleteChallenge,
  getAllChallenge,
  getSingleChallenge,
};
