import type { MeetingStatus } from '@/types';
 
const map: Record<MeetingStatus, { label: string; cls: string; dot: string }> = {
  pending:    { label: 'Pending',    cls: 'badge badge-pending',    dot: '○' },
  processing: { label: 'Processing', cls: 'badge badge-processing', dot: '◌' },
  done:       { label: 'Done',       cls: 'badge badge-done',       dot: '●' },
  failed:     { label: 'Failed',     cls: 'badge badge-failed',     dot: '✕' },
};
 
export default function StatusBadge({ status }: { status: MeetingStatus }) {
  const { label, cls, dot } = map[status];
  return (
    <span className={cls}>
      {dot} {label}
    </span>
  );
}
 