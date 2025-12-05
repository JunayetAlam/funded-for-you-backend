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
  console.log(query);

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
      affiliateLink: true,
      title: true,
      logoUrl: true,
      slug: true,
      ceo: true,
      firmType: true,
      dateEstablished: true,
      offerPercentage: true,
      yearsInOperation: true,
      brokers: true,
      isPopular: true,
      platforms: true,
      typeOfInstruments: true,
      maxAllocation: true,
      country: true,
      offerCode: true,
      drawDowns: true,
      otherFeatures: true,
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
    assets: firm?.leverages?.map((lev: any) => lev.assets),
  }));

  return { data: formattedData, meta };
};

const createFirm = async (
  payload: CreateFirm["body"] & { logoUrl?: string },
  logoFile: Express.Multer.File
) => {
  payload.logoUrl = await uploadToCloudStorage(logoFile);

  const slug = await generatePropFirmSlug(payload.title);
  const payoutPolicy = lexicalToHtml(payload.payoutPolicy);
  const firmRules = lexicalToHtml(payload.firmRules);
  const consistencyRules = lexicalToHtml(payload.consistencyRules);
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
      firmRules,
      consistencyRules,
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
    where: { id: firmId },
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
  if (payload.firmRules) {
    payload.firmRules = lexicalToHtml(payload.firmRules);
  }
  if (payload.consistencyRules) {
    payload.consistencyRules = lexicalToHtml(payload.consistencyRules);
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
  // Build update data
  const data: any = {
    title: payload.title,
    yearsInOperation: payload.yearsInOperation,
    dateEstablished: payload.dateEstablished,
    ceo: payload.ceo,
    hidden: payload.hidden,
    logoUrl: payload.logoUrl,
    affiliateLink: payload.affiliateLink,
    slug: payload.slug,
    restrictedCountries: payload.restrictedCountries,
    countries: payload.countries,
    typeOfInstruments: payload.typeOfInstruments,
  };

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

  if (payload.assets)
    data.leverages = {
      createMany: payload.assets.map((assets) => ({ assets: assets })),
    };

  // Perform update
  const updatedFirm = await prisma.firm.update({
    where: { id: firmId },
    data,
  });

  return updatedFirm;
};

const getSingleFirm = async (firmId: string) => {
  const firm = await prisma.firm.findFirst({
    where: {
      OR: [{ id: firmId }, { slug: firmId }],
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
      brokers: true,
      platforms: true,
      payoutMethods: true,
      offerPercentage: true,
      typeOfInstruments: true,
      countries: true,
      leverages: true,
      maxAllocation: true,
      country: true,
      firmRules: true,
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
      offers: {
        where: {
          isDeleted: false,
        },
        orderBy: {
          createdAt: "desc",
        },
      },
      _count: {
        select: {
          challenges: {
            where: {
              isDeleted: false,
            },
          },
          announcements: true,
        },
      },
    },
  });

  if (!firm) throw new AppError(httpStatus.NOT_FOUND, "Firm not found");

  const formattedData = {
    ...firm,
    count: {
      challenges: firm._count.challenges,
      announcements: firm._count.announcements,
      offers: firm.offers.length,
    },
    _count: undefined,
  };

  return formattedData;
};

export const FirmService = {
  createFirm,
  getAllFirms,
  updatePropFirm,
  getSingleFirm,
};
