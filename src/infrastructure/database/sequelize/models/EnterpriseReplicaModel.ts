import { DataTypes, Model } from "sequelize";
import { SequelizeConnection } from "../SequelizeConnection";

export interface EnterpriseReplicaAttributes {
  id: string;
  idUser: string;
  name: string;
  address: string;
  web_site: string;
  logo: string;
  version: number;
  updatedAt: Date;
}

export type EnterpriseReplicaCreationAttributes = Omit<
  EnterpriseReplicaAttributes,
  "version" | "updatedAt"
> &
  Partial<Pick<EnterpriseReplicaAttributes, "version" | "updatedAt">>;

export class EnterpriseReplicaModel
  extends Model<
    EnterpriseReplicaAttributes,
    EnterpriseReplicaCreationAttributes
  >
  implements EnterpriseReplicaAttributes
{
  public id!: string;
  public idUser!: string;
  public name!: string;
  public address!: string;
  public web_site!: string;
  public logo!: string;
  public version!: number;
  public updatedAt!: Date;
}

EnterpriseReplicaModel.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
    },
    idUser: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    address: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    web_site: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    logo: {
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
    tableName: "EnterpriseReplicas",
    timestamps: false,
  }
);


