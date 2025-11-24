export class UserReplica {
  constructor(
    public id: string,
    public idEnterprise: string | null,
    public idTeam: string | null,
    public email: string,
    public role: "admin" | "member",
    public updatedAt: Date,
    public version: number
  ) {}
}


