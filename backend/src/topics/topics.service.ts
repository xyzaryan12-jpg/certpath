import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Topic, TopicDocument } from './schemas/topic.schema';
import { UserRole } from '../users/schemas/user.schema';

@Injectable()
export class TopicsService {
  constructor(@InjectModel(Topic.name) private topicModel: Model<TopicDocument>) {}

  async create(data: Partial<Topic>, userId: string) {
    const topic = new this.topicModel({ ...this.normalizeTopicData(data), userId });
    return topic.save();
  }

  async findAll(userId: string, role: UserRole, certId?: string) {
    const filter: any = role === UserRole.ADMIN ? {} : this.buildUserFilter(userId);
    if (certId) filter.certId = certId;
    return this.topicModel.find(filter).sort({ createdAt: -1 }).lean().exec();
  }

  async findOne(id: string, userId: string, role: UserRole) {
    const topic = await this.topicModel.findById(id).lean().exec();
    if (!topic) throw new NotFoundException('Topic not found');
    if (role !== UserRole.ADMIN && topic.userId.toString() !== userId) {
      throw new ForbiddenException('Access denied');
    }
    return topic;
  }

  async update(id: string, data: Partial<Topic>, userId: string, role: UserRole) {
    await this.findOne(id, userId, role);
    return this.topicModel
      .findByIdAndUpdate(id, this.normalizeTopicData(data), { new: true })
      .lean()
      .exec();
  }

  async delete(id: string, userId: string, role: UserRole) {
    await this.findOne(id, userId, role);
    return this.topicModel.findByIdAndDelete(id).lean().exec();
  }

  async toggle(id: string, userId: string, role: UserRole) {
    const topic = await this.findOne(id, userId, role);
    const done = !topic.done;
    return this.topicModel.findByIdAndUpdate(id, { done, completedAt: done ? new Date().toISOString() : null }, { new: true }).lean().exec();
  }

  private normalizeTopicData(data: Partial<Topic> & { certification?: string }) {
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

