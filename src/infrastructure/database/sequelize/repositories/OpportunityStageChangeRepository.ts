import { injectable } from "inversify";
import { Op } from "sequelize";
import { IOpportunityStageChangeRepository } from "../../../../core/interfaces/IOpportunityStageChangeRepository";
import { OpportunityStageChange } from "../../../../core/entities/OpportunityStageChange";
import { OpportunityStageChangeModel } from "../models/OpportunityStageChangeModel";

type StageChangeFilter = Partial<{
  id: string;
  idOpportunity: string;
}>;

@injectable()
export class OpportunityStageChangeRepository
  implements IOpportunityStageChangeRepository
{
  async create(stageChange: OpportunityStageChange): Promise<OpportunityStageChange> {
    const model = await OpportunityStageChangeModel.create({
      idUser: stageChange.idUser,
      idOpportunity: stageChange.idOpportunity,
      fromStage: stageChange.fromStage,
      toStage: stageChange.toStage,
      description: stageChange.description,
      changeDate: stageChange.changeDate,
    });

    return this.toEntity(model);
  }

  async find(stageChangeFilters: StageChangeFilter): Promise<OpportunityStageChange[]> {
    const models = await OpportunityStageChangeModel.findAll({
      where: { ...stageChangeFilters },
      order: [["changeDate", "ASC"]],
    });
    return models.map((model: OpportunityStageChangeModel) => this.toEntity(model));
  }

  async findByStageAndDateRange(
    stage: string,
    startDate: Date,
    endDate: Date
  ): Promise<OpportunityStageChange[]> {
    const models = await OpportunityStageChangeModel.findAll({
      where: {
        toStage: stage,
        changeDate: {
          [Op.between]: [startDate, endDate],
        },
      },
    });
    return models.map((model: OpportunityStageChangeModel) => this.toEntity(model));
  }

  private toEntity(model: OpportunityStageChangeModel): OpportunityStageChange {
    return new OpportunityStageChange(
      model.id,
      model.idUser,
      model.idOpportunity,
      model.fromStage,
      model.toStage,
      model.description,
      model.changeDate
    );
  }
}


