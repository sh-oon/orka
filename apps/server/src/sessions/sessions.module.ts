import { Module } from '@nestjs/common';
import { SessionsService } from './application/sessions.service';
import { SESSION_REPOSITORY } from './domain/ports/session.repository.port';
import { PrismaSessionRepository } from './infrastructure/prisma-session.repository';
import { SessionsController } from './presentation/sessions.controller';

@Module({
  controllers: [SessionsController],
  providers: [SessionsService, { provide: SESSION_REPOSITORY, useClass: PrismaSessionRepository }],
  exports: [SessionsService],
})
export class SessionsModule {}
