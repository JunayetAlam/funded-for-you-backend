import z from "zod";

const createNewTeamMember = z.object({
  body: z.object({}),
});

export const TeamMembersValidation = {};
