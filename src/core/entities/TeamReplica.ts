export class TeamReplica {
  constructor(
    public id: string,
    public idEnterprise: string,
    public idUser: string,
    public name: string,
    public description: string,
    public updatedAt: Date,
    public version: number
  ) {}
}


