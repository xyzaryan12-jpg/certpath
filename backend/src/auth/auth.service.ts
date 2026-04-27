import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { UserRole } from '../users/schemas/user.schema';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async register(email: string, password: string, name: string, role: UserRole = UserRole.USER) {
    const existing = await this.usersService.findByEmail(email);
    if (existing) throw new ConflictException('Email already registered');

    const hashed = await bcrypt.hash(password, 10);
    const user = await this.usersService.create(email, hashed, name, role);
    const userId = String(user._id);

    const token = this.jwtService.sign({ sub: userId, email: user.email, role: user.role });
    return { token, user: { id: userId, email: user.email, name: user.name, role: user.role } };
  }

  async login(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw new UnauthorizedException('Invalid credentials');
    const userId = String(user._id);

    const token = this.jwtService.sign({ sub: userId, email: user.email, role: user.role });
    return { token, user: { id: userId, email: user.email, name: user.name, role: user.role } };
  }

  async validateUser(userId: string) {
    return this.usersService.findById(userId);
  }
}

