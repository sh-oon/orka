import { Module } from '@nestjs/common';
import { SDUIController } from './sdui.controller';
import { SDUIService } from './sdui.service';

@Module({
  controllers: [SDUIController],
  providers: [SDUIService],
})
export class SDUIModule {}
