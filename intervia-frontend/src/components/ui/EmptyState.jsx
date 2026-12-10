import { MapPin } from 'lucide-react';

export default function EmptyState({ title, description, icon: Icon = MapPin, role, children }) {
  return (
    <section className="dashboard-card catalog-state" role={role}>
      <span className="icon-tile icon-tile--sage"><Icon size={22} aria-hidden="true" /></span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {children}
    </section>
  );
}
