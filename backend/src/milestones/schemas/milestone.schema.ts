import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type MilestoneDocument = Milestone & Document;

@Schema({ timestamps: true })
export class Milestone {
  _id?: string;

  @Prop({ required: true })
  title: string;

  @Prop()
  targetDate: string;

  @Prop()
  notes: string;

  @Prop({ default: false })
  done: boolean;

  @Prop()
  completedAt: string;

  @Prop({ type: Types.ObjectId, ref: 'Certification', required: true })
  certId: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: string;
}

export const MilestoneSchema = SchemaFactory.createForClass(Milestone);

