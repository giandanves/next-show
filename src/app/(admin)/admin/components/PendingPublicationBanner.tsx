import {isPublished} from "src/lib/publicationStatus"

type PendingPublicationBannerProps = {
  publicationStatus: string
  /** What is waiting for approval, e.g. "artista" or "venue". */
  entityLabel: string
}

/** Warns CREATORs that the record is saved but not visible on public surfaces yet. */
export function PendingPublicationBanner({
  publicationStatus,
  entityLabel,
}: PendingPublicationBannerProps) {
  if (isPublished(publicationStatus)) return null

  return (
    <p
      className="mb-4 rounded border border-secondary/40 bg-secondary-light px-3 py-2 text-sm text-neutral-900"
      role="status"
    >
      Este {entityLabel} ainda não é público. Fica visível no site só depois que um ADMIN aprovar.
    </p>
  )
}
