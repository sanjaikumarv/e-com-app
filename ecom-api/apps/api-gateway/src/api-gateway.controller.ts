import { Controller, Get } from '@nestjs/common';
import { ApiGatewayService } from './api-gateway.service.js';
import { Public } from './common/decorators/index.js';

@Controller()
export class ApiGatewayController {
  constructor(private readonly apiGatewayService: ApiGatewayService) {}

  @Public()
  @Get()
  getHello(): string {
    return this.apiGatewayService.getHello();
  }
}
