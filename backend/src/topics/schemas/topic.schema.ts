import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type TopicDocument = Topic & Document;

@Schema({ timestamps: true })
export class Topic {
  _id?: string;

  @Prop({ required: true })
  name: string;

  @Prop()
  notes: string;

  @Prop({ default: 'medium' })
  difficulty: string;

  @Prop({ default: false })
  done: boolean;

  @Prop()
  completedAt: string;

  @Prop({ type: Types.ObjectId, ref: 'Certification', required: true })
  certId: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: string;
}

export const TopicSchema = SchemaFactory.createForClass(Topic);

