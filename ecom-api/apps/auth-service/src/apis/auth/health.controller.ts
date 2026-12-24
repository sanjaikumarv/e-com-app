import { Controller, Get } from '@nestjs/common';

@Controller()
export class HealthController {
  @Get()
  healthCheck() {
    return {
      message: 'hello hello backend',
      data: 'hello hello backend',
    };
  }
}
