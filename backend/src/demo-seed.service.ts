import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument, UserRole } from './users/schemas/user.schema';
import { Certification, CertificationDocument } from './certifications/schemas/certification.schema';
import { Topic, TopicDocument } from './topics/schemas/topic.schema';
import { Milestone, MilestoneDocument } from './milestones/schemas/milestone.schema';

@Injectable()
export class DemoSeedService implements OnModuleInit {
  private readonly logger = new Logger(DemoSeedService.name);
  private readonly demoEmail = 'certpath.demo@gmail.com';
  private readonly demoPassword = 'Demo@123';
  private readonly demoName = 'Hamza ayyubi, Modhak sharma, Sagar Verma';

  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Certification.name) private readonly certificationModel: Model<CertificationDocument>,
    @InjectModel(Topic.name) private readonly topicModel: Model<TopicDocument>,
    @InjectModel(Milestone.name) private readonly milestoneModel: Model<MilestoneDocument>,
  ) {}

  async onModuleInit() {
    await this.seedDemoAccount();
  }

  private async seedDemoAccount() {
    let user = await this.userModel.findOne({ email: this.demoEmail }).exec();

    if (!user) {
      const password = await bcrypt.hash(this.demoPassword, 10);
      user = await this.userModel.create({
        email: this.demoEmail,
        password,
        name: this.demoName,
        role: UserRole.USER,
      });
      this.logger.log(`Created demo account: ${this.demoEmail} / ${this.demoPassword}`);
    } else if (user.name !== this.demoName) {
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
}
