import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Milestone, MilestoneDocument } from './schemas/milestone.schema';
import { UserRole } from '../users/schemas/user.schema';

@Injectable()
export class MilestonesService {
  constructor(@InjectModel(Milestone.name) private msModel: Model<MilestoneDocument>) {}

  async create(data: Partial<Milestone>, userId: string) {
    const ms = new this.msModel({ ...this.normalizeMilestoneData(data), userId });
    return ms.save();
  }

  async findAll(userId: string, role: UserRole, certId?: string) {
    const filter: any = role === UserRole.ADMIN ? {} : this.buildUserFilter(userId);
    if (certId) filter.certId = certId;
    return this.msModel.find(filter).sort({ targetDate: 1 }).lean().exec();
  }

  async findOne(id: string, userId: string, role: UserRole) {
    const ms = await this.msModel.findById(id).lean().exec();
    if (!ms) throw new NotFoundException('Milestone not found');
    if (role !== UserRole.ADMIN && ms.userId.toString() !== userId) {
      throw new ForbiddenException('Access denied');
    }
    return ms;
  }

  async update(id: string, data: Partial<Milestone>, userId: string, role: UserRole) {
    await this.findOne(id, userId, role);
    return this.msModel
      .findByIdAndUpdate(id, this.normalizeMilestoneData(data), { new: true })
      .lean()
      .exec();
  }

  async delete(id: string, userId: string, role: UserRole) {
    await this.findOne(id, userId, role);
    return this.msModel.findByIdAndDelete(id).lean().exec();
  }

  async toggle(id: string, userId: string, role: UserRole) {
    const ms = await this.findOne(id, userId, role);
    const done = !ms.done;
    return this.msModel.findByIdAndUpdate(id, { done, completedAt: done ? new Date().toISOString() : null }, { new: true }).lean().exec();
  }

  private normalizeMilestoneData(data: Partial<Milestone> & { certification?: string }) {
    const { certification, ...rest } = data;
    return {
      ...rest,
      certId: rest.certId || certification,
    };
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

