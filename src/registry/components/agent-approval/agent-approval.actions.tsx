import { Pencil } from 'lucide-react';
import { Action } from '@/registry/core/agent-action';
import { agentApprovalStyles as styles } from './agent-approval.styles';

interface DecideProps {
  pending: 'approve' | 'reject' | undefined;
  onApprove: () => void;
  onReject: () => void;
  onEdit: (() => void) | undefined;
}

/** Yes or no, or change it first. */
export function Decide({ pending, onApprove, onReject, onEdit }: DecideProps) {
  const waits = pending !== undefined;
  return (
    <div className={styles.actions}>
      {onEdit && (
        <Action look="quiet" waits={waits} onClick={onEdit}>
          <Pencil aria-hidden />
          Edit
        </Action>
      )}
      <span className={styles.space} />
      <Action look="outline" busy={pending === 'reject'} waits={waits} onClick={onReject}>
        Reject
      </Action>
      <Action look="approve" busy={pending === 'approve'} waits={waits} onClick={onApprove}>
        Approve
      </Action>
    </div>
  );
}
