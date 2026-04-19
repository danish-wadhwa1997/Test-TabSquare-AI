import { Router } from 'express';
import * as menuController from './menu.controller';

export const menuRouter = Router();

menuRouter.get('/', menuController.getMenuByCategories);
menuRouter.get('/search', menuController.listMenu);
menuRouter.get('/:id', menuController.getMenuItem);
