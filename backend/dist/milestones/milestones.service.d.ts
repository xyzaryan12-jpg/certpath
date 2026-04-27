import { Model, Types } from 'mongoose';
import { Milestone, MilestoneDocument } from './schemas/milestone.schema';
import { UserRole } from '../users/schemas/user.schema';
export declare class MilestonesService {
    private msModel;
    constructor(msModel: Model<MilestoneDocument>);
    create(data: Partial<Milestone>, userId: string): Promise<import("mongoose").Document<unknown, {}, MilestoneDocument, {}, {}> & Milestone & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: string & Types.ObjectId;
    }> & {
        __v: number;
    }>;
    findAll(userId: string, role: UserRole, certId?: string): Promise<(import("mongoose").FlattenMaps<MilestoneDocument> & Required<{
        _id: string & Types.ObjectId;
    }> & {
        __v: number;
    })[]>;
    findOne(id: string, userId: string, role: UserRole): Promise<import("mongoose").FlattenMaps<MilestoneDocument> & Required<{
        _id: string & Types.ObjectId;
    }> & {
        __v: number;
    }>;
    update(id: string, data: Partial<Milestone>, userId: string, role: UserRole): Promise<import("mongoose").FlattenMaps<MilestoneDocument> & Required<{
        _id: string & Types.ObjectId;
    }> & {
        __v: number;
    }>;
    delete(id: string, userId: string, role: UserRole): Promise<import("mongoose").FlattenMaps<MilestoneDocument> & Required<{
        _id: string & Types.ObjectId;
    }> & {
        __v: number;
    }>;
    toggle(id: string, userId: string, role: UserRole): Promise<import("mongoose").FlattenMaps<MilestoneDocument> & Required<{
        _id: string & Types.ObjectId;
    }> & {
        __v: number;
    }>;
    private normalizeMilestoneData;
    private buildUserFilter;
}
