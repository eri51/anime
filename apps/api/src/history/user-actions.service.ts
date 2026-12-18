import { Injectable } from "@nestjs/common";

import {
  Prisma,
  type LibraryStatus,
  type UserActionType,
} from "../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import type { UserHistoryResponseDto } from "./dto/user-action.dto.js";
import {
  toUserActionDto,
  userActionInclude,
} from "./history.mapper.js";

export type RecordUserActionInput = {
  userId: string;
  type: UserActionType;
  titleId?: string | null;
  fromStatus?: LibraryStatus | null;
  toStatus?: LibraryStatus | null;
  progress?: number | null;
  startedAt?: Date | null;
  finishedAt?: Date | null;
  ratingBefore?: number | null;
  ratingAfter?: number | null;
};

type UserActionClient = Prisma.TransactionClient | PrismaService;

@Injectable()
export class UserActionsService {
  constructor(private readonly prisma: PrismaService) {}

  async record(
    input: RecordUserActionInput,
    client: UserActionClient = this.prisma,
  ): Promise<void> {
    const data: Prisma.UserActionUncheckedCreateInput = {
      userId: input.userId,
      type: input.type,
      titleId: input.titleId ?? null,
      fromStatus: input.fromStatus ?? null,
      toStatus: input.toStatus ?? null,
      progress: input.progress ?? null,
      startedAt: input.startedAt ?? null,
      finishedAt: input.finishedAt ?? null,
      ratingBefore: input.ratingBefore ?? null,
      ratingAfter: input.ratingAfter ?? null,
    };

    await client.userAction.create({ data });
  }

  async listForUser(userId: string): Promise<UserHistoryResponseDto> {
    const actions = await this.prisma.userAction.findMany({
      where: { userId },
      include: userActionInclude,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    });

    return { items: actions.map(toUserActionDto) };
  }
}
