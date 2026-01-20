import { prisma } from "@/db";
import catchAsync from "@/utils/catchAsync";
import sendResponse from "@/utils/sendResponse";
import { News } from "@prisma/client";
import httpStatus from "http-status";

const createNews = catchAsync(async (req, res) => {
  const payload = req.body;
  const result = await prisma.news.create({
    data: payload,
  });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "News created successfully",
    data: result,
  });
});

const updateNews = catchAsync(async (req, res) => {
  const { newsId } = req.params;
  const payload = req.body;
  const result = await prisma.news.update({
    where: { id: newsId },
    data: payload,
  });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "News updated successfully",
    data: result,
  });
});

const deleteNews = catchAsync(async (req, res) => {
  const { newsId } = req.params;
  const result = await prisma.news.delete({
    where: { id: newsId },
  });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "News deleted successfully",
    data: result,
  });
});

const getAllNews = catchAsync(async (req, res) => {
  const tab: "currentWeek" | "previousWeek" | "nextWeek" | undefined =
    (req.query.tab as
      | "currentWeek"
      | "previousWeek"
      | "nextWeek"
      | undefined) || "currentWeek";

  const now = new Date();
  let lteDate = new Date();
  let gteDate = new Date();

  // Calculate the start of the current week (assuming week starts on Sunday)
  const currentDayOfWeek = now.getDay();
  const startOfCurrentWeek = new Date(now);
  startOfCurrentWeek.setDate(now.getDate() - currentDayOfWeek);
  startOfCurrentWeek.setHours(0, 0, 0, 0); // 12:00 AM

  const endOfCurrentWeek = new Date(startOfCurrentWeek);
  endOfCurrentWeek.setDate(startOfCurrentWeek.getDate() + 6);
  endOfCurrentWeek.setHours(23, 59, 59, 999); // 11:59 PM

  // Set date ranges based on tab
  switch (tab) {
    case "currentWeek":
      gteDate = startOfCurrentWeek; // Sunday 12:00 AM
      lteDate = endOfCurrentWeek; // Saturday 11:59 PM
      break;

    case "previousWeek":
      gteDate = new Date(startOfCurrentWeek);
      gteDate.setDate(startOfCurrentWeek.getDate() - 7);
      gteDate.setHours(0, 0, 0, 0); // Previous Sunday 12:00 AM

      lteDate = new Date(startOfCurrentWeek);
      lteDate.setDate(startOfCurrentWeek.getDate() - 1);
      lteDate.setHours(23, 59, 59, 999); // Previous Saturday 11:59 PM
      break;

    case "nextWeek":
      gteDate = new Date(endOfCurrentWeek);
      gteDate.setDate(endOfCurrentWeek.getDate() + 1);
      gteDate.setHours(0, 0, 0, 0); // Next Sunday 12:00 AM

      lteDate = new Date(gteDate);
      lteDate.setDate(gteDate.getDate() + 6);
      lteDate.setHours(23, 59, 59, 999); // Next Saturday 11:59 PM
      break;

    default:
      gteDate = startOfCurrentWeek;
      lteDate = endOfCurrentWeek;
  }

  const result = await prisma.news.findMany({
    where: {
      dateAndTime: {
        gte: gteDate,
        lte: lteDate,
      },
    },
    orderBy: {
      dateAndTime: "desc",
    },
  });

  const groupByDay = result.reduce(
    (acc, news) => {
      const newsDate = new Date(news.dateAndTime);
      const dateKey = newsDate.toISOString().split("T")[0];

      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }

      acc[dateKey].push(news);

      return acc;
    },
    {} as Record<string, typeof result>,
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "News retrieved successfully",
    data: groupByDay,
  });
});

export const NewsService = {
  createNews,
  updateNews,
  deleteNews,
  getAllNews,
};
