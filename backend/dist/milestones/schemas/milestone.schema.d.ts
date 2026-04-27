import { Document } from 'mongoose';
export type MilestoneDocument = Milestone & Document;
export declare class Milestone {
    _id?: string;
    title: string;
    targetDate: string;
    notes: string;
    done: boolean;
    completedAt: string;
    certId: string;
    userId: string;
}
export declare const MilestoneSchema: import("mongoose").Schema<Milestone, import("mongoose").Model<Milestone, any, any, any, Document<unknown, any, Milestone, any, {}> & Milestone & Required<{
    _id: string;
}> & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Milestone, Document<unknown, {}, import("mongoose").FlatRecord<Milestone>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<Milestone> & Required<{
    _id: string;
}> & {
    __v: number;
}>;
