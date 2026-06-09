import { Response } from 'express';
import { CartService } from './cart.service';
import { asyncHandler } from '../../utils/asyncHandler';
import { IAuthenticatedRequest } from '../auth/auth.types';

export class CartController {
  public static getCart = asyncHandler(async (req: IAuthenticatedRequest, res: Response) => {
    const userId = req.userId!;
    const cart = await CartService.getCart(userId);
    
    res.status(200).json({
      status: 'success',
      data: { cart }
    });
  });

  public static addToCart = asyncHandler(async (req: IAuthenticatedRequest, res: Response) => {
    const userId = req.userId!;
    const item = req.body;
    
    const cart = await CartService.addToCart(userId, item);
    
    res.status(200).json({
      status: 'success',
      data: { cart }
    });
  });

  public static updateQuantity = asyncHandler(async (req: IAuthenticatedRequest, res: Response) => {
    const userId = req.userId!;
    const { productId, size, quantity } = req.body;
    
    const cart = await CartService.updateQuantity(userId, productId, size, quantity);
    
    res.status(200).json({
      status: 'success',
      data: { cart }
    });
  });

  public static removeFromCart = asyncHandler(async (req: IAuthenticatedRequest, res: Response) => {
    const userId = req.userId!;
    const { productId, size } = req.params;
    
    const cart = await CartService.removeFromCart(userId, productId, size);
    
    res.status(200).json({
      status: 'success',
      data: { cart }
    });
  });

  public static clearCart = asyncHandler(async (req: IAuthenticatedRequest, res: Response) => {
    const userId = req.userId!;
    
    const cart = await CartService.clearCart(userId);
    
    res.status(200).json({
      status: 'success',
      data: { cart }
    });
  });
}
