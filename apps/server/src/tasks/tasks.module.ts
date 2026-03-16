import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TaskCommandService } from './application/task-command.service';
import { TaskQueryService } from './application/task-query.service';
import { TASK_REPOSITORY } from './domain/ports/task.repository.port';
import { PrismaTaskRepository } from './infrastructure/prisma-task.repository';
import { TasksController } from './presentation/tasks.controller';

@Module({
  imports: [CqrsModule],
  controllers: [TasksController],
  providers: [
    TaskQueryService,
    TaskCommandService,
    { provide: TASK_REPOSITORY, useClass: PrismaTaskRepository },
  ],
  exports: [TaskQueryService, TaskCommandService],
})
export class TasksModule {}
