import { Module } from '@nestjs/common';
import { SDUI_DATA_PORT } from './domain/ports/sdui-data.port';
import { PrismaSDUIDataRepository } from './infrastructure/prisma-sdui-data.repository';
import { SDUIController } from './sdui.controller';
import { SDUIService } from './sdui.service';

@Module({
  controllers: [SDUIController],
  providers: [SDUIService, { provide: SDUI_DATA_PORT, useClass: PrismaSDUIDataRepository }],
})
export class SDUIModule {}
