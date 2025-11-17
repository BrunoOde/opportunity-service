export class OpportunityAttachment {
  constructor(
    public id: string | null,
    public idUser: string,
    public idOpportunity: string,
    public originalName: string,
    public s3Key: string
  ) {}
}


