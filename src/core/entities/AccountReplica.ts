export class AccountReplica {
  constructor(
    public id: string,
    public idUser: string,
    public idEnterprise: string,
    public name: string,
    public industry: string,
    public address: string,
    public quantityEmployees: number,
    public webSite: string,
    public isClient: boolean,
    public updatedAt: Date,
    public version: number
  ) {}
}


