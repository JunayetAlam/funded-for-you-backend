import httpStatus from "@/constants";
import { prisma } from "@/db";
import AppError from "@/helpers/errors/AppError";
import QueryBuilder from "@/helpers/prisma/query-builder";
import {
  replaceInCloudStorage,
  uploadToCloudStorage,
} from "@/lib/uploadFileToStorage";
import { generatePropFirmSlug } from "@/utils/utils";
import { FirmParams } from "./firm.interface";
import { CreateFirm, UpdateFirm } from "./firm.validation";
import { lexicalToHtml } from "./firm.utils";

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
  const firmQuery = new QueryBuilder(prisma.firm, query);
  const { data, meta } = await firmQuery
    .search(["title", "ceo"])
    .customFields({
      id: true,
      title: true,
      logoUrl: true,
      slug: true,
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
  payload.logoUrl = await uploadToCloudStorage(logoFile);

  const slug = await generatePropFirmSlug(payload.title);
  const payoutPolicy = lexicalToHtml(payload.payoutPolicy || "");
  const payoutPolicyArabic = lexicalToHtml(payload.payoutPolicyArabic || "");

  const consistencyRules = lexicalToHtml(payload.consistencyRules || "");
  const consistencyRulesArabic = lexicalToHtml(
    payload.consistencyRulesArabic || ""
  );

  const allocationRules = lexicalToHtml(payload.allocationRules || "");
  const allocationRulesArabic = lexicalToHtml(
    payload.allocationRulesArabic || ""
  );

  const newsTradingAllowedRules = lexicalToHtml(
    payload.newsTradingAllowedRules || ""
  );
  const newsTradingAllowedRulesArabic = lexicalToHtml(
    payload.newsTradingAllowedRulesArabic || ""
  );

  const newsTradingNotAllowedRules = lexicalToHtml(
    payload.newsTradingNotAllowedRules || ""
  );
  const newsTradingNotAllowedRulesArabic = lexicalToHtml(
    payload.newsTradingNotAllowedRulesArabic || ""
  );

  const overnightAndWeekendsHolding = lexicalToHtml(
    payload.overnightAndWeekendsHolding || ""
  );
  const overnightAndWeekendsHoldingArabic = lexicalToHtml(
    payload.overnightAndWeekendsHoldingArabic || ""
  );

  const copyTradingAllowedRules = lexicalToHtml(
    payload.copyTradingAllowedRules || ""
  );
  const copyTradingAllowedRulesArabic = lexicalToHtml(
    payload.copyTradingAllowedRulesArabic || ""
  );

  const copyTradingNotAllowedRules = lexicalToHtml(
    payload.copyTradingNotAllowedRules || ""
  );
  const copyTradingNotAllowedRulesArabic = lexicalToHtml(
    payload.copyTradingNotAllowedRulesArabic || ""
  );

  const expertsAllowedRules = lexicalToHtml(payload.expertsAllowedRules || "");
  const expertsAllowedRulesArabic = lexicalToHtml(
    payload.expertsAllowedRulesArabic || ""
  );

  const expertsNotAllowedRules = lexicalToHtml(
    payload.expertsNotAllowedRules || ""
  );
  const expertsNotAllowedRulesArabic = lexicalToHtml(
    payload.expertsNotAllowedRulesArabic || ""
  );

  const riskManagement = lexicalToHtml(payload.riskManagement || "");
  const riskManagementArabic = lexicalToHtml(
    payload.riskManagementArabic || ""
  );

  const vpnVps = lexicalToHtml(payload.vpnVps || "");
  const vpnVpsArabic = lexicalToHtml(payload.vpnVpsArabic || "");

  const profitShare = lexicalToHtml(payload.profitShare || "");
  const profitShareArabic = lexicalToHtml(payload.profitShareArabic || "");

  const inactivityRules = lexicalToHtml(payload.inactivityRules || "");
  const inactivityRulesArabic = lexicalToHtml(
    payload.inactivityRulesArabic || ""
  );

  const prohibitedStrategies = lexicalToHtml(
    payload.prohibitedStrategies || ""
  );
  const prohibitedStrategiesArabic = lexicalToHtml(
    payload.prohibitedStrategiesArabic || ""
  );

  const scaleupPlans = payload.scaleupPlans?.map((plan) => ({
    ...plan,
    rules: lexicalToHtml(plan.rules || ""),
    rulesArabic: lexicalToHtml(plan.rulesArabic || ""),
  }));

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
      payoutPolicy,
      consistencyRules,
      allocationRules,
      newsTradingAllowedRules,
      newsTradingNotAllowedRules,
      overnightAndWeekendsHolding,
      copyTradingAllowedRules,
      copyTradingNotAllowedRules,
      expertsAllowedRules,
      expertsNotAllowedRules,
      riskManagement,
      vpnVps,
      profitShare,
      inactivityRules,
      prohibitedStrategies,
      scaleupPlans,

      payoutPolicyArabic,
      consistencyRulesArabic,
      allocationRulesArabic,
      newsTradingAllowedRulesArabic,
      newsTradingNotAllowedRulesArabic,
      overnightAndWeekendsHoldingArabic,
      copyTradingAllowedRulesArabic,
      copyTradingNotAllowedRulesArabic,
      expertsAllowedRulesArabic,
      expertsNotAllowedRulesArabic,
      riskManagementArabic,
      vpnVpsArabic,
      profitShareArabic,
      inactivityRulesArabic,
      prohibitedStrategiesArabic,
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
  if (logoFile)
    payload.logoUrl = await replaceInCloudStorage(
      existedFirm.logoUrl,
      logoFile
    );

  // Generate slug if title changed
  if (payload.title && payload.title !== existedFirm.title) {
    payload.slug = await generatePropFirmSlug(payload.title);
  }
  if (payload.payoutPolicy) {
    payload.payoutPolicy = lexicalToHtml(payload.payoutPolicy);
  }
  if (payload.consistencyRules) {
    payload.consistencyRules = lexicalToHtml(payload.consistencyRules);
  }

  if (payload.allocationRules) {
    payload.allocationRules = lexicalToHtml(payload.allocationRules);
  }
  if (payload.newsTradingAllowedRules) {
    payload.newsTradingAllowedRules = lexicalToHtml(
      payload.newsTradingAllowedRules
    );
  }
  if (payload.newsTradingNotAllowedRules) {
    payload.newsTradingNotAllowedRules = lexicalToHtml(
      payload.newsTradingNotAllowedRules
    );
  }
  if (payload.overnightAndWeekendsHolding) {
    payload.overnightAndWeekendsHolding = lexicalToHtml(
      payload.overnightAndWeekendsHolding
    );
  }
  if (payload.copyTradingAllowedRules) {
    payload.copyTradingAllowedRules = lexicalToHtml(
      payload.copyTradingAllowedRules
    );
  }
  if (payload.copyTradingNotAllowedRules) {
    payload.copyTradingNotAllowedRules = lexicalToHtml(
      payload.copyTradingNotAllowedRules
    );
  }
  if (payload.expertsAllowedRules) {
    payload.expertsAllowedRules = lexicalToHtml(payload.expertsAllowedRules);
  }
  if (payload.expertsNotAllowedRules) {
    payload.expertsNotAllowedRules = lexicalToHtml(
      payload.expertsNotAllowedRules
    );
  }
  if (payload.riskManagement) {
    payload.riskManagement = lexicalToHtml(payload.riskManagement);
  }
  if (payload.vpnVps) {
    payload.vpnVps = lexicalToHtml(payload.vpnVps);
  }
  if (payload.profitShare) {
    payload.profitShare = lexicalToHtml(payload.profitShare);
  }
  if (payload.inactivityRules) {
    payload.inactivityRules = lexicalToHtml(payload.inactivityRules);
  }
  if (payload.prohibitedStrategies) {
    payload.prohibitedStrategies = lexicalToHtml(payload.prohibitedStrategies);
  }

  if (payload.payoutPolicyArabic) {
    payload.payoutPolicyArabic = lexicalToHtml(payload.payoutPolicyArabic);
  }
  if (payload.consistencyRulesArabic) {
    payload.consistencyRulesArabic = lexicalToHtml(
      payload.consistencyRulesArabic
    );
  }
  if (payload.allocationRulesArabic) {
    payload.allocationRulesArabic = lexicalToHtml(
      payload.allocationRulesArabic
    );
  }
  if (payload.newsTradingAllowedRulesArabic) {
    payload.newsTradingAllowedRulesArabic = lexicalToHtml(
      payload.newsTradingAllowedRulesArabic
    );
  }
  if (payload.newsTradingNotAllowedRulesArabic) {
    payload.newsTradingNotAllowedRulesArabic = lexicalToHtml(
      payload.newsTradingNotAllowedRulesArabic
    );
  }
  if (payload.overnightAndWeekendsHoldingArabic) {
    payload.overnightAndWeekendsHoldingArabic = lexicalToHtml(
      payload.overnightAndWeekendsHoldingArabic
    );
  }
  if (payload.copyTradingAllowedRulesArabic) {
    payload.copyTradingAllowedRulesArabic = lexicalToHtml(
      payload.copyTradingAllowedRulesArabic
    );
  }
  if (payload.copyTradingNotAllowedRulesArabic) {
    payload.copyTradingNotAllowedRulesArabic = lexicalToHtml(
      payload.copyTradingNotAllowedRulesArabic
    );
  }
  if (payload.expertsAllowedRulesArabic) {
    payload.expertsAllowedRulesArabic = lexicalToHtml(
      payload.expertsAllowedRulesArabic
    );
  }
  if (payload.expertsNotAllowedRulesArabic) {
    payload.expertsNotAllowedRulesArabic = lexicalToHtml(
      payload.expertsNotAllowedRulesArabic
    );
  }
  if (payload.riskManagementArabic) {
    payload.riskManagementArabic = lexicalToHtml(payload.riskManagementArabic);
  }
  if (payload.vpnVpsArabic) {
    payload.vpnVpsArabic = lexicalToHtml(payload.vpnVpsArabic);
  }
  if (payload.profitShareArabic) {
    payload.profitShareArabic = lexicalToHtml(payload.profitShareArabic);
  }
  if (payload.inactivityRulesArabic) {
    payload.inactivityRulesArabic = lexicalToHtml(
      payload.inactivityRulesArabic
    );
  }
  if (payload.prohibitedStrategiesArabic) {
    payload.prohibitedStrategiesArabic = lexicalToHtml(
      payload.prohibitedStrategiesArabic
    );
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

  if (payload.scaleupPlans)
    data.scaleupPlans = payload.scaleupPlans.map((plan) => ({
      ...plan,
      rules: lexicalToHtml(plan.rules || ""),
      rulesArabic: lexicalToHtml(plan.rulesArabic || ""),
    }));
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
        firmType: true,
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

export const FirmService = {
  createFirm,
  getAllFirms,
  updatePropFirm,
  getSingleFirm,
  deleteFirm,
};
