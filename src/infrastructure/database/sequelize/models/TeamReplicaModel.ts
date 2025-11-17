import { DataTypes, Model } from "sequelize";
import { SequelizeConnection } from "../SequelizeConnection";

export interface TeamReplicaAttributes {
  id: string;
  idEnterprise: string;
  idUser: string;
  name: string;
  description: string;
  version: number;
  updatedAt: Date;
}

export type TeamReplicaCreationAttributes = Omit<
  TeamReplicaAttributes,
  "version" | "updatedAt"
> &
  Partial<Pick<TeamReplicaAttributes, "version" | "updatedAt">>;

export class TeamReplicaModel
  extends Model<TeamReplicaAttributes, TeamReplicaCreationAttributes>
  implements TeamReplicaAttributes
{
  public id!: string;
  public idEnterprise!: string;
  public idUser!: string;
  public name!: string;
  public description!: string;
  public version!: number;
  public updatedAt!: Date;
}

TeamReplicaModel.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
    },
    idEnterprise: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    idUser: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    description: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    version: {
      type: DataTypes.BIGINT,
      allowNull: false,
      defaultValue: 0,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize: SequelizeConnection.getInstance(),
    tableName: "TeamReplicas",
    timestamps: false,
  }
);


