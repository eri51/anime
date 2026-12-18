import { Controller, Get } from "@nestjs/common";
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from "@nestjs/swagger";

import { HealthResponseDto } from "./health.dto.js";
import { HealthService } from "./health.service.js";

@ApiTags("health")
@Controller({ path: "health", version: "1" })
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: "Проверка доступности API и базы данных" })
  @ApiOkResponse({
    description: "API и база данных доступны",
    type: HealthResponseDto,
  })
  @ApiServiceUnavailableResponse({
    description: "База данных недоступна",
    type: HealthResponseDto,
  })
  check(): Promise<HealthResponseDto> {
    return this.healthService.check();
  }
}
