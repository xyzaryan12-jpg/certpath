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
exports.MilestonesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const milestone_schema_1 = require("./schemas/milestone.schema");
const user_schema_1 = require("../users/schemas/user.schema");
let MilestonesService = class MilestonesService {
    constructor(msModel) {
        this.msModel = msModel;
    }
    async create(data, userId) {
        const ms = new this.msModel({ ...this.normalizeMilestoneData(data), userId });
        return ms.save();
    }
    async findAll(userId, role, certId) {
        const filter = role === user_schema_1.UserRole.ADMIN ? {} : this.buildUserFilter(userId);
        if (certId)
            filter.certId = certId;
        return this.msModel.find(filter).sort({ targetDate: 1 }).lean().exec();
    }
    async findOne(id, userId, role) {
        const ms = await this.msModel.findById(id).lean().exec();
        if (!ms)
            throw new common_1.NotFoundException('Milestone not found');
        if (role !== user_schema_1.UserRole.ADMIN && ms.userId.toString() !== userId) {
            throw new common_1.ForbiddenException('Access denied');
        }
        return ms;
    }
    async update(id, data, userId, role) {
        await this.findOne(id, userId, role);
        return this.msModel
            .findByIdAndUpdate(id, this.normalizeMilestoneData(data), { new: true })
            .lean()
            .exec();
    }
    async delete(id, userId, role) {
        await this.findOne(id, userId, role);
        return this.msModel.findByIdAndDelete(id).lean().exec();
    }
    async toggle(id, userId, role) {
        const ms = await this.findOne(id, userId, role);
        const done = !ms.done;
        return this.msModel.findByIdAndUpdate(id, { done, completedAt: done ? new Date().toISOString() : null }, { new: true }).lean().exec();
    }
    normalizeMilestoneData(data) {
        const { certification, ...rest } = data;
        return {
            ...rest,
            certId: rest.certId || certification,
        };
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
exports.MilestonesService = MilestonesService;
exports.MilestonesService = MilestonesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(milestone_schema_1.Milestone.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], MilestonesService);
//# sourceMappingURL=milestones.service.js.map