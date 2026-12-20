import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import {
  PublishStatus,
  RatingMetricKind,
  UserActionType,
} from "../generated/prisma/client.js";
import { buildReaderRating, getReaderRatingContext } from "../catalog/reader-rating.js";
import { UserActionsService } from "../history/user-actions.service.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { RatingDto } from "./dto/rating.dto.js";
import { TitleRatingsSummaryDto } from "./dto/title-ratings-summary.dto.js";
import { UpsertRatingDto } from "./dto/upsert-rating.dto.js";
import { toRatingDto } from "./ratings.mapper.js";
import {
  RATING_METRICS,
  RATING_METRIC_LABELS,
  calculateOverallRating,
} from "./ratings.constants.js";

type NormalizedMetric = {
  metric: RatingMetricKind;
  value: number;
};

@Injectable()
export class RatingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly userActions: UserActionsService,
  ) {}

  async getUserRating(
    userId: string,
    titleId: string,
  ): Promise<RatingDto | null> {
    const rating = await this.prisma.rating.findUnique({
      where: {
        userId_titleId: { userId, titleId },
      },
      include: { metrics: true },
    });

    return rating ? toRatingDto(rating) : null;
  }

  async getUserRatingsByTitleIds(
    userId: string,
    titleIds: readonly string[],
  ): Promise<Map<string, RatingDto>> {
    const uniqueTitleIds = [...new Set(titleIds)];
    if (uniqueTitleIds.length === 0) return new Map();

    const ratings = await this.prisma.rating.findMany({
      where: {
        userId,
        titleId: { in: uniqueTitleIds },
      },
      include: { metrics: true },
    });

    return new Map(
      ratings.map((rating) => [rating.titleId, toRatingDto(rating)]),
    );
  }

  async upsertUserRating(
    userId: string,
    titleId: string,
    dto: UpsertRatingDto,
  ): Promise<RatingDto> {
    const metrics = this.normalizeMetrics(dto.metrics);
    await this.assertPublishedTitle(titleId);

    const overall = calculateOverallRating(metrics);
    const rating = await this.prisma.$transaction(async (tx) => {
      const previous = await tx.rating.findUnique({
        where: { userId_titleId: { userId, titleId } },
        select: { overall: true },
      });

      const saved = await tx.rating.upsert({
        where: {
          userId_titleId: { userId, titleId },
        },
        create: {
          userId,
          titleId,
          overall,
          metrics: {
            create: metrics,
          },
        },
        update: {
          overall,
          metrics: {
            deleteMany: {},
            create: metrics,
          },
        },
        include: { metrics: true },
      });

      await this.userActions.record(
        {
          userId,
          type: UserActionType.RATING_SAVED,
          titleId,
          ratingBefore: previous?.overall ?? null,
          ratingAfter: overall,
        },
        tx,
      );

      return saved;
    });

    return toRatingDto(rating);
  }

  async deleteUserRating(userId: string, titleId: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const previous = await tx.rating.findUnique({
        where: { userId_titleId: { userId, titleId } },
        select: { overall: true },
      });

      if (!previous) return;

      await tx.rating.delete({
        where: { userId_titleId: { userId, titleId } },
      });

      await this.userActions.record(
        {
          userId,
          type: UserActionType.RATING_REMOVED,
          titleId,
          ratingBefore: previous.overall,
        },
        tx,
      );
    });
  }

  async getTitleRatings(slug: string): Promise<TitleRatingsSummaryDto> {
    const title = await this.prisma.title.findFirst({
      where: {
        slug,
        publishStatus: PublishStatus.PUBLISHED,
      },
      select: { id: true },
    });

    if (!title) {
      throw new NotFoundException("Тайтл не найден");
    }

    const ratings = await this.prisma.rating.findMany({
      where: { titleId: title.id },
      select: {
        overall: true,
        metrics: { select: { metric: true, value: true } },
      },
    });

    const metricTotals = new Map<
      RatingMetricKind,
      { sum: number; count: number }
    >();
    for (const metric of RATING_METRICS) {
      metricTotals.set(metric, { sum: 0, count: 0 });
    }

    const ratingContext = await getReaderRatingContext(this.prisma);

    for (const rating of ratings) {
      for (const metric of rating.metrics) {
        const totals = metricTotals.get(metric.metric);
        if (totals) {
          totals.sum += metric.value;
          totals.count += 1;
        }
      }
    }

    return {
      count: ratings.length,
      average: buildReaderRating(ratings, ratingContext).average,
      metrics: RATING_METRICS.map((metric) => {
        const totals = metricTotals.get(metric);
        const count = totals?.count ?? 0;

        return {
          metric,
          average: totals && count > 0 ? totals.sum / count : null,
          count,
        };
      }),
    };
  }

  private normalizeMetrics(
    metricValues: ReadonlyArray<{ metric: RatingMetricKind; value: number }>,
  ): NormalizedMetric[] {
    const values = new Map<RatingMetricKind, number>();

    for (const metric of metricValues) {
      if (values.has(metric.metric)) {
        throw new BadRequestException(
          `Метрика «${RATING_METRIC_LABELS[metric.metric]}» указана дважды`,
        );
      }

      values.set(metric.metric, metric.value);
    }

    const missing = RATING_METRICS.filter((metric) => !values.has(metric));
    if (missing.length > 0) {
      throw new BadRequestException(
        `Не оценены метрики: ${missing
          .map((metric) => RATING_METRIC_LABELS[metric])
          .join(", ")}`,
      );
    }

    return RATING_METRICS.map((metric) => ({
      metric,
      value: values.get(metric)!,
    }));
  }

  private async assertPublishedTitle(titleId: string): Promise<void> {
    const title = await this.prisma.title.findFirst({
      where: {
        id: titleId,
        publishStatus: PublishStatus.PUBLISHED,
      },
      select: { id: true },
    });

    if (!title) {
      throw new NotFoundException("Тайтл не найден");
    }
  }
}
