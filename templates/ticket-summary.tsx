// Illustrative server-safe view. Replace example values with verified contracts/tokens.
import Link from 'next/link';

export type TicketSummaryProps = Readonly<{
  id: string;
  title: string;
  status: 'open' | 'pending' | 'resolved';
}>;

const statusLabel: Record<TicketSummaryProps['status'], string> = {
  open: 'Open', pending: 'Pending', resolved: 'Resolved',
};

export function TicketSummary({ id, title, status }: TicketSummaryProps) {
  return (
    <article className="min-w-0 rounded-control bg-surface p-4 text-text shadow-panel">
      <h2 className="break-words font-semibold">{title}</h2>
      {/* Use the canonical Badge if it exists in the target repository. */}
      <p className="mt-2 text-label">Status: {statusLabel[status]}</p>
      <Link
        href={`/tickets/${encodeURIComponent(id)}`}
        className="mt-4 inline-flex min-h-11 items-center rounded-control bg-action px-4 text-action-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
      >
        View ticket<span className="sr-only">: {title}</span>
      </Link>
    </article>
  );
}
