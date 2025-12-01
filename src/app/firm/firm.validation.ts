import { FirmTypeEnum, StepsEnum } from "@prisma/client";
import z from "zod";

const LeverageSchema = z.array(
  z.object({
    asset: z.string("Asset cannot be empty").min(1, "Asset cannot be empty"),
    instantLeverage: z
      .number("Instant leverage is required")
      .int("Instant leverage must be an integer")
      .min(0)
      .optional(),
    firstStepLeverage: z
      .number("First step leverage is required")
      .int("First step leverage must be an integer")
      .min(0)
      .optional(),
    secondStepLeverage: z
      .number("Second step leverage is required")
      .int("Second step leverage must be an integer")
      .min(0)
      .optional(),
    thirdStepLeverage: z
      .number("Third step leverage is required")
      .int("Third step leverage must be an integer")
      .min(0)
      .optional(),
  })
);

// Helper for string arrays with validation
const stringArray = (fieldName: string) =>
  z.array(
    z
      .string(`${fieldName} cannot be empty`)
      .min(1, `${fieldName} cannot be empty`)
  );

// Create Firm validation schema
const createFirm = z.object({
  body: z
    .object({
      firmType: z.enum(FirmTypeEnum),
      title: z.string("Title is required").min(1, "Title cannot be empty"),
      yearsInOperation: z
        .number("Years in operation is required")
        .int("Years in operation must be an integer")
        .min(0, "Years in operation cannot be negative"),
      dateEstablished: z.coerce.date().optional(),
      ceo: z
        .string("CEO name cannot be empty")
        .min(1, "CEO name cannot be empty")
        .optional(),
      hidden: z.boolean().optional(),
      brokers: stringArray("Broker"),
      platforms: stringArray("Platform"),
      paymentMethods: stringArray("Payment method"),
      payoutMethods: stringArray("Payout method"),
      restrictedCountries: stringArray("Restricted country"),
      countries: stringArray("Country"),
      typeOfInstruments: stringArray("Instrument type"),
      commissions: stringArray("Commission"),
      firmRules: stringArray("Firm rule"),
      offers: stringArray("Offer"),
      affiliateLink: z
        .string("Affiliate link cannot be empty")
        .min(1, "Affiliate link cannot be empty"),
      maxAllocation: z
        .number("Max allocation cannot be empty")
        .min(1, "Max allocation cannot be empty"),
      country: z
        .string("Country cannot be empty")
        .min(1, "Country cannot be empty"),
      programTypes: z.array(z.enum(StepsEnum)),
      leverage: LeverageSchema.default([]).optional(),
      offerPercentage: z.number().optional(),
      offerCode: z.string().optional(),
      isPopular: z.boolean().optional(),
    })
    .strict(),
});

// Update Firm validation schema
const updateFirm = z.object({
  params: z.object({
    firmId: z.string("Firm ID is required").min(1, "Firm ID cannot be empty"),
  }),
  body: z
    .object({
      title: z
        .string("Title cannot be empty")
        .min(1, "Title cannot be empty")
        .optional(),
      yearsInOperation: z
        .number()
        .int("Years in operation must be an integer")
        .min(0, "Years in operation cannot be negative")
        .optional(),
      dateEstablished: z.coerce.date().optional(),
      ceo: z
        .string("CEO name cannot be empty")
        .min(1, "CEO name cannot be empty")
        .optional(),
      hidden: z.boolean().optional(),
      assets: stringArray("Asset").optional(),
      brokers: stringArray("Broker").optional(),
      platforms: stringArray("Platform").optional(),
      paymentMethods: stringArray("Payment method").optional(),
      payoutMethods: stringArray("Payout method").optional(),
      restrictedCountries: stringArray("Restricted country").optional(),
      countries: stringArray("Country").optional(),
      typeOfInstruments: stringArray("Instrument type").optional(),
      commissions: stringArray("Commission").optional(),
      firmRules: stringArray("Firm rule").optional(),
      offers: stringArray("Offer").optional(),
      affiliateLink: z
        .string("Affiliate link cannot be empty")
        .min(1, "Affiliate link cannot be empty")
        .optional(),
      maxAllocation: z
        .number("Max allocation cannot be empty")
        .min(1, "Max allocation cannot be empty")
        .optional(),
      country: z
        .string("Country cannot be empty")
        .min(1, "Country cannot be empty")
        .optional(),
      programTypes: z.array(z.enum(StepsEnum)).optional(),
      offerPercentage: z.number().optional(),
      offerCode: z.string().optional(),
      isPopular: z.boolean().optional(),
    })
    .strict(),
});

// Delete Firm validation schema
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

// TypeScript types
export type CreateFirm = z.infer<typeof createFirm>;
export type UpdateFirm = z.infer<typeof updateFirm>;
export type DeleteFirm = z.infer<typeof deleteFirm>;
