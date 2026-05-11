import { UserRole } from "@prisma/client";
import { Router } from "express";
import { authenticate, authorize } from "../../common/middleware/auth.middleware";
import { validateRequest } from "../../common/middleware/validate-request.middleware";
import { SaleController } from "./sale.controller";
import { SaleRepository } from "./sale.repository";
import { SaleService } from "./sale.service";
import { createSaleBodySchema, saleIdParamSchema, updateSaleBodySchema } from "./sale.validation";

export const saleRouter = Router();

const saleRepository = new SaleRepository();
const saleService = new SaleService(saleRepository);
const saleController = new SaleController(saleService);

saleRouter.use(authenticate);

saleRouter.get("/", authorize(UserRole.ADMIN, UserRole.STAFF), saleController.getSales);
saleRouter.get("/:id", validateRequest({ params: saleIdParamSchema }), authorize(UserRole.ADMIN, UserRole.STAFF), saleController.getSaleById);
saleRouter.post("/", authorize(UserRole.ADMIN, UserRole.STAFF), validateRequest({ body: createSaleBodySchema }), saleController.createSale);
saleRouter.patch(
  "/:id",
  validateRequest({ params: saleIdParamSchema, body: updateSaleBodySchema }),
  authorize(UserRole.ADMIN, UserRole.STAFF),
  saleController.updateSale,
);
saleRouter.delete("/:id", validateRequest({ params: saleIdParamSchema }), authorize(UserRole.ADMIN), saleController.deleteSale);
