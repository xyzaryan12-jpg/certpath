import { OnModuleInit } from '@nestjs/common';
import { Model } from 'mongoose';
import { UserDocument } from './users/schemas/user.schema';
import { CertificationDocument } from './certifications/schemas/certification.schema';
import { TopicDocument } from './topics/schemas/topic.schema';
import { MilestoneDocument } from './milestones/schemas/milestone.schema';
export declare class DemoSeedService implements OnModuleInit {
    private readonly userModel;
    private readonly certificationModel;
    private readonly topicModel;
    private readonly milestoneModel;
    private readonly logger;
    private readonly demoEmail;
    private readonly demoPassword;
    private readonly demoName;
    constructor(userModel: Model<UserDocument>, certificationModel: Model<CertificationDocument>, topicModel: Model<TopicDocument>, milestoneModel: Model<MilestoneDocument>);
    onModuleInit(): Promise<void>;
    private seedDemoAccount;
}
