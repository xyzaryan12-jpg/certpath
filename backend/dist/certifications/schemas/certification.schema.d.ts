import { Document } from 'mongoose';
export type CertificationDocument = Certification & Document;
export declare class Certification {
    _id?: string;
    name: string;
    provider: string;
    examDate: string;
    status: string;
    notes: string;
    color: {
        bg: string;
        text: string;
        border: string;
    };
    userId: string;
}
export declare const CertificationSchema: import("mongoose").Schema<Certification, import("mongoose").Model<Certification, any, any, any, Document<unknown, any, Certification, any, {}> & Certification & Required<{
    _id: string;
}> & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Certification, Document<unknown, {}, import("mongoose").FlatRecord<Certification>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<Certification> & Required<{
    _id: string;
}> & {
    __v: number;
}>;
