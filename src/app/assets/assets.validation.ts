import z from "zod";

// -------------------- Create Asset --------------------
const createAsset = z.object({
  body: z
    .object({
      title: z.string().min(1, "Title is required"),
      description: z.string().optional(),
      // add other fields if needed
    })
    .strict(),
});

// -------------------- Update Asset --------------------
const updateAsset = z.object({
  params: z
    .object({
      assetId: z.uuid("Invalid asset ID"),
    })
    .strict(),
  body: z
    .object({
      title: z.string().min(1, "Title is required").optional(),
      description: z.string().optional(),
      // add other fields if needed
    })
    .strict(),
});

// -------------------- Delete Asset --------------------
const deleteAsset = z.object({
  params: z
    .object({
      assetId: z.uuid("Invalid asset ID"),
    })
    .strict(),
});

// -------------------- Get Single Asset --------------------
const getSingleAsset = z.object({
  params: z
    .object({
      assetId: z.uuid("Invalid asset ID"),
    })
    .strict(),
});

// -------------------- Export Validation --------------------
export const AssetsValidation = {
  createAsset,
  updateAsset,
  deleteAsset,
  getSingleAsset,
};

// -------------------- Types --------------------
export type CreateAssetInput = z.infer<typeof createAsset>;
export type UpdateAssetInput = z.infer<typeof updateAsset>;
export type DeleteAssetInput = z.infer<typeof deleteAsset>;
export type GetSingleAssetInput = z.infer<typeof getSingleAsset>;
