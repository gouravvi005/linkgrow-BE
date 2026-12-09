import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { AdminController } from './admin.controller';
import { AdminUsersController } from './admin-users.controller';
import { AdminService } from './admin.service';
import { OutboundWebhookService } from './outbound-webhook.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'webhook-processing',
    }),
  ],
  controllers: [AdminController, AdminUsersController],
  providers: [AdminService, OutboundWebhookService],
  exports: [AdminService, OutboundWebhookService],
})
export class AdminModule {}
