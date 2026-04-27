import { AuthService } from './auth.service';
import { UserRole } from '../users/schemas/user.schema';
declare class RegisterDto {
    email: string;
    password: string;
    name: string;
    role?: UserRole;
}
declare class LoginDto {
    email: string;
    password: string;
}
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    register(dto: RegisterDto): Promise<{
        token: string;
        user: {
            id: string;
            email: string;
            name: string;
            role: UserRole;
        };
    }>;
    login(dto: LoginDto): Promise<{
        token: string;
        user: {
            id: string;
            email: string;
            name: string;
            role: UserRole;
        };
    }>;
}
export {};
