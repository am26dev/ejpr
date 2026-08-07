import { Badge } from '@/components/ui/Badge';
import {
  TICKET_PRIORITY_LABELS,
  TICKET_PRIORITY_STYLES,
  TICKET_STATUS_LABELS,
  TICKET_STATUS_STYLES,
  type TicketPriority,
  type TicketStatus,
} from '@/lib/constants';
import { SLA_STATE_LABELS, SLA_STATE_STYLES, slaState } from '@/lib/tickets';

export function TicketStatusBadge({ status }: { status: string }) {
  return (
    <Badge className={TICKET_STATUS_STYLES[status as TicketStatus]} dot>
      {TICKET_STATUS_LABELS[status as TicketStatus] ?? status}
    </Badge>
  );
}

export function TicketPriorityBadge({ priority }: { priority: string }) {
  return (
    <Badge className={TICKET_PRIORITY_STYLES[priority as TicketPriority]}>
      {TICKET_PRIORITY_LABELS[priority as TicketPriority] ?? priority}
    </Badge>
  );
}

export function SlaBadge({
  ticket,
}: {
  ticket: { status: string; slaDueAt: Date | null; resolvedAt: Date | null };
}) {
  const state = slaState(ticket);
  return <Badge className={SLA_STATE_STYLES[state]}>{SLA_STATE_LABELS[state]}</Badge>;
}
