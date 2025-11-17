export type OpportunityStage = 'Preparación' | 'Presentación' | 'Negociación' | 'Venta' | 'No Venta';

export class Opportunity {
  constructor(
    public id: string | null,
    public idUser: string,
    public idEnterprise: string,
    public idTeam: string | null,
    public idAccount: string,
    public description: string,
    public stage: OpportunityStage,
    public estimatedValue: number,
    public expectedCloseDate: Date,
    public updatedAt: Date | undefined = undefined
  ) { }
}

