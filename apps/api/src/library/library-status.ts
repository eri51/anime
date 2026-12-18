import { LibraryStatus } from "../generated/prisma/client.js";

export type LibraryEntryStateResolutionInput = {
  requestedStatus: LibraryStatus;
  previousStatus: LibraryStatus | null;
  previousProgress: number | null;
  nextProgress: number | null;
  episodesCount: number;
};

export type LibraryEntryStateResolution = {
  status: LibraryStatus;
  progress: number | null;
};

export function resolveLibraryEntryStateAfterUpsert({
  requestedStatus,
  previousStatus,
  previousProgress,
  nextProgress,
  episodesCount,
}: LibraryEntryStateResolutionInput): LibraryEntryStateResolution {
  const previous = previousProgress ?? 0;
  const next = nextProgress ?? 0;
  const isNewEntry = previousStatus === null;
  const progressIncreased = next > previous;
  const progressChanged = isNewEntry || progressIncreased;

  let status = requestedStatus;

  if (
    progressChanged &&
    episodesCount > 0 &&
    next >= episodesCount &&
    previous < episodesCount
  ) {
    status = LibraryStatus.COMPLETED;
  } else if (
    progressChanged &&
    requestedStatus === LibraryStatus.PLANNED &&
    next > 0
  ) {
    status = LibraryStatus.IN_PROGRESS;
  }

  let progress = nextProgress;

  if (episodesCount > 0) {
    if (status === LibraryStatus.COMPLETED) {
      progress = episodesCount;
    } else if (progress !== null && progress > episodesCount) {
      progress = episodesCount;
    }
  }

  return { status, progress };
}
