import { OpportunityModel } from "./OpportunityModel";
import { OpportunityAttachmentModel } from "./OpportunityAttachmentModel";
import { OpportunityStageChangeModel } from "./OpportunityStageChangeModel";

export function setupAssociations(): void {
  OpportunityModel.hasMany(OpportunityAttachmentModel, {
    foreignKey: "idOpportunity",
    as: "attachments",
    onDelete: "CASCADE",
    hooks: true,
  });

  OpportunityAttachmentModel.belongsTo(OpportunityModel, {
    foreignKey: "idOpportunity",
    as: "opportunity",
  });

  OpportunityModel.hasMany(OpportunityStageChangeModel, {
    foreignKey: "idOpportunity",
    as: "stageChanges",
    onDelete: "CASCADE",
    hooks: true,
  });

  OpportunityStageChangeModel.belongsTo(OpportunityModel, {
    foreignKey: "idOpportunity",
    as: "opportunity",
  });
}


