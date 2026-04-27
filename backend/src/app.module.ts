import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CertificationsModule } from './certifications/certifications.module';
import { TopicsModule } from './topics/topics.module';
import { MilestonesModule } from './milestones/milestones.module';
import { DemoSeedService } from './demo-seed.service';
import { User, UserSchema } from './users/schemas/user.schema';
import { Certification, CertificationSchema } from './certifications/schemas/certification.schema';
import { Topic, TopicSchema } from './topics/schemas/topic.schema';
import { Milestone, MilestoneSchema } from './milestones/schemas/milestone.schema';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://localhost:27017/certpath'),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Certification.name, schema: CertificationSchema },
      { name: Topic.name, schema: TopicSchema },
      { name: Milestone.name, schema: MilestoneSchema },
    ]),
    AuthModule,
    UsersModule,
    CertificationsModule,
    TopicsModule,
    MilestonesModule,
  ],
  providers: [DemoSeedService],
})
export class AppModule {}

