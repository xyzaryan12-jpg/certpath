"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CertificationsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const certification_schema_1 = require("./schemas/certification.schema");
const user_schema_1 = require("../users/schemas/user.schema");
let CertificationsService = class CertificationsService {
    constructor(certModel) {
        this.certModel = certModel;
    }
    async create(data, userId) {
        const cert = new this.certModel({ ...data, userId });
        return cert.save();
    }
    async findAll(userId, role) {
        const filter = role === user_schema_1.UserRole.ADMIN ? {} : this.buildUserFilter(userId);
        return this.certModel.find(filter).sort({ createdAt: -1 }).lean().exec();
    }
    async findOne(id, userId, role) {
        const cert = await this.certModel.findById(id).lean().exec();
        if (!cert)
            throw new common_1.NotFoundException('Certification not found');
        if (role !== user_schema_1.UserRole.ADMIN && cert.userId.toString() !== userId) {
            throw new common_1.ForbiddenException('Access denied');
        }
        return cert;
    }
    async update(id, data, userId, role) {
        await this.findOne(id, userId, role);
        return this.certModel.findByIdAndUpdate(id, data, { new: true }).lean().exec();
    }
    async delete(id, userId, role) {
        await this.findOne(id, userId, role);
        return this.certModel.findByIdAndDelete(id).lean().exec();
    }
    buildUserFilter(userId) {
        if (!mongoose_2.Types.ObjectId.isValid(userId)) {
            return { userId };
        }
        return {
            $or: [
                { userId },
                { userId: new mongoose_2.Types.ObjectId(userId) },
            ],
        };
    }
};
exports.CertificationsService = CertificationsService;
exports.CertificationsService = CertificationsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(certification_schema_1.Certification.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], CertificationsService);
//# sourceMappingURL=certifications.service.js.map