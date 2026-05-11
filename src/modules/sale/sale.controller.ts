import { Request, Response } from "express";
import { sendSuccess } from "../../common/utils/api-response";
import { CreateSaleDto, SaleIdParam, UpdateSaleDto } from "./sale.type";
import { SaleService } from "./sale.service";

export class SaleController {
  constructor(private readonly saleService: SaleService) {}

  getSales = async (_req: Request, res: Response): Promise<Response> => {
    const sales = await this.saleService.getSales();
    return sendSuccess(res, 200, "Sales retrieved successfully", sales);
  };

  getSaleById = async (req: Request<SaleIdParam>, res: Response): Promise<Response> => {
    const sale = await this.saleService.getSaleById(req.params.id);
    return sendSuccess(res, 200, "Sale retrieved successfully", sale);
  };

  createSale = async (
    req: Request<Record<string, never>, Record<string, never>, CreateSaleDto>,
    res: Response,
  ): Promise<Response> => {
    const sale = await this.saleService.createSale(req.body);
    return sendSuccess(res, 201, "Sale created successfully", sale);
  };

  updateSale = async (
    req: Request<SaleIdParam, Record<string, never>, UpdateSaleDto>,
    res: Response,
  ): Promise<Response> => {
    const sale = await this.saleService.updateSale(req.params.id, req.body);
    return sendSuccess(res, 200, "Sale updated successfully", sale);
  };

  deleteSale = async (req: Request<SaleIdParam>, res: Response): Promise<Response> => {
    await this.saleService.deleteSale(req.params.id);
    return sendSuccess(res, 200, "Sale deleted successfully", {});
  };
}
