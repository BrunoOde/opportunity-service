import { inject, injectable } from "inversify";
import TYPES from "../../../config/injector/types";
import { IOpportunityRepository } from "../../../core/interfaces/IOpportunityRepository";

export interface SalesCountByAccount {
  idAccount: string;
  salesCount: number;
}

@injectable()
export class GetSalesCountByAccount {
  constructor(
    @inject(TYPES.IOpportunityRepository)
    private opportunityRepository: IOpportunityRepository
  ) {}

  async execute(idEnterprise: string): Promise<SalesCountByAccount[]> {
    // Obtener todas las oportunidades con stage 'Venta' de la empresa
    const opportunities = await this.opportunityRepository.find({
      idEnterprise,
      stage: "Venta",
    });

    // Agrupar por idAccount y contar
    const countMap = new Map<string, number>();
    
    for (const opp of opportunities) {
      const currentCount = countMap.get(opp.idAccount) || 0;
      countMap.set(opp.idAccount, currentCount + 1);
    }

    // Convertir a array
    const result: SalesCountByAccount[] = [];
    countMap.forEach((salesCount, idAccount) => {
      result.push({ idAccount, salesCount });
    });

    // Ordenar por salesCount descendente
    result.sort((a, b) => b.salesCount - a.salesCount);

    return result;
  }
}
