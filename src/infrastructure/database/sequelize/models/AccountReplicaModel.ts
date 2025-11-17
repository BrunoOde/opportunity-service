import { DataTypes, Model } from "sequelize";
import { SequelizeConnection } from "../SequelizeConnection";

export interface AccountReplicaAttributes {
  id: string;
  idUser: string;
  idEnterprise: string;
  name: string;
  industry: string;
  address: string;
  quantityEmployees: number;
  webSite: string;
  isClient: boolean;
  version: number;
  updatedAt: Date;
}

export type AccountReplicaCreationAttributes = Omit<
  AccountReplicaAttributes,
  "version" | "updatedAt"
> &
  Partial<Pick<AccountReplicaAttributes, "version" | "updatedAt">>;

export class AccountReplicaModel
  extends Model<AccountReplicaAttributes, AccountReplicaCreationAttributes>
  implements AccountReplicaAttributes
{
  public id!: string;
  public idUser!: string;
  public idEnterprise!: string;
  public name!: string;
  public industry!: string;
  public address!: string;
  public quantityEmployees!: number;
  public webSite!: string;
  public isClient!: boolean;
  public version!: number;
  public updatedAt!: Date;
}

AccountReplicaModel.init(
  {
    id: {
      type: DataTypes.UUID,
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
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    industry: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    address: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    quantityEmployees: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    webSite: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    isClient: {
      type: DataTypes.BOOLEAN,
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
    tableName: "AccountReplicas",
    timestamps: false,
  }
);


