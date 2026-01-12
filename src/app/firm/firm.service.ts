import httpStatus from "@/constants";
import { prisma } from "@/db";
import AppError from "@/helpers/errors/AppError";
import QueryBuilder from "@/helpers/prisma/query-builder";
import { deleteFromMinIO, uploadToMinIO } from "@/lib/uploadFileToStorage";
import { generatePropFirmSlug } from "@/utils/utils";
import { FirmParams } from "./firm.interface";
import { CreateFirm, UpdateFirm } from "./firm.validation";

const getAllFirms = async (query: FirmParams) => {
  query.isDeleted = false;
  if (query.category === "POPULAR") {
    query.isPopular = true;
  } else if (query.category === "NEW") {
    query.createdAt = {
      gte: new Date(new Date().setDate(new Date().getDate() - 30)),
    };
  }
  delete query.category;
  query.sort = query.sort || "index";
  const firmQuery = new QueryBuilder(prisma.firm, query);
  const { data, meta } = await firmQuery
    .search(["title", "ceo"])
    .customFields({
      id: true,
      title: true,
      logoUrl: true,
      slug: true,
      index: true,
      offerPercentage: true,
      yearsInOperation: true,
      platforms: {
        where: {
          isDeleted: false,
        },
        select: {
          id: true,
          logoUrl: true,
          title: true,
        },
      },
      maxAllocation: true,
      country: true,
      offerCode: true,
      leverages: {
        select: {
          assets: true,
        },
      },
    })
    .filter()
    .sort()
    .paginate()
    .exclude()
    .execute();

  const formattedData = data.map((firm: any) => ({
    ...firm,
  }));
  return { data: formattedData, meta };
};

const createFirm = async (
  payload: CreateFirm["body"] & { logoUrl?: string },
  logoFile: Express.Multer.File
) => {
  payload.logoUrl = await uploadToMinIO(logoFile);

  const slug = await generatePropFirmSlug(payload.title);

  const firm = await prisma.firm.create({
    data: {
      ...payload,
      brokers: {
        connect: payload.brokers.map((brokerId) => ({ id: brokerId })),
      },
      platforms: {
        connect: payload.platforms.map((platformId) => ({ id: platformId })),
      },
      paymentMethods: {
        connect: payload.paymentMethods.map((pmId) => ({ id: pmId })),
      },
      payoutMethods: {
        connect: payload.payoutMethods.map((pmId) => ({ id: pmId })),
      },

      offers: {
        connect: [],
      },
      leverages: {
        createMany: {
          data: (payload?.leverages ?? []).map((leverage) => ({
            assets: leverage.assets,
            commission: leverage.commission,
            commissionArabic: leverage.commissionArabic,
            futureText: leverage.futureText || "",
            futureTextArabic: leverage.futureTextArabic || "",
            instantMin: leverage.instantMin,
            instantLimit: leverage.instantLimit,
            step1Min: leverage.step1Min,
            step1Limit: leverage.step1Limit,
            step2Min: leverage.step2Min,
            step2Limit: leverage.step2Limit,
            step3Min: leverage.step3Min,
            step3Limit: leverage.step3Limit,
            step4Min: leverage.step4Min,
            step4Limit: leverage.step4Limit,
          })),
        },
      },
      logoUrl: payload.logoUrl || "",
      slug,
      affiliateLink: payload.affiliateLink || "",
    },
  });

  return firm;
};

const updatePropFirm = async (
  firmId: string,
  payload: UpdateFirm["body"] & { logoUrl?: string; slug?: string },
  logoFile?: Express.Multer.File
) => {
  const existedFirm = await prisma.firm.findUnique({
    where: { id: firmId, isDeleted: false },
    include: { leverages: true },
  });
  if (!existedFirm) throw new AppError(httpStatus.NOT_FOUND, "Firm not found");

  // Upload new logo if provided
  if (logoFile) payload.logoUrl = await uploadToMinIO(logoFile);
  await deleteFromMinIO(existedFirm.logoUrl);

  // Generate slug if title changed
  if (payload.title && payload.title !== existedFirm.title) {
    payload.slug = await generatePropFirmSlug(payload.title);
  }

  if (payload.leverages) {
    const deletedLeverages = existedFirm.leverages.filter(
      (leverage) => !(payload.leverages || []).some((l) => l.id === leverage.id)
    );
    const deletedLeveragesIds = deletedLeverages.map((leverage) => leverage.id);
    await prisma.leverage.deleteMany({
      where: {
        id: {
          in: deletedLeveragesIds,
        },
      },
    });
    payload.leverages.forEach(async (leverage) => {
      if (leverage.id) {
        await prisma.leverage.update({
          where: { id: leverage.id },
          data: {
            assets: leverage.assets,
            commission: leverage.commission,
            commissionArabic: leverage.commissionArabic,
            futureText: leverage.futureText || "",
            futureTextArabic: leverage.futureTextArabic || "",
            instantMin: leverage.instantMin,
            instantLimit: leverage.instantLimit,
            step1Min: leverage.step1Min,
            step1Limit: leverage.step1Limit,
            step2Min: leverage.step2Min,
            step2Limit: leverage.step2Limit,
            step3Min: leverage.step3Min,
            step3Limit: leverage.step3Limit,
            step4Min: leverage.step4Min,
            step4Limit: leverage.step4Limit,
          },
        });
      } else {
        await prisma.leverage.create({
          data: {
            assets: leverage.assets,
            firmId: firmId,
            commission: leverage.commission,
            commissionArabic: leverage.commissionArabic,
            futureText: leverage?.futureText || "",
            futureTextArabic: leverage?.futureTextArabic || "",
            instantMin: leverage.instantMin,
            instantLimit: leverage.instantLimit,
            step1Min: leverage.step1Min,
            step1Limit: leverage.step1Limit,
            step2Min: leverage.step2Min,
            step2Limit: leverage.step2Limit,
            step3Min: leverage.step3Min,
            step3Limit: leverage.step3Limit,
            step4Min: leverage.step4Min,
            step4Limit: leverage.step4Limit,
          },
        });
      }
    });
  }
  delete payload.leverages;
  // Build update data
  const data: any = payload;

  // Relational fields
  if (payload.brokers)
    data.brokers = { set: [], connect: payload.brokers.map((id) => ({ id })) };

  if (payload.platforms)
    data.platforms = {
      set: [],
      connect: payload.platforms.map((id) => ({ id })),
    };

  if (payload.paymentMethods)
    data.paymentMethods = {
      set: [],
      connect: payload.paymentMethods.map((id) => ({ id })),
    };

  if (payload.payoutMethods)
    data.payoutMethods = {
      set: [],
      connect: payload.payoutMethods.map((id) => ({ id })),
    };

  if (payload.scaleupPlans) data.scaleupPlans = payload.scaleupPlans;
  // Perform update
  const updatedFirm = await prisma.firm.update({
    where: { id: firmId },
    data,
  });

  return updatedFirm;
};

