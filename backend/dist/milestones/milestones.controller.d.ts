import { MilestonesService } from './milestones.service';
export declare class MilestonesController {
    private readonly service;
    constructor(service: MilestonesService);
    findAll(certId: string, req: any): Promise<(import("mongoose").FlattenMaps<import("./schemas/milestone.schema").MilestoneDocument> & Required<{
        _id: string & import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[]>;
    findOne(id: string, req: any): Promise<import("mongoose").FlattenMaps<import("./schemas/milestone.schema").MilestoneDocument> & Required<{
        _id: string & import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    create(body: any, req: any): Promise<import("mongoose").Document<unknown, {}, import("./schemas/milestone.schema").MilestoneDocument, {}, {}> & import("./schemas/milestone.schema").Milestone & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: string & import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    update(id: string, body: any, req: any): Promise<import("mongoose").FlattenMaps<import("./schemas/milestone.schema").MilestoneDocument> & Required<{
        _id: string & import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    toggle(id: string, req: any): Promise<import("mongoose").FlattenMaps<import("./schemas/milestone.schema").MilestoneDocument> & Required<{
        _id: string & import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    delete(id: string, req: any): Promise<import("mongoose").FlattenMaps<import("./schemas/milestone.schema").MilestoneDocument> & Required<{
        _id: string & import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
}
