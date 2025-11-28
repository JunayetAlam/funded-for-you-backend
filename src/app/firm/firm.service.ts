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
  const firmQuery = new QueryBuilder(prisma.firm, query);

  const { data, meta } = await firmQuery
    .search(["id", "name", "fullName", "email"])
    .customFields({
      id: true,
      affiliateLink: true,
      title: true,
      logoUrl: true,
      slug: true,
      ceo: true,
      dateEstablished: true,
      yearsInOperation: true,
      offers: true,
      brokers: true,
      platforms: true,
      assets: true,
      paymentMethods: true,
      payoutMethods: true,
      typeOfInstruments: true,
      countries: true,
    })
    .paginate()
    .execute();

  return { data, meta };
};

const createFirm = async (
  payload: CreateFirm["body"] & { logoUrl?: string },
  logoFile: Express.Multer.File
) => {
  // UPLOAD LOGO FILE TO CLOUD STORAGE
  payload.logoUrl = await uploadToCloudStorage(logoFile);

  const slug = await generatePropFirmSlug(payload.title);

  await prisma.firm.create({
    data: {
      title: payload.title,
      yearsInOperation: payload.yearsInOperation,
      dateEstablished: payload.dateEstablished,
      ceo: payload.ceo,
      hidden: payload.hidden,
      assets: {
        connect: [...payload.assets.map((assetId) => ({ id: assetId }))],
      },
      brokers: {
        connect: [...payload.brokers.map((brokerId) => ({ id: brokerId }))],
      },
      platforms: {
        connect: [
          ...payload.platforms.map((platformId) => ({ id: platformId })),
        ],
      },
      paymentMethods: {
        connect: [...payload.paymentMethods.map((pmId) => ({ id: pmId }))],
      },
      payoutMethods: {
        connect: [
          ...payload.payoutMethods.map((payoutMethodId) => ({
            id: payoutMethodId,
          })),
        ],
      },
      restrictedCountries: {
        connect: [
          ...payload.restrictedCountries.map((countryId) => ({
            id: countryId,
          })),
        ],
      },
      countries: {
        connect: [...payload.countries.map((countryId) => ({ id: countryId }))],
      },
      typeOfInstruments: {
        connect: [
          ...payload.typeOfInstruments.map((instrumentId) => ({
            id: instrumentId,
          })),
        ],
      },
      commissions: {
        connect: [
          ...payload.commissions.map((commissionId) => ({ id: commissionId })),
        ],
      },
      firmRules: {
        connect: [...payload.firmRules.map((ruleId) => ({ id: ruleId }))],
      },
      offers: {
        connect: [...payload.offers.map((offerId) => ({ id: offerId }))],
      },
      logoUrl: payload.logoUrl,
      affiliateLink: payload.affiliateLink,
      slug,
    },
  });
};

const updatePropFirm = async (
  firmId: string,
  payload: UpdateFirm["body"] & { logoUrl?: string; slug?: string },
  logoFile: Express.Multer.File | undefined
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

  // Define all many-to-many fields that need set + connect
  const manyToManyFields: Record<string, string[] | undefined> = {
    assets: payload.assets,
    brokers: payload.brokers,
    platforms: payload.platforms,
    paymentMethods: payload.paymentMethods,
    payoutMethods: payload.payoutMethods,
    restrictedCountries: payload.restrictedCountries,
    countries: payload.countries,
    typeOfInstruments: payload.typeOfInstruments,
    commissions: payload.commissions,
    firmRules: payload.firmRules,
    offers: payload.offers,
  };

  // Build Prisma relational update object dynamically
  const relationalData: Record<string, any> = {};
  for (const [field, ids] of Object.entries(manyToManyFields)) {
    if (ids) {
      relationalData[field] = {
        set: [], // disconnect all existing
        connect: ids.map((id) => ({ id })),
      };
    }
  }

  // Build scalar update object dynamically (only update if value exists)
  const scalarFields: Record<string, any> = {};
  if (payload.title) scalarFields.title = payload.title;
  if (payload.yearsInOperation !== undefined)
    scalarFields.yearsInOperation = payload.yearsInOperation;
  if (payload.dateEstablished)
    scalarFields.dateEstablished = payload.dateEstablished;
  if (payload.ceo !== undefined) scalarFields.ceo = payload.ceo;
  if (payload.hidden !== undefined) scalarFields.hidden = payload.hidden;
  if (payload.logoUrl) scalarFields.logoUrl = payload.logoUrl;
  if (payload.affiliateLink) scalarFields.affiliateLink = payload.affiliateLink;
  if (payload.slug) scalarFields.slug = payload.slug;

  // Update the firm
  await prisma.firm.update({
    where: { id: firmId },
    data: {
      ...scalarFields,
      ...relationalData,
    },
  });
};

export const FirmService = {
  createFirm,
  getAllFirms,
  updatePropFirm,
};
