import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CertificationDocument = Certification & Document;

@Schema({ timestamps: true })
export class Certification {
  _id?: string;

  @Prop({ required: true })
  name: string;

  @Prop()
  provider: string;

  @Prop()
  examDate: string;

  @Prop({ default: 'not_started' })
  status: string;

  @Prop()
  notes: string;

  @Prop({ type: Object })
  color: { bg: string; text: string; border: string };

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: string;
}

export const CertificationSchema = SchemaFactory.createForClass(Certification);

