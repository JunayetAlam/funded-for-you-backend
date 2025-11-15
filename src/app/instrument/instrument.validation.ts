import z from "zod";

// -------------------- Create Instrument --------------------
const createInstrument = z.object({
  body: z
    .object({
      title: z.string().min(1, "Title is required"),
      description: z.string().optional(),
      // add other fields if needed
    })
    .strict(),
});

// -------------------- Update Instrument --------------------
const updateInstrument = z.object({
  params: z
    .object({
      instrumentId: z.uuid("Invalid instrument ID"),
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

// -------------------- Delete Instrument --------------------
const deleteInstrument = z.object({
  params: z
    .object({
      instrumentId: z.uuid("Invalid instrument ID"),
    })
    .strict(),
});

// -------------------- Get Single Instrument --------------------
const getSingleInstrument = z.object({
  params: z
    .object({
      instrumentId: z.uuid("Invalid instrument ID"),
    })
    .strict(),
});

// -------------------- Export Validation --------------------
export const InstrumentsValidation = {
  createInstrument,
  updateInstrument,
  deleteInstrument,
  getSingleInstrument,
};

// -------------------- Types --------------------
export type CreateInstrumentInput = z.infer<typeof createInstrument>;
export type UpdateInstrumentInput = z.infer<typeof updateInstrument>;
export type DeleteInstrumentInput = z.infer<typeof deleteInstrument>;
export type GetSingleInstrumentInput = z.infer<typeof getSingleInstrument>;
