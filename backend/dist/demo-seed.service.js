"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var DemoSeedService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DemoSeedService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const bcrypt = __importStar(require("bcryptjs"));
const user_schema_1 = require("./users/schemas/user.schema");
const certification_schema_1 = require("./certifications/schemas/certification.schema");
const topic_schema_1 = require("./topics/schemas/topic.schema");
const milestone_schema_1 = require("./milestones/schemas/milestone.schema");
let DemoSeedService = DemoSeedService_1 = class DemoSeedService {
    constructor(userModel, certificationModel, topicModel, milestoneModel) {
        this.userModel = userModel;
        this.certificationModel = certificationModel;
        this.topicModel = topicModel;
        this.milestoneModel = milestoneModel;
        this.logger = new common_1.Logger(DemoSeedService_1.name);
        this.demoEmail = 'certpath.demo@gmail.com';
        this.demoPassword = 'Demo@123';
        this.demoName = 'Hamza ayyubi, Modhak sharma, Sagar Verma';
    }
    async onModuleInit() {
        await this.seedDemoAccount();
    }
    async seedDemoAccount() {
        let user = await this.userModel.findOne({ email: this.demoEmail }).exec();
        if (!user) {
            const password = await bcrypt.hash(this.demoPassword, 10);
            user = await this.userModel.create({
                email: this.demoEmail,
                password,
                name: this.demoName,
                role: user_schema_1.UserRole.USER,
            });
            this.logger.log(`Created demo account: ${this.demoEmail} / ${this.demoPassword}`);
        }
        else if (user.name !== this.demoName) {
            user.name = this.demoName;
            await user.save();
        }
        const existingCerts = await this.certificationModel.countDocuments({ userId: user._id }).exec();
        if (existingCerts > 0) {
            return;
        }
        const certifications = await this.certificationModel.insertMany([
            {
                name: 'AWS Certified Cloud Practitioner',
                provider: 'Amazon Web Services',
                examDate: '2026-06-20',
                status: 'in_progress',
                notes: 'Focus on cloud concepts, pricing, security, and core AWS services.',
                color: { bg: 'rgba(255,122,24,0.14)', text: '#ffb067', border: 'rgba(255,122,24,0.28)' },
                userId: user._id,
            },
            {
                name: 'Google Data Analytics Certificate',
                provider: 'Google',
                examDate: '2026-07-15',
                status: 'not_started',
                notes: 'Planned next after AWS. Prioritize spreadsheets, SQL, and dashboard storytelling.',
                color: { bg: 'rgba(98,168,255,0.14)', text: '#93c7ff', border: 'rgba(98,168,255,0.28)' },
                userId: user._id,
            },
            {
                name: 'Microsoft Azure Fundamentals',
                provider: 'Microsoft',
                examDate: '2026-05-28',
                status: 'completed',
                notes: 'Completed as a warm-up cert with solid basics in cloud and Azure services.',
                color: { bg: 'rgba(53,211,155,0.14)', text: '#6af0c0', border: 'rgba(53,211,155,0.28)' },
                userId: user._id,
            },
        ]);
        const [awsCert, googleCert, azureCert] = certifications;
        await this.topicModel.insertMany([
            {
                name: 'AWS Global Infrastructure',
                notes: 'Regions, availability zones, edge locations.',
                difficulty: 'easy',
                done: true,
                completedAt: '2026-04-15T10:00:00.000Z',
                certId: awsCert._id,
                userId: user._id,
            },
            {
                name: 'AWS Shared Responsibility Model',
                notes: 'Understand customer vs AWS security ownership.',
                difficulty: 'medium',
                done: true,
                completedAt: '2026-04-18T13:30:00.000Z',
                certId: awsCert._id,
                userId: user._id,
            },
            {
                name: 'AWS Pricing and Support Plans',
                notes: 'Compare Free Tier, Savings Plans, Reserved Instances, and support levels.',
                difficulty: 'hard',
                done: false,
                certId: awsCert._id,
                userId: user._id,
            },
            {
                name: 'Data Cleaning in Spreadsheets',
                notes: 'Prepare for the first Google certificate module.',
                difficulty: 'medium',
                done: false,
                certId: googleCert._id,
                userId: user._id,
            },
            {
                name: 'Intro to SQL Queries',
                notes: 'Basic SELECT, WHERE, ORDER BY, and aggregate functions.',
                difficulty: 'medium',
                done: false,
                certId: googleCert._id,
                userId: user._id,
            },
            {
                name: 'Azure Core Concepts Revision',
                notes: 'Final revision set before marking the cert as done.',
                difficulty: 'easy',
                done: true,
                completedAt: '2026-04-05T09:15:00.000Z',
                certId: azureCert._id,
                userId: user._id,
            },
        ]);
        await this.milestoneModel.insertMany([
            {
                title: 'Finish AWS practice quiz set',
                targetDate: '2026-05-05',
                notes: 'Complete two timed quizzes and review weak sections.',
                done: false,
                certId: awsCert._id,
                userId: user._id,
            },
            {
                title: 'Schedule AWS exam',
                targetDate: '2026-05-18',
                notes: 'Book weekend slot once practice scores stay above 80%.',
                done: false,
                certId: awsCert._id,
                userId: user._id,
            },
            {
                title: 'Start Google analytics course week 1',
                targetDate: '2026-05-10',
                notes: 'Finish course onboarding and first week modules.',
                done: false,
                certId: googleCert._id,
                userId: user._id,
            },
            {
                title: 'Azure certificate earned',
                targetDate: '2026-04-06',
                notes: 'Completed successfully.',
                done: true,
                completedAt: '2026-04-06T16:00:00.000Z',
                certId: azureCert._id,
                userId: user._id,
            },
        ]);
        this.logger.log(`Seeded demo data for ${this.demoEmail}`);
    }
};
exports.DemoSeedService = DemoSeedService;
exports.DemoSeedService = DemoSeedService = DemoSeedService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(1, (0, mongoose_1.InjectModel)(certification_schema_1.Certification.name)),
    __param(2, (0, mongoose_1.InjectModel)(topic_schema_1.Topic.name)),
    __param(3, (0, mongoose_1.InjectModel)(milestone_schema_1.Milestone.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], DemoSeedService);
//# sourceMappingURL=demo-seed.service.js.map
