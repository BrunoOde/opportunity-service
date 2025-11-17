import { DataTypes, Model } from "sequelize";
import { SequelizeConnection } from "../SequelizeConnection";
import { OpportunityStage } from "../../../../core/entities/Opportunity";

export interface OpportunityAttributes {
  id: string;
  idUser: string;
  idEnterprise: string;
  idTeam: string | null;
  idAccount: string;
  description: string;
  stage: OpportunityStage;
  estimatedValue: number;
  expectedCloseDate: Date;
  updatedAt: Date;
}

export type OpportunityCreationAttributes = Omit<
  OpportunityAttributes,
  "id" | "updatedAt"
> &
  Partial<Pick<OpportunityAttributes, "id" | "updatedAt">>;

export class OpportunityModel
  extends Model<OpportunityAttributes, OpportunityCreationAttributes>
  implements OpportunityAttributes
{
  public id!: string;
  public idUser!: string;
  public idEnterprise!: string;
  public idTeam!: string | null;
  public idAccount!: string;
  public description!: string;
  public stage!: OpportunityStage;
  public estimatedValue!: number;
  public expectedCloseDate!: Date;
  public updatedAt!: Date;
}

OpportunityModel.init(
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
    idEnterprise: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    idTeam: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    idAccount: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    stage: {
      type: DataTypes.ENUM(
        "Preparación",
        "Presentación",
        "Negociación",
        "Venta",
        "No Venta"
      ),
      allowNull: false,
    },
    estimatedValue: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
    },
    expectedCloseDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize: SequelizeConnection.getInstance(),
    tableName: "Opportunities",
    timestamps: false,
  }
);


