import { injectable } from "inversify";
import { Op } from "sequelize";
import { IOpportunityRepository } from "../../../../core/interfaces/IOpportunityRepository";
import { Opportunity, OpportunityStage } from "../../../../core/entities/Opportunity";
import {
  OpportunityAttributes,
  OpportunityCreationAttributes,
  OpportunityModel,
} from "../models/OpportunityModel";
import { OpportunityStageChangeModel } from "../models/OpportunityStageChangeModel";

type OpportunityFilter = Partial<OpportunityAttributes>;

@injectable()
export class OpportunityRepository implements IOpportunityRepository {
  async create(opportunity: Opportunity): Promise<Opportunity> {
    const payload: OpportunityCreationAttributes = {
      idUser: opportunity.idUser,
      idEnterprise: opportunity.idEnterprise,
      idTeam: opportunity.idTeam ?? null,
      idAccount: opportunity.idAccount,
      description: opportunity.description,
      stage: opportunity.stage,
      estimatedValue: opportunity.estimatedValue,
      expectedCloseDate: opportunity.expectedCloseDate,
      updatedAt: new Date(),
    };

    const opportunityModel = await OpportunityModel.create(payload);
    return this.toEntity(opportunityModel);
  }

  async find(filters: OpportunityFilter): Promise<Opportunity[]> {
    const opportunityModels = await OpportunityModel.findAll({
      where: { ...filters },
    });
    return opportunityModels.map((model: OpportunityModel) => this.toEntity(model));
  }

  async findOpenOpportunities(): Promise<Opportunity[]> {
    const opportunityModels = await OpportunityModel.findAll({
      where: {
        stage: {
          [Op.notIn]: ["Venta", "No Venta"],
        },
      },
    });
    return opportunityModels.map((model: OpportunityModel) => this.toEntity(model));
  }

  async update(
    idOpportunity: string,
    opportunity: Opportunity
  ): Promise<Opportunity | null> {
    await OpportunityModel.update(
      {
        idTeam: opportunity.idTeam ?? null,
        idAccount: opportunity.idAccount,
        description: opportunity.description,
        stage: opportunity.stage,
        estimatedValue: opportunity.estimatedValue,
        expectedCloseDate: opportunity.expectedCloseDate,
        updatedAt: new Date(),
      },
      { where: { id: idOpportunity } }
    );

    const updatedOpportunityModel = await OpportunityModel.findByPk(idOpportunity);
    if (!updatedOpportunityModel) return null;
    return this.toEntity(updatedOpportunityModel);
  }

  async delete(idOpportunity: string): Promise<boolean> {
    const deleted = await OpportunityModel.destroy({ where: { id: idOpportunity } });
    return deleted > 0;
  }

  async deleteByAccountId(idAccount: string): Promise<number> {
    const deleted = await OpportunityModel.destroy({ where: { idAccount } });
    return deleted;
  }

  async getOpportunitiesByStageInDateRange(
    idEnterprise: string,
    stage: OpportunityStage,
    startDate: Date,
    endDate: Date
  ): Promise<Opportunity[]> {
    const stageChanges = await OpportunityStageChangeModel.findAll({
      attributes: [],
      where: {
        toStage: stage,
        changeDate: {
          [Op.between]: [startDate, endDate],
        },
      },
      include: [
        {
          model: OpportunityModel,
          as: "opportunity",
          required: true,
          where: { idEnterprise },
        },
      ],
    });

    const opportunitiesMap = new Map<string, OpportunityModel>();
    stageChanges.forEach((stageChange: OpportunityStageChangeModel) => {
      const opp = (stageChange as any).opportunity as OpportunityModel;
      if (opp) {
        opportunitiesMap.set(opp.id, opp);
      }
    });

    return Array.from(opportunitiesMap.values()).map((model) => this.toEntity(model));
  }

  private toEntity(model: OpportunityModel): Opportunity {
    return new Opportunity(
      model.id,
      model.idUser,
      model.idEnterprise,
      model.idTeam,
      model.idAccount,
      model.description,
      model.stage,
      Number(model.estimatedValue),
      model.expectedCloseDate,
      model.updatedAt
    );
  }
}


