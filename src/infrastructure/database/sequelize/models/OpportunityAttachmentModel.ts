import { DataTypes, Model } from "sequelize";
import { SequelizeConnection } from "../SequelizeConnection";

export interface OpportunityAttachmentAttributes {
  id: string;
  idUser: string;
  idOpportunity: string;
  originalName: string;
  s3Key: string;
  createdAt: Date;
}

export type OpportunityAttachmentCreationAttributes = Omit<
  OpportunityAttachmentAttributes,
  "id" | "createdAt"
> &
  Partial<Pick<OpportunityAttachmentAttributes, "id" | "createdAt">>;

export class OpportunityAttachmentModel
  extends Model<
    OpportunityAttachmentAttributes,
    OpportunityAttachmentCreationAttributes
  >
  implements OpportunityAttachmentAttributes
{
  public id!: string;
  public idUser!: string;
  public idOpportunity!: string;
  public originalName!: string;
  public s3Key!: string;
  public createdAt!: Date;
}

OpportunityAttachmentModel.init(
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
    originalName: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    s3Key: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize: SequelizeConnection.getInstance(),
    tableName: "OpportunityAttachments",
    timestamps: false,
  }
);


