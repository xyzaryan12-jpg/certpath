import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Certification, CertificationDocument } from './schemas/certification.schema';
import { UserRole } from '../users/schemas/user.schema';

@Injectable()
export class CertificationsService {
  constructor(@InjectModel(Certification.name) private certModel: Model<CertificationDocument>) {}

  async create(data: Partial<Certification>, userId: string) {
    const cert = new this.certModel({ ...data, userId });
    return cert.save();
  }

  async findAll(userId: string, role: UserRole) {
    const filter = role === UserRole.ADMIN ? {} : this.buildUserFilter(userId);
    return this.certModel.find(filter).sort({ createdAt: -1 }).lean().exec();
  }

  async findOne(id: string, userId: string, role: UserRole) {
    const cert = await this.certModel.findById(id).lean().exec();
    if (!cert) throw new NotFoundException('Certification not found');
    if (role !== UserRole.ADMIN && cert.userId.toString() !== userId) {
      throw new ForbiddenException('Access denied');
    }
    return cert;
  }

  async update(id: string, data: Partial<Certification>, userId: string, role: UserRole) {
    await this.findOne(id, userId, role);
    return this.certModel.findByIdAndUpdate(id, data, { new: true }).lean().exec();
  }

  async delete(id: string, userId: string, role: UserRole) {
    await this.findOne(id, userId, role);
    return this.certModel.findByIdAndDelete(id).lean().exec();
  }

  private buildUserFilter(userId: string) {
    if (!Types.ObjectId.isValid(userId)) {
      return { userId };
    }

    return {
      $or: [
        { userId },
        { userId: new Types.ObjectId(userId) },
      ],
    };
  }
}

