import { Document } from 'mongoose';
export type TopicDocument = Topic & Document;
export declare class Topic {
    _id?: string;
    name: string;
    notes: string;
    difficulty: string;
    done: boolean;
    completedAt: string;
    certId: string;
    userId: string;
}
export declare const TopicSchema: import("mongoose").Schema<Topic, import("mongoose").Model<Topic, any, any, any, Document<unknown, any, Topic, any, {}> & Topic & Required<{
    _id: string;
}> & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Topic, Document<unknown, {}, import("mongoose").FlatRecord<Topic>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<Topic> & Required<{
    _id: string;
}> & {
    __v: number;
}>;
