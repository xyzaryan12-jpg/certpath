import { CertificationsService } from './certifications.service';
export declare class CertificationsController {
    private readonly service;
    constructor(service: CertificationsService);
    findAll(req: any): Promise<(import("mongoose").FlattenMaps<import("./schemas/certification.schema").CertificationDocument> & Required<{
        _id: string & import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[]>;
    findOne(id: string, req: any): Promise<import("mongoose").FlattenMaps<import("./schemas/certification.schema").CertificationDocument> & Required<{
        _id: string & import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    create(body: any, req: any): Promise<import("mongoose").Document<unknown, {}, import("./schemas/certification.schema").CertificationDocument, {}, {}> & import("./schemas/certification.schema").Certification & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: string & import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    update(id: string, body: any, req: any): Promise<import("mongoose").FlattenMaps<import("./schemas/certification.schema").CertificationDocument> & Required<{
        _id: string & import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    delete(id: string, req: any): Promise<import("mongoose").FlattenMaps<import("./schemas/certification.schema").CertificationDocument> & Required<{
        _id: string & import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
}
