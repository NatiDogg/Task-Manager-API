import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import * as bcrypt from 'bcrypt';

export type Role = 'user' | 'staff';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
}

@Injectable()
export class UsersService implements OnModuleInit {
  private users: User[] = [];

  constructor(private config: ConfigService) {}

  // Seed one staff account, because public registration only creates "user"
  async onModuleInit() {
    const email = this.config.get<string>('STAFF_EMAIL');
    const password = this.config.get<string>('STAFF_PASSWORD');
    if (email && password && !this.findByEmail(email)) {
      this.create({
        name: 'Staff',
        email,
        passwordHash: await bcrypt.hash(password, 12),
        role: 'staff',
      });
    }
  }

  create(data: Omit<User, 'id'>): User {
    const user: User = { ...data, id: randomUUID(), email: data.email.toLowerCase() };
    this.users.push(user);
    return { ...user };
  }

  findByEmail(email: string): User | undefined {
    const user = this.users.find((u) => u.email === email.toLowerCase());
    return user ? { ...user } : undefined;
  }

  findById(id: string): User | undefined {
    const user = this.users.find((u) => u.id === id);
    return user ? { ...user } : undefined;
  }
}