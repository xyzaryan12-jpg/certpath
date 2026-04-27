import { Model, Types } from 'mongoose';
import { Topic, TopicDocument } from './schemas/topic.schema';
import { UserRole } from '../users/schemas/user.schema';
export declare class TopicsService {
    private topicModel;
    constructor(topicModel: Model<TopicDocument>);
    create(data: Partial<Topic>, userId: string): Promise<import("mongoose").Document<unknown, {}, TopicDocument, {}, {}> & Topic & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: string & Types.ObjectId;
    }> & {
        __v: number;
    }>;
    findAll(userId: string, role: UserRole, certId?: string): Promise<(import("mongoose").FlattenMaps<TopicDocument> & Required<{
        _id: string & Types.ObjectId;
    }> & {
        __v: number;
    })[]>;
    findOne(id: string, userId: string, role: UserRole): Promise<import("mongoose").FlattenMaps<TopicDocument> & Required<{
        _id: string & Types.ObjectId;
    }> & {
        __v: number;
    }>;
    update(id: string, data: Partial<Topic>, userId: string, role: UserRole): Promise<import("mongoose").FlattenMaps<TopicDocument> & Required<{
        _id: string & Types.ObjectId;
    }> & {
        __v: number;
    }>;
    delete(id: string, userId: string, role: UserRole): Promise<import("mongoose").FlattenMaps<TopicDocument> & Required<{
        _id: string & Types.ObjectId;
    }> & {
        __v: number;
    }>;
    toggle(id: string, userId: string, role: UserRole): Promise<import("mongoose").FlattenMaps<TopicDocument> & Required<{
        _id: string & Types.ObjectId;
    }> & {
        __v: number;
    }>;
    private normalizeTopicData;
    private buildUserFilter;
}
