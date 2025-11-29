import { prisma } from "@/db";
import QueryBuilder from "@/helpers/prisma/query-builder";
import { uploadToCloudStorage } from "@/lib/uploadFileToStorage";
import { CreateAnnouncementInput } from "./announcements.validation";

const getAllAnnouncementsForFirm = async (firmId: string, query: any) => {
  query.firmId = firmId;

  const announcementQuery = new QueryBuilder(prisma.announcements, query);

  const { data, meta } = await announcementQuery
    .search(["title", "description"])
    .filter()
    .sort()
    .paginate()
    .execute();

  return {
    announcements: data,
    meta,
  };
};

const createAnnouncement = async (
  payload: CreateAnnouncementInput["body"] & { thumbnailUrl: string },
  thumbnailFile: Express.Multer.File
) => {
  payload.thumbnailUrl = await uploadToCloudStorage(thumbnailFile);

  const announcement = await prisma.announcements.create({
    data: {
      ...payload,
    },
  });

  return { announcement };
};

export const AnnouncementsService = {
  createAnnouncement,
  getAllAnnouncementsForFirm,
};
