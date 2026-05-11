import { Prisma } from "@prisma/client";
import { AppError } from "../../common/errors/app-error";
import { prisma } from "../../database/prisma";
import { CreateSaleDto, SaleItemInput, SaleResponseDto, UpdateSaleDto } from "./sale.type";
import { SaleRepository } from "./sale.repository";

type ComputedSaleItem = {
  productId: string;
  quantity: number;
  unitPrice: Prisma.Decimal;
  subtotal: Prisma.Decimal;
};

export class SaleService {
  constructor(private readonly saleRepository: SaleRepository) {}

  async getSales(): Promise<SaleResponseDto[]> {
    return this.saleRepository.findAll();
  }

  async getSaleById(id: string): Promise<SaleResponseDto> {
    const sale = await this.saleRepository.findById(id);
    if (!sale) {
      throw new AppError(404, "Sale not found");
    }

    return sale;
  }

  async createSale(payload: CreateSaleDto): Promise<SaleResponseDto> {
    return prisma.$transaction(
      async (tx) => {
        const user = await this.saleRepository.findUserById(payload.userId, tx);
        if (!user) {
          throw new AppError(404, "User not found");
        }

        const normalizedItems = this.normalizeItems(payload.items);
        await this.ensureProductsAndStock(normalizedItems, tx);
        await this.decrementStocks(normalizedItems, tx);

        const totalAmount = this.calculateTotalAmount(normalizedItems);

        return this.saleRepository.createSale(
          {
            userId: payload.userId,
            soldAt: payload.soldAt,
            status: payload.status,
            totalAmount,
            items: normalizedItems,
          },
          tx,
        );
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );
  }

  async updateSale(saleId: string, payload: UpdateSaleDto): Promise<SaleResponseDto> {
    return prisma.$transaction(
      async (tx) => {
        const existingSale = await this.saleRepository.findById(saleId, tx);
        if (!existingSale) {
          throw new AppError(404, "Sale not found");
        }

        if (existingSale.status === "CANCELLED" && payload.status && payload.status !== "CANCELLED") {
          throw new AppError(400, "Cancelled sale cannot be reopened");
        }

        if (existingSale.status === "CANCELLED" && payload.items) {
          throw new AppError(400, "Cannot modify items of cancelled sale");
        }

        if (!payload.items && payload.status === "CANCELLED" && existingSale.status !== "CANCELLED") {
          for (const item of existingSale.items) {
            await this.saleRepository.incrementProductStock(item.productId, item.quantity, tx);
          }
        }

        if (!payload.items) {
          return this.saleRepository.updateSale(
            saleId,
            {
              status: payload.status,
              soldAt: payload.soldAt,
            },
            tx,
          );
        }

        if (existingSale.status === "CANCELLED") {
          throw new AppError(400, "Cannot modify items of cancelled sale");
        }

        for (const item of existingSale.items) {
          await this.saleRepository.incrementProductStock(item.productId, item.quantity, tx);
        }

        const normalizedItems = this.normalizeItems(payload.items);
        await this.ensureProductsAndStock(normalizedItems, tx);
        await this.decrementStocks(normalizedItems, tx);
        await this.saleRepository.replaceSaleItems(saleId, normalizedItems, tx);

        const totalAmount = this.calculateTotalAmount(normalizedItems);

        return this.saleRepository.updateSale(
          saleId,
          {
            status: payload.status,
            soldAt: payload.soldAt,
            totalAmount,
          },
          tx,
        );
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );
  }

  async deleteSale(saleId: string): Promise<void> {
    await prisma.$transaction(
      async (tx) => {
        const existingSale = await this.saleRepository.findById(saleId, tx);
        if (!existingSale) {
          throw new AppError(404, "Sale not found");
        }

        if (existingSale.status !== "CANCELLED") {
          for (const item of existingSale.items) {
            await this.saleRepository.incrementProductStock(item.productId, item.quantity, tx);
          }
        }

        await this.saleRepository.deleteSale(saleId, tx);
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );
  }

  private normalizeItems(items: SaleItemInput[]): ComputedSaleItem[] {
    const grouped = new Map<string, { quantity: number; unitPrice: Prisma.Decimal }>();

    for (const item of items) {
      const unitPrice = new Prisma.Decimal(item.unitPrice);
      const existing = grouped.get(item.productId);

      if (!existing) {
        grouped.set(item.productId, {
          quantity: item.quantity,
          unitPrice,
        });
        continue;
      }

      if (!existing.unitPrice.equals(unitPrice)) {
        throw new AppError(400, "Each product must use the same unitPrice in one sale");
      }

      existing.quantity += item.quantity;
    }

    return Array.from(grouped.entries()).map(([productId, value]) => ({
      productId,
      quantity: value.quantity,
      unitPrice: value.unitPrice,
      subtotal: value.unitPrice.mul(value.quantity),
    }));
  }

  private calculateTotalAmount(items: ComputedSaleItem[]): Prisma.Decimal {
    return items.reduce((total, item) => total.add(item.subtotal), new Prisma.Decimal(0));
  }

  private async ensureProductsAndStock(
    items: ComputedSaleItem[],
    tx: Prisma.TransactionClient,
  ): Promise<void> {
    const products = await this.saleRepository.findProductsForUpdate(
      items.map((item) => item.productId),
      tx,
    );

    const productMap = new Map(products.map((product) => [product.id, product]));

    for (const item of items) {
      const product = productMap.get(item.productId);
      if (!product) {
        throw new AppError(404, `Product ${item.productId} not found or inactive`);
      }

      if (product.stock < item.quantity) {
        throw new AppError(409, `Insufficient stock for product ${item.productId}`);
      }

      if (!product.price.equals(item.unitPrice)) {
        throw new AppError(400, `Unit price mismatch for product ${item.productId}`);
      }
    }
  }

  private async decrementStocks(items: ComputedSaleItem[], tx: Prisma.TransactionClient): Promise<void> {
    for (const item of items) {
      const updatedCount = await this.saleRepository.decrementProductStock(item.productId, item.quantity, tx);
      if (updatedCount === 0) {
        throw new AppError(409, `Insufficient stock for product ${item.productId}`);
      }
    }
  }
}
