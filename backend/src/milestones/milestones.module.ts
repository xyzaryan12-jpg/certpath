import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MilestonesService } from './milestones.service';
import { MilestonesController } from './milestones.controller';
import { Milestone, MilestoneSchema } from './schemas/milestone.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: Milestone.name, schema: MilestoneSchema }])],
  providers: [MilestonesService],
  controllers: [MilestonesController],
  exports: [MilestonesService],
})
export class MilestonesModule {}

