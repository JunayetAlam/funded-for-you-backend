import { prisma } from '@/db';
import catchAsync from '@/utils/catchAsync';
import sendResponse from '@/utils/sendResponse';
import httpStatus from 'http-status';

const createChallenge = catchAsync(async (req, res) => {
    const data = req.body;
    await prisma.firm.findUniqueOrThrow({ where: { id: data.firmId } });
    const result = await prisma.challenge.create({ data });
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Challenge created successfully',
        data: result
    });
});



export const ChallengeService = {};
