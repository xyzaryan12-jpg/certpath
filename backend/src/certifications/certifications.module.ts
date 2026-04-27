import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CertificationsService } from './certifications.service';
import { CertificationsController } from './certifications.controller';
import { Certification, CertificationSchema } from './schemas/certification.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: Certification.name, schema: CertificationSchema }])],
  providers: [CertificationsService],
  controllers: [CertificationsController],
  exports: [CertificationsService],
})
export class CertificationsModule {}

