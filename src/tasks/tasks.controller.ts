import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksService } from './tasks.service';

type AuthedRequest = { user: { userId: string; email: string; role: string } };

@Controller('tasks')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TasksController {
  constructor(private tasks: TasksService) {}

  @Post()
  create(@Req() req: AuthedRequest, @Body() dto: CreateTaskDto) {
    return this.tasks.create(req.user.userId, dto);
  }

  // "mine" and "all" must be BEFORE ":id", or ":id" will catch them
  @Get('mine')
  findMine(@Req() req: AuthedRequest) {
    return this.tasks.findMine(req.user.userId);
  }

  @Get('all')
  @Roles('staff')
  findAll() {
    return this.tasks.findAll();
  }

  @Get(':id')
  findOne(@Req() req: AuthedRequest, @Param('id') id: string) {
    return this.tasks.findOneForUser(id, req.user.userId);
  }

  @Patch(':id')
  update(@Req() req: AuthedRequest, @Param('id') id: string, @Body() dto: UpdateTaskDto) {
    return this.tasks.update(id, req.user.userId, dto);
  }

  @Delete(':id')
  remove(@Req() req: AuthedRequest, @Param('id') id: string) {
    return this.tasks.remove(id, req.user.userId);
  }
}