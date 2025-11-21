import "reflect-metadata";
import { Container } from "inversify";
import TYPES from "./types";

// Repositories
import { IOpportunityRepository } from "../../core/interfaces/IOpportunityRepository";
import { OpportunityRepository } from "../../infrastructure/database/sequelize/repositories/OpportunityRepository";
import { IOpportunityAttachmentRepository } from "../../core/interfaces/IOpportunityAttachmentRepository";
import { OpportunityAttachmentRepository } from "../../infrastructure/database/sequelize/repositories/OpportunityAttachmentRepository";
import { IOpportunityStageChangeRepository } from "../../core/interfaces/IOpportunityStageChangeRepository";
import { OpportunityStageChangeRepository } from "../../infrastructure/database/sequelize/repositories/OpportunityStageChangeRepository";
import { IUserReplicaRepository } from "../../core/interfaces/IUserReplicaRepository";
import { UserReplicaRepository } from "../../infrastructure/database/sequelize/repositories/UserReplicaRepository";
import { IAccountReplicaRepository } from "../../core/interfaces/IAccountReplicaRepository";
import { AccountReplicaRepository } from "../../infrastructure/database/sequelize/repositories/AccountReplicaRepository";
import { IEnterpriseReplicaRepository } from "../../core/interfaces/IEnterpriseReplicaRepository";
import { EnterpriseReplicaRepository } from "../../infrastructure/database/sequelize/repositories/EnterpriseReplicaRepository";
import { ITeamReplicaRepository } from "../../core/interfaces/ITeamReplicaRepository";
import { TeamReplicaRepository } from "../../infrastructure/database/sequelize/repositories/TeamReplicaRepository";

// Opportunity use cases
import { CreateOpportunity } from "../../application/uses_cases/opportunity/CreateOpportunity";
import { GetOpportunityById } from "../../application/uses_cases/opportunity/GetOpportunityById";
import { GetAllOpportunities } from "../../application/uses_cases/opportunity/GetAllOpportunities";
import { DeleteOpportunity } from "../../application/uses_cases/opportunity/DeleteOpportunity";
import { GetOpportunitiesByStageInDateRange } from "../../application/uses_cases/opportunity/GetOpportunitiesByStageInDateRange";
import { GetSalesCountByAccount } from "../../application/uses_cases/opportunity/GetSalesCountByAccount";

// Stage change use cases
import { CreateOpportunityStageChange } from "../../application/uses_cases/opportunity_stagechange/CreateOpportunityStageChange";
import { GetAllOpportunityStageChanges } from "../../application/uses_cases/opportunity_stagechange/GetAllOpportunityStageChanges";

// Attachment use cases
import { CreateOpportunityAttachment } from "../../application/uses_cases/opportunity_attachment/CreateOpportunityAttachment";
import { DeleteOpportunityAttachment } from "../../application/uses_cases/opportunity_attachment/DeleteOpportunityAttachment";
import { GetOpportunityAttachmentsByOpportunity } from "../../application/uses_cases/opportunity_attachment/GetOpportunityAttachmentsByOpportunity";
import { GenerateUploadUrl } from "../../application/uses_cases/opportunity_attachment/GenerateUploadUrl";
import { GenerateDownloadUrl } from "../../application/uses_cases/opportunity_attachment/GenerateDownloadUrl";

// Services
import { S3Service } from "../../infrastructure/storage/S3Service";

const container = new Container();

// Repositories
container.bind<IOpportunityRepository>(TYPES.IOpportunityRepository).to(OpportunityRepository).inSingletonScope();
container
  .bind<IOpportunityAttachmentRepository>(TYPES.IOpportunityAttachmentRepository)
  .to(OpportunityAttachmentRepository)
  .inSingletonScope();
container
  .bind<IOpportunityStageChangeRepository>(TYPES.IOpportunityStageChangeRepository)
  .to(OpportunityStageChangeRepository)
  .inSingletonScope();
container.bind<IUserReplicaRepository>(TYPES.IUserReplicaRepository).to(UserReplicaRepository).inSingletonScope();
container
  .bind<IAccountReplicaRepository>(TYPES.IAccountReplicaRepository)
  .to(AccountReplicaRepository)
  .inSingletonScope();
container
  .bind<IEnterpriseReplicaRepository>(TYPES.IEnterpriseReplicaRepository)
  .to(EnterpriseReplicaRepository)
  .inSingletonScope();
container
  .bind<ITeamReplicaRepository>(TYPES.ITeamReplicaRepository)
  .to(TeamReplicaRepository)
  .inSingletonScope();

// Opportunity use cases
container.bind<CreateOpportunity>(TYPES.CreateOpportunity).to(CreateOpportunity);
container.bind<GetOpportunityById>(TYPES.GetOpportunityById).to(GetOpportunityById);
container.bind<GetAllOpportunities>(TYPES.GetAllOpportunities).to(GetAllOpportunities);
container.bind<DeleteOpportunity>(TYPES.DeleteOpportunity).to(DeleteOpportunity);
container
  .bind<GetOpportunitiesByStageInDateRange>(TYPES.GetOpportunitiesByStageInDateRange)
  .to(GetOpportunitiesByStageInDateRange);
container.bind<GetSalesCountByAccount>(TYPES.GetSalesCountByAccount).to(GetSalesCountByAccount);

// Stage change use cases
container
  .bind<CreateOpportunityStageChange>(TYPES.CreateOpportunityStageChange)
  .to(CreateOpportunityStageChange);
container
  .bind<GetAllOpportunityStageChanges>(TYPES.GetAllOpportunityStageChanges)
  .to(GetAllOpportunityStageChanges);

// Attachment use cases
container
  .bind<CreateOpportunityAttachment>(TYPES.CreateOpportunityAttachment)
  .to(CreateOpportunityAttachment);
container
  .bind<DeleteOpportunityAttachment>(TYPES.DeleteOpportunityAttachment)
  .to(DeleteOpportunityAttachment);
container
  .bind<GetOpportunityAttachmentsByOpportunity>(TYPES.GetOpportunityAttachmentsByOpportunity)
  .to(GetOpportunityAttachmentsByOpportunity);
container.bind<GenerateUploadUrl>(TYPES.GenerateUploadUrl).to(GenerateUploadUrl);
container.bind<GenerateDownloadUrl>(TYPES.GenerateDownloadUrl).to(GenerateDownloadUrl);

// Services
container.bind<S3Service>(TYPES.S3Service).to(S3Service).inSingletonScope();

export default container;


