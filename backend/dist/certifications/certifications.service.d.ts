import { Model, Types } from 'mongoose';
import { Certification, CertificationDocument } from './schemas/certification.schema';
import { UserRole } from '../users/schemas/user.schema';
export declare class CertificationsService {
    private certModel;
    constructor(certModel: Model<CertificationDocument>);
    create(data: Partial<Certification>, userId: string): Promise<import("mongoose").Document<unknown, {}, CertificationDocument, {}, {}> & Certification & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: string & Types.ObjectId;
    }> & {
        __v: number;
    }>;
    findAll(userId: string, role: UserRole): Promise<(import("mongoose").FlattenMaps<CertificationDocument> & Required<{
        _id: string & Types.ObjectId;
    }> & {
        __v: number;
    })[]>;
    findOne(id: string, userId: string, role: UserRole): Promise<import("mongoose").FlattenMaps<CertificationDocument> & Required<{
        _id: string & Types.ObjectId;
    }> & {
        __v: number;
    }>;
    update(id: string, data: Partial<Certification>, userId: string, role: UserRole): Promise<import("mongoose").FlattenMaps<CertificationDocument> & Required<{
        _id: string & Types.ObjectId;
    }> & {
        __v: number;
    }>;
    delete(id: string, userId: string, role: UserRole): Promise<import("mongoose").FlattenMaps<CertificationDocument> & Required<{
        _id: string & Types.ObjectId;
    }> & {
        __v: number;
    }>;
    private buildUserFilter;
}
