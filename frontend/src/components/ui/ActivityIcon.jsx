import { Phone, Users, Mail, FileText, Bell, CheckSquare, Bookmark } from 'lucide-react';

const CONFIG = {
  call:      { Icon: Phone,       bg: 'rgba(34,197,94,0.12)',   color: '#22C55E' },
  meeting:   { Icon: Users,       bg: 'rgba(43,74,110,0.12)',   color: '#2B4A6E' },
  email:     { Icon: Mail,        bg: 'rgba(63,114,104,0.12)',  color: '#3F7268' },
  note:      { Icon: FileText,    bg: 'rgba(100,116,139,0.12)', color: '#64748B' },
  follow_up: { Icon: Bell,        bg: 'rgba(245,158,11,0.12)',  color: '#F59E0B' },
  task:      { Icon: CheckSquare, bg: 'rgba(239,68,68,0.12)',   color: '#EF4444' },
};

export default function ActivityIcon({ type, size = 15, wrapSize = 9 }) {
  const cfg = CONFIG[type] || { Icon: Bookmark, bg: 'rgba(100,116,139,0.12)', color: '#64748B' };
  const { Icon, bg, color } = cfg;
  const px = wrapSize * 4;
  return (
    <div style={{ width: px, height: px, background: bg, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <Icon size={size} style={{ color }} />
    </div>
  );
}

export const activityBadgeClass = (type) => ({
  call: 'badge-green', meeting: 'badge-blue', email: 'badge-purple',
  note: 'badge-gray', follow_up: 'badge-yellow', task: 'badge-red',
}[type] || 'badge-gray');

export const activityLabel = (type) => ({
  call: 'Call', meeting: 'Meeting', email: 'Email',
  note: 'Note', follow_up: 'Follow Up', task: 'Task',
}[type] || type);
