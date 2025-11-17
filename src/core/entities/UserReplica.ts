export class UserReplica {
  constructor(
    public id: string,
    public idEnterprise: string | null,
    public email: string,
    public name: string | null,
    public role: "admin" | "member",
    public updatedAt: Date,
    public version: number
  ) {}
}


