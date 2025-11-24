import { DataTypes, Model } from "sequelize";
import { SequelizeConnection } from "../SequelizeConnection";

export interface UserReplicaAttributes {
  id: string;
  idEnterprise: string | null;
  idTeam: string | null;
  email: string;
  role: "admin" | "member";
  version: number;
  updatedAt: Date;
}

export type UserReplicaCreationAttributes = Omit<
  UserReplicaAttributes,
  "version" | "updatedAt"
> &
  Partial<Pick<UserReplicaAttributes, "version" | "updatedAt">>;

export class UserReplicaModel
  extends Model<UserReplicaAttributes, UserReplicaCreationAttributes>
  implements UserReplicaAttributes
{
  public id!: string;
  public idEnterprise!: string | null;
  public idTeam!: string | null;
  public email!: string;
  public role!: "admin" | "member";
  public version!: number;
  public updatedAt!: Date;
}

UserReplicaModel.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
    },
    idEnterprise: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    idTeam: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM("admin", "member"),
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
    tableName: "UserReplicas",
    timestamps: false,
  }
);


