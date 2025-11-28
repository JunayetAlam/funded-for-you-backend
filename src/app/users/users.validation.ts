import { UserStatus } from "@prisma/client";
import z from "zod";

const updateUserStatus = z.object({
  body: z
    .object({
      status: z.enum(UserStatus),
    })
    .strict(),
});

const submitSurvey = z.object({
  body: z
    .object({
      howDidYouHearUs: z.string().optional(),
      tradingExperience: z.string().optional(),
      assetsTraded: z.array(z.string()).optional(),
    })
    .strict(),
});

export const UsersValidation = { updateUserStatus, submitSurvey };

export type SubmitSurveyInput = z.infer<typeof submitSurvey>;