const getSingleFirm = async (firmId: string, query: Record<string, any>) => {
  const isHeader = query.header === "true" ? true : false;
  const isFormData = query.formData === "true" ? true : false;
  const firm = await prisma.firm.findFirst({
    where: {
      OR: [{ id: firmId }, { slug: firmId }],
      isDeleted: false,
    },
    select: {
      id: true,
      affiliateLink: true,
      title: true,
      firmType: true,
      logoUrl: true,
      slug: true,
      ceo: true,
      dateEstablished: true,
      yearsInOperation: true,
      country: true,
      ...(!isFormData && {
        _count: {
          select: {
            challenges: {
              where: {
                isDeleted: false,
              },
            },
            announcements: true,
            offers: {
              where: {
                isDeleted: false,
              },
            },
          },
        },
      }),

      ...(!isHeader && {
        brokers: true,
        platforms: true,
        payoutMethods: true,
        offerPercentage: true,
        typeOfInstruments: true,
        countries: true,
        leverages: true,
        maxAllocation: true,
        payoutPolicy: true,
        consistencyRules: true,

        offerCode: true,
        isPopular: true,
        restrictedCountries: true,
        spreads: true,
        programTypes: true,
        paymentMethods: true,
        drawDowns: true,
        otherFeatures: true,
        allocationRules: true,
        newsTradingAllowedRules: true,
        newsTradingNotAllowedRules: true,
        overnightAndWeekendsHolding: true,
        copyTradingAllowedRules: true,
        copyTradingNotAllowedRules: true,
        expertsAllowedRules: true,
        expertsNotAllowedRules: true,
        riskManagement: true,
        vpnVps: true,
        profitShare: true,
        inactivityRules: true,
        prohibitedStrategies: true,
        accountSizes: true,
        dailyMaxLoss: true,
        minimumTradingDays: true,
        scaleupPlans: true,

        payoutPolicyArabic: true,
        consistencyRulesArabic: true,
        allocationRulesArabic: true,
        newsTradingAllowedRulesArabic: true,
        newsTradingNotAllowedRulesArabic: true,
        overnightAndWeekendsHoldingArabic: true,
        copyTradingAllowedRulesArabic: true,
        copyTradingNotAllowedRulesArabic: true,
        expertsAllowedRulesArabic: true,
        expertsNotAllowedRulesArabic: true,
        riskManagementArabic: true,
        vpnVpsArabic: true,
        profitShareArabic: true,
        inactivityRulesArabic: true,
        prohibitedStrategiesArabic: true,
        drawDownTexts: true,
      }),
      ...(!isFormData && {
        offers: {
          where: {
            isDeleted: false,
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
        },
      }),
    },
  });

  if (!firm) throw new AppError(httpStatus.NOT_FOUND, "Firm not found");

  const formattedData = {
    ...firm,
    ...(!isFormData && {
      count: {
        challenges: firm._count.challenges,
        announcements: firm._count.announcements,
        offers: firm._count.offers,
      },
    }),
    _count: undefined,
  };

  return formattedData;
};

const deleteFirm = async (firmId: string) => {
  const firm = await prisma.firm.update({
    where: { id: firmId },
    data: {
      isDeleted: true,
    },
  });

  return firm;
};

const changeIndexOfFirm = async (firmId: string, index: number) => {
  const result = await prisma.$transaction(async (tx) => {
    const item = await tx.firm.findUniqueOrThrow({
      where: { id: firmId, isDeleted: false },
      select: { index: true },
    });

    const oldIndex = item.index;

    if (oldIndex === index) {
      return null;
    }

    if (index < oldIndex) {
      await tx.firm.updateMany({
        where: {
          index: {
            gte: index,
            lt: oldIndex,
          },
          isDeleted: false,
        },
        data: {
          index: {
            increment: 1,
          },
        },
      });
    } else {
      await tx.firm.updateMany({
        where: {
          index: {
            gt: oldIndex,
            lte: index,
          },
          isDeleted: false,
        },
        data: {
          index: {
            decrement: 1,
          },
        },
      });
    }

    return await tx.firm.update({
      where: { id: firmId, isDeleted: false },
      data: { index },
    });
  });

  return result;
};

export const FirmService = {
  createFirm,
  getAllFirms,
  updatePropFirm,
  getSingleFirm,
  deleteFirm,
  changeIndexOfFirm,
};
