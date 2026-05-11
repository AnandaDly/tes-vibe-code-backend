import { SaleStatus } from "@prisma/client";
import { z } from "zod";

const saleItemSchema = z.object({
  productId: z.string().uuid("Invalid product id"),
  quantity: z
    .number({ error: "Quantity must be a number" })
    .int("Quantity must be an integer")
    .positive("Quantity must be greater than 0"),
  unitPrice: z.number({ error: "Unit price must be a number" }).positive("Unit price must be greater than 0"),
});

export const saleIdParamSchema = z.object({
  id: z.string().uuid("Invalid sale id"),
});

export const createSaleBodySchema = z.object({
  userId: z.string().uuid("Invalid user id"),
  soldAt: z.coerce.date().max(new Date(), "soldAt cannot be in the future").optional(),
  status: z.nativeEnum(SaleStatus).optional(),
  items: z.array(saleItemSchema).min(1, "Sale must have at least one item"),
});

export const updateSaleBodySchema = z
  .object({
    soldAt: z.coerce.date().max(new Date(), "soldAt cannot be in the future").optional(),
    status: z.nativeEnum(SaleStatus).optional(),
    items: z.array(saleItemSchema).min(1, "Items must contain at least one entry").optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
    path: ["body"],
  });
