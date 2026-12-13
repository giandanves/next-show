import {PUBLICATION_STATUS_PUBLISHED} from "src/lib/publicationStatus"

type PublicationStatusBadgeProps = {
  status: string
}

/** Compact status chip for admin list tables. */
export function PublicationStatusBadge({status}: PublicationStatusBadgeProps) {
  const published = status === PUBLICATION_STATUS_PUBLISHED
  return (
    <span
      className={
        published
          ? "inline-block rounded bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800"
          : "inline-block rounded bg-secondary-light px-2 py-0.5 text-xs font-medium text-neutral-800"
      }
    >
      {status}
    </span>
  )
}
