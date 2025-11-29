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

const updateMyProfile = z.object({
  body: z
    .object({
      fullName: z.string().optional(),
      phoneNumber: z.string().optional(),
      location: z.string().optional(),
    })
    .strict(),
});

export const UsersValidation = {
  updateUserStatus,
  submitSurvey,
  updateMyProfile,
};

export type SubmitSurveyInput = z.infer<typeof submitSurvey>;
export type UpdateMyProfileInput = z.infer<typeof updateMyProfile>;
