import { FirmTypeEnum, StepsEnum } from "@prisma/client";
import z from "zod";

const LeverageSchema = z.array(
  z.object({
    id: z.string().optional(),
    assets: z.string().min(1),
    instantMin: z.number().int().min(0).optional(),
    instantLimit: z.number().int().min(0).optional(),

    step1Min: z.number().int().min(0).optional(),
    step1Limit: z.number().int().min(0).optional(),

    step2Min: z.number().int().min(0).optional(),
    step2Limit: z.number().int().min(0).optional(),

    step3Min: z.number().int().min(0).optional(),
    step3Limit: z.number().int().min(0).optional(),

    step4Min: z.number().int().min(0).optional(),
    step4Limit: z.number().int().min(0).optional(),
    commission: z.string().optional(),
  })
);

const stringArray = () => z.array(z.string().min(1));

const createFirm = z.object({
  body: z
    .object({
      firmType: z.enum(FirmTypeEnum),
      title: z.string().min(1),
      yearsInOperation: z.number().int().min(0),
      dateEstablished: z.coerce.date().optional(),
      ceo: z.string().min(1).optional(),
      hidden: z.boolean().optional(),
      brokers: stringArray(),
      platforms: stringArray(),
      paymentMethods: stringArray(),
      payoutMethods: stringArray(),
      restrictedCountries: stringArray(),
      countries: stringArray(),
      typeOfInstruments: stringArray(),
      firmRules: z.string(),
      payoutPolicy: z.string(),
      consistencyRules: z.string(),
      affiliateLink: z.string().min(1),
      maxAllocation: z.number().min(1),
      country: z.string().min(1),
      programTypes: z.array(z.enum(StepsEnum)),
      leverages: LeverageSchema.default([]).optional(),
      drawDowns: stringArray().optional(),
      otherFeatures: stringArray().optional(),
      offerPercentage: z.number().optional(),
      offerCode: z.string().optional(),
      isPopular: z.boolean().optional(),
    })
    .strict(),
});

const updateFirm = z.object({
  params: z.object({
    firmId: z.string().min(1),
  }),
  body: z
    .object({
      title: z.string().min(1).optional(),
      yearsInOperation: z.number().int().min(0).optional(),
      dateEstablished: z.coerce.date().optional(),
      ceo: z.string().min(1).optional(),
      hidden: z.boolean().optional(),
      assets: stringArray().optional(),
      brokers: stringArray().optional(),
      platforms: stringArray().optional(),
      paymentMethods: stringArray().optional(),
      payoutMethods: stringArray().optional(),
      restrictedCountries: stringArray().optional(),
      countries: stringArray().optional(),
      typeOfInstruments: stringArray().optional(),
      firmRules: z.string(),
      payoutPolicy: z.string(),
      drawDowns: stringArray().optional(),
      otherFeatures: stringArray().optional(),
      leverages: LeverageSchema.optional(),
      consistencyRules: z.string(),
      affiliateLink: z.string().min(1).optional(),
      maxAllocation: z.number().min(1).optional(),
      country: z.string().min(1).optional(),
      programTypes: z.array(z.enum(StepsEnum)).optional(),
      offerPercentage: z.number().optional(),
      offerCode: z.string().optional(),
      isPopular: z.boolean().optional(),
    })
    .strict(),
});

const deleteFirm = z.object({
  body: z
    .object({
      id: z.string(),
    })
    .strict(),
});

export const FirmValidation = {
  createFirm,
  updateFirm,
  deleteFirm,
};

export type CreateFirm = z.infer<typeof createFirm>;
export type UpdateFirm = z.infer<typeof updateFirm>;
export type DeleteFirm = z.infer<typeof deleteFirm>;
