import type { ReactNode } from "react";

type SummaryCardProps = {
  title: string;
  value: number | string;
  detail?: string;
  icon: ReactNode;
};

export default function SummaryCard({
  title,
  value,
  detail,
  icon,
}: SummaryCardProps) {
  return (
    <article className="summary-stat-card">
      <div className="summary-stat-icon" aria-hidden="true">
        {icon}
      </div>

      <div className="summary-stat-content">
        <p className="summary-stat-title">{title}</p>
        <strong className="summary-stat-value">{value}</strong>
        {detail && <span className="summary-stat-detail">{detail}</span>}
      </div>
    </article>
  );
}