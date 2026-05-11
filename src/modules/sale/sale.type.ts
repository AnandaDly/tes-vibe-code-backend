import { SaleStatus } from "@prisma/client";
import { Prisma } from "@prisma/client";

export type SaleIdParam = {
  id: string;
};

export type SaleItemInput = {
  productId: string;
  quantity: number;
  unitPrice: number;
};

export type CreateSaleDto = {
  userId: string;
  soldAt?: Date;
  status?: SaleStatus;
  items: SaleItemInput[];
};

export type UpdateSaleDto = {
  soldAt?: Date;
  status?: SaleStatus;
  items?: SaleItemInput[];
};

export type SaleItemResponseDto = {
  id: string;
  saleId: string;
  productId: string;
  quantity: number;
  unitPrice: Prisma.Decimal;
  subtotal: Prisma.Decimal;
  createdAt: Date;
  updatedAt: Date;
};

export type SaleResponseDto = {
  id: string;
  userId: string;
  totalAmount: Prisma.Decimal;
  status: SaleStatus;
  soldAt: Date;
  createdAt: Date;
  updatedAt: Date;
  items: SaleItemResponseDto[];
};
