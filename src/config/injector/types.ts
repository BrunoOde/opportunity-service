const TYPES = {
  // Repositories
  IOpportunityRepository: Symbol.for("IOpportunityRepository"),
  IOpportunityAttachmentRepository: Symbol.for("IOpportunityAttachmentRepository"),
  IOpportunityStageChangeRepository: Symbol.for("IOpportunityStageChangeRepository"),
  IUserReplicaRepository: Symbol.for("IUserReplicaRepository"),
  IAccountReplicaRepository: Symbol.for("IAccountReplicaRepository"),
  IEnterpriseReplicaRepository: Symbol.for("IEnterpriseReplicaRepository"),
  ITeamReplicaRepository: Symbol.for("ITeamReplicaRepository"),

  // Opportunity use cases
  CreateOpportunity: Symbol.for("CreateOpportunity"),
  GetOpportunityById: Symbol.for("GetOpportunityById"),
  GetAllOpportunities: Symbol.for("GetAllOpportunities"),
  DeleteOpportunity: Symbol.for("DeleteOpportunity"),
  GetOpportunitiesByStageInDateRange: Symbol.for("GetOpportunitiesByStageInDateRange"),
  GetSalesCountByAccount: Symbol.for("GetSalesCountByAccount"),

  // Opportunity stage change use cases
  CreateOpportunityStageChange: Symbol.for("CreateOpportunityStageChange"),
  GetAllOpportunityStageChanges: Symbol.for("GetAllOpportunityStageChanges"),

  // Opportunity attachment use cases
  CreateOpportunityAttachment: Symbol.for("CreateOpportunityAttachment"),
  DeleteOpportunityAttachment: Symbol.for("DeleteOpportunityAttachment"),
  GetOpportunityAttachmentsByOpportunity: Symbol.for("GetOpportunityAttachmentsByOpportunity"),
  GenerateUploadUrl: Symbol.for("GenerateUploadUrl"),
  GenerateDownloadUrl: Symbol.for("GenerateDownloadUrl"),

  // Services
  S3Service: Symbol.for("S3Service"),
};

export default TYPES;


