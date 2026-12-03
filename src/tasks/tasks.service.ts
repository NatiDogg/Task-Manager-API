import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

export interface Task {
  id: string;
  title: string;
  description?: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

@Injectable()
export class TasksService {
  private tasks: Task[] = [];

  create(ownerId: string, dto: CreateTaskDto): Task {
    const now = new Date().toISOString();
    const task: Task = {
      id: randomUUID(),
      title: dto.title,
      description: dto.description,
      ownerId,
      createdAt: now,
      updatedAt: now,
    };
    this.tasks.push(task);
    return { ...task };
  }

  findMine(ownerId: string): Task[] {
    return this.tasks.filter((t) => t.ownerId === ownerId).map((t) => ({ ...t }));
  }

  findAll(): Task[] {
    return this.tasks.map((t) => ({ ...t }));
  }

  findOneForUser(id: string, ownerId: string): Task {
    return { ...this.getOwned(id, ownerId) };
  }

  update(id: string, ownerId: string, dto: UpdateTaskDto): Task {
    const task = this.getOwned(id, ownerId);
    if (dto.title !== undefined) task.title = dto.title;
    if (dto.description !== undefined) task.description = dto.description;
    task.updatedAt = new Date().toISOString();
    return { ...task };
  }

  remove(id: string, ownerId: string) {
    const task = this.getOwned(id, ownerId);
    this.tasks = this.tasks.filter((t) => t.id !== task.id);
    return { message: 'Task deleted' };
  }


  private getOwned(id: string, ownerId: string): Task {
    const task = this.tasks.find((t) => t.id === id && t.ownerId === ownerId);
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }
}
