import { PartialType } from "@nestjs/swagger";

import { CreateAdminTitleDto } from "./admin-title-input.dto.js";

export class UpdateAdminTitleDto extends PartialType(CreateAdminTitleDto) {}
