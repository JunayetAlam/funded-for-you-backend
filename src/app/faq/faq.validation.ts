import z from "zod";

const createFAQ = z.object({
  body: z.object({
    question: z.string().min(5, "Question must be at least 5 characters long"),
    answer: z.string().min(5, "Answer must be at least 5 characters long"),
  }),
});

const getSingleFaq = z.object({
  params: z
    .object({
      faqId: z.uuid("Invalid FAQ ID"),
    })
    .strict(),
});

const updateFAQ = z.object({
  body: z
    .object({
      question: z
        .string()
        .min(5, "Question must be at least 5 characters long")
        .optional(),
      answer: z
        .string()
        .min(5, "Answer must be at least 5 characters long")
        .optional(),
    })
    .strict(),
});

const deleteFAQ = z.object({
  params: z.object({
    faqId: z.uuid("Invalid FAQ ID"),
  }),
});

export const FAQValidation = {
  createFAQ,
  updateFAQ,
  deleteFAQ,
  getSingleFaq,
};

export type CreateFAQInput = z.infer<typeof createFAQ>;
export type UpdateFAQInput = z.infer<typeof updateFAQ>;
