import { Prisma, SaleStatus } from "@prisma/client";
import { prisma } from "../../database/prisma";
import { SaleResponseDto } from "./sale.type";

type TxClient = Prisma.TransactionClient;

type SaleItemCreateInput = {
  productId: string;
  quantity: number;
  unitPrice: Prisma.Decimal;
  subtotal: Prisma.Decimal;
};

type SaleUpdateInput = {
  status?: SaleStatus;
  soldAt?: Date;
  totalAmount?: Prisma.Decimal;
};

const saleSelect = {
  id: true,
  userId: true,
  totalAmount: true,
  status: true,
  soldAt: true,
  createdAt: true,
  updatedAt: true,
  items: {
    select: {
      id: true,
      saleId: true,
      productId: true,
      quantity: true,
      unitPrice: true,
      subtotal: true,
      createdAt: true,
      updatedAt: true,
    },
  },
} satisfies Prisma.SaleSelect;

export class SaleRepository {
  findAll(): Promise<SaleResponseDto[]> {
    return prisma.sale.findMany({
      select: saleSelect,
      orderBy: { createdAt: "desc" },
    }) as Promise<SaleResponseDto[]>;
  }

  findById(id: string, tx?: TxClient): Promise<SaleResponseDto | null> {
    const db = tx ?? prisma;
    return db.sale.findUnique({
      where: { id },
      select: saleSelect,
    }) as Promise<SaleResponseDto | null>;
  }

  findUserById(userId: string, tx?: TxClient): Promise<{ id: string } | null> {
    const db = tx ?? prisma;
    return db.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });
  }

  findProductsForUpdate(
    productIds: string[],
    tx: TxClient,
  ): Promise<Array<{ id: string; stock: number; price: Prisma.Decimal }>> {
    return tx.product.findMany({
      where: {
        id: { in: productIds },
        isActive: true,
      },
      select: {
        id: true,
        stock: true,
        price: true,
      },
    });
  }

  decrementProductStock(productId: string, quantity: number, tx: TxClient): Promise<number> {
    return tx.product
      .updateMany({
        where: {
          id: productId,
          isActive: true,
          stock: { gte: quantity },
        },
        data: {
          stock: { decrement: quantity },
        },
      })
      .then((result) => result.count);
  }

  incrementProductStock(productId: string, quantity: number, tx: TxClient): Promise<void> {
    return tx.product
      .update({
        where: { id: productId },
        data: {
          stock: { increment: quantity },
        },
        select: { id: true },
      })
      .then(() => undefined);
  }

  createSale(
    payload: {
      userId: string;
      soldAt?: Date;
      status?: SaleStatus;
      totalAmount: Prisma.Decimal;
      items: SaleItemCreateInput[];
    },
    tx: TxClient,
  ): Promise<SaleResponseDto> {
    return tx.sale.create({
      data: {
        userId: payload.userId,
        soldAt: payload.soldAt,
        status: payload.status,
        totalAmount: payload.totalAmount,
        items: {
          create: payload.items,
        },
      },
      select: saleSelect,
    }) as Promise<SaleResponseDto>;
  }

  updateSale(saleId: string, payload: SaleUpdateInput, tx: TxClient): Promise<SaleResponseDto> {
    return tx.sale.update({
      where: { id: saleId },
      data: {
        ...(payload.status ? { status: payload.status } : {}),
        ...(payload.soldAt ? { soldAt: payload.soldAt } : {}),
        ...(payload.totalAmount ? { totalAmount: payload.totalAmount } : {}),
      },
      select: saleSelect,
    }) as Promise<SaleResponseDto>;
  }

  replaceSaleItems(saleId: string, items: SaleItemCreateInput[], tx: TxClient): Promise<void> {
    return tx.saleItem
      .deleteMany({
        where: { saleId },
      })
      .then(() =>
        tx.saleItem.createMany({
          data: items.map((item) => ({
            saleId,
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            subtotal: item.subtotal,
          })),
        }),
      )
      .then(() => undefined);
  }

  deleteSale(saleId: string, tx: TxClient): Promise<void> {
    return tx.sale
      .delete({
        where: { id: saleId },
        select: { id: true },
      })
      .then(() => undefined);
  }
}
