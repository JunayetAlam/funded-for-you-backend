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

const updateChallenge = catchAsync(async (req, res) => {
    const data = req.body;
    if (data.req.firmId) {
        await prisma.firm.findUniqueOrThrow({ where: { id: data.req.firmId } });
    }
    const result = await prisma.challenge.update({ where: { id: data.id }, data });
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Challenge updated successfully',
        data: result
    });
});

const deleteChallenge = catchAsync(async (req, res) => {
    const data = req.body;
    const result = await prisma.challenge.update({ where: { id: data.id }, data: { isDeleted: true } });
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Challenge deleted successfully',
        data: result
    });
});



export const ChallengeService = {};
