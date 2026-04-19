import { Request, Response, NextFunction } from 'express';
import { menuService } from './menu.service';
import { AppError } from '../../middleware/errorHandler';

export async function getMenuByCategories(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await menuService.getMenuByCategories();
    res.json(data);
  } catch (e) {
    next(e);
  }
}

export async function getMenuItem(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const item = await menuService.getItemById(req.params.id);
    if (!item) {
      next({ statusCode: 404, code: 'NOT_FOUND', message: 'Menu item not found' } as AppError);
      return;
    }
    res.json(item);
  } catch (e) {
    next(e);
  }
}

export async function listMenu(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const query = req.query as {
      search?: string;
      categoryId?: string;
      minPrice?: string;
      maxPrice?: string;
      tags?: string | string[];
    };
    const tags =
      query.tags == null
        ? undefined
        : Array.isArray(query.tags)
          ? query.tags
          : typeof query.tags === 'string'
            ? query.tags.split(',').map((t) => t.trim()).filter(Boolean)
            : undefined;
    const minPrice = query.minPrice != null ? parseFloat(query.minPrice) : undefined;
    const maxPrice = query.maxPrice != null ? parseFloat(query.maxPrice) : undefined;
    const data = await menuService.listFiltered({
      search: query.search,
      categoryId: query.categoryId,
      minPrice: Number.isFinite(minPrice) ? minPrice : undefined,
      maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
      tags: tags?.length ? tags : undefined,
    });
    res.json(data);
  } catch (e) {
    next(e);
  }
}
