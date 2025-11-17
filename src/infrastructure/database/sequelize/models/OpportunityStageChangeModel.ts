import { DataTypes, Model } from "sequelize";
import { SequelizeConnection } from "../SequelizeConnection";
import { OpportunityStage } from "../../../../core/entities/Opportunity";

export interface OpportunityStageChangeAttributes {
  id: string;
  idUser: string;
  idOpportunity: string;
  fromStage: OpportunityStage | null;
  toStage: OpportunityStage;
  description: string;
  changeDate: Date;
}

export type OpportunityStageChangeCreationAttributes = Omit<
  OpportunityStageChangeAttributes,
  "id"
> &
  Partial<Pick<OpportunityStageChangeAttributes, "id">>;

export class OpportunityStageChangeModel
  extends Model<
    OpportunityStageChangeAttributes,
    OpportunityStageChangeCreationAttributes
  >
  implements OpportunityStageChangeAttributes
{
  public id!: string;
  public idUser!: string;
  public idOpportunity!: string;
  public fromStage!: OpportunityStage | null;
  public toStage!: OpportunityStage;
  public description!: string;
  public changeDate!: Date;
}

OpportunityStageChangeModel.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    idUser: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    idOpportunity: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    fromStage: {
      type: DataTypes.ENUM(
        "Preparación",
        "Presentación",
        "Negociación",
        "Venta",
        "No Venta"
      ),
      allowNull: true,
    },
    toStage: {
      type: DataTypes.ENUM(
        "Preparación",
        "Presentación",
        "Negociación",
        "Venta",
        "No Venta"
      ),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    changeDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    sequelize: SequelizeConnection.getInstance(),
    tableName: "OpportunityStageChanges",
    timestamps: false,
  }
);


