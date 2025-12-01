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
      commissions: {
        connect: payload.commissions.map((commissionId) => ({
          id: commissionId,
        })),
      },
      firmRules: {
        connect: payload.firmRules.map((ruleId) => ({ id: ruleId })),
      },
      offers: {
        connect: [],
      },
      leverages: {
        createMany: {
          data: (payload?.leverage ?? []).map((leverage) => ({
            assets: leverage.asset,
            firstStepLeverage: leverage.firstStepLeverage,
            secondStepLeverage: leverage.secondStepLeverage,
            thirdStepLeverage: leverage.thirdStepLeverage,
          })),
        },
      },
      logoUrl: payload.logoUrl || "",
      slug,
      affiliateLink: payload.affiliateLink || "",
      instrumentType: payload.typeOfInstruments,
    },
  });

  return firm;
};

const updatePropFirm = async (
  firmId: string,
  payload: UpdateFirm["body"] & { logoUrl?: string; slug?: string },
  logoFile?: Express.Multer.File
) => {
  const existedFirm = await prisma.firm.findUnique({ where: { id: firmId } });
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

  if (payload.commissions)
    data.commissions = {
      set: [],
      connect: payload.commissions.map((id) => ({ id })),
    };

  if (payload.firmRules)
    data.firmRules = {
      set: [],
      connect: payload.firmRules.map((id) => ({ id })),
    };

  if (payload.offers)
    data.offers = { set: [], connect: payload.offers.map((id) => ({ id })) };

  if (payload.assets)
    data.leverages = {
      create: payload.assets.map((asset) => ({ assets: asset })),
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
      commissions: true,
      instrumentType: true,
      privacyPolicy: true,
      firmType: true,
      offerCode: true,
      isPopular: true,
      restrictedCountries: true,
      spreads: true,
      programTypes: true,
      paymentMethods: true,
      offers: {
        where: {
          isDeleted: false,
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  const formattedData = {
    ...firm,
    assets: firm?.leverages?.map((lev: any) => lev.assets),
  };

  return formattedData;
};

export const FirmService = {
  createFirm,
  getAllFirms,
  updatePropFirm,
  getSingleFirm,
};
