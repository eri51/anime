import { LibraryStatus } from "../generated/prisma/client.js";

export type LibraryStatusResolutionInput = {
  requestedStatus: LibraryStatus;
  previousStatus: LibraryStatus | null;
  previousProgress: number | null;
  nextProgress: number | null;
  episodesCount: number;
};

export function resolveLibraryStatusAfterUpsert({
  requestedStatus,
  previousStatus,
  previousProgress,
  nextProgress,
  episodesCount,
}: LibraryStatusResolutionInput): LibraryStatus {
  const previous = previousProgress ?? 0;
  const next = nextProgress ?? 0;
  const isNewEntry = previousStatus === null;
  const progressIncreased = next > previous;
  const progressChanged = isNewEntry || progressIncreased;

  if (
    progressChanged &&
    episodesCount > 0 &&
    next >= episodesCount &&
    previous < episodesCount
  ) {
    return LibraryStatus.COMPLETED;
  }

  if (
    progressChanged &&
    requestedStatus === LibraryStatus.PLANNED &&
    next > 0
  ) {
    return LibraryStatus.IN_PROGRESS;
  }

  return requestedStatus;
}
