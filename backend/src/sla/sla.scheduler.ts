import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { SlaService } from './sla.service';

@Injectable()
export class SlaScheduler {
  constructor(private readonly slaService: SlaService) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async handleSlaCheck(): Promise<void> {
    if (process.env.NODE_ENV === 'test') {
      return;
    }
    await this.slaService.evaluateBreaches();
  }
}
