import { TopicsService } from './topics.service';
export declare class TopicsController {
    private readonly service;
    constructor(service: TopicsService);
    findAll(certId: string, req: any): Promise<(import("mongoose").FlattenMaps<import("./schemas/topic.schema").TopicDocument> & Required<{
        _id: string & import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[]>;
    findOne(id: string, req: any): Promise<import("mongoose").FlattenMaps<import("./schemas/topic.schema").TopicDocument> & Required<{
        _id: string & import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    create(body: any, req: any): Promise<import("mongoose").Document<unknown, {}, import("./schemas/topic.schema").TopicDocument, {}, {}> & import("./schemas/topic.schema").Topic & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: string & import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    update(id: string, body: any, req: any): Promise<import("mongoose").FlattenMaps<import("./schemas/topic.schema").TopicDocument> & Required<{
        _id: string & import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    toggle(id: string, req: any): Promise<import("mongoose").FlattenMaps<import("./schemas/topic.schema").TopicDocument> & Required<{
        _id: string & import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    delete(id: string, req: any): Promise<import("mongoose").FlattenMaps<import("./schemas/topic.schema").TopicDocument> & Required<{
        _id: string & import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
}
