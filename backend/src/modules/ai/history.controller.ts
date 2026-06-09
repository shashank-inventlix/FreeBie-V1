import { Response } from 'express';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { IAuthenticatedRequest } from '../auth/auth.types';
import { VirtualTryOn } from '../../models/VirtualTryOn';

export class HistoryController {
  getHistory = asyncHandler(async (req: IAuthenticatedRequest, res: Response) => {
    const userId = req.userId!;

    // Fetch history, sorted by newest first
    const history = await VirtualTryOn.find({ userId })
      .sort({ createdAt: -1 })
      .populate('productId', 'title imageUrl brand price') // Optionally populate basic product info
      .lean();

    res.status(200).json(new ApiResponse(200, { history }, 'Try-on history fetched successfully.'));
  });
}

export const historyController = new HistoryController();
export default historyController;
