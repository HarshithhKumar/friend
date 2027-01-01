type Variant = "plans" | "calendar" | "cards" | "detail";

export function PullupSkeleton({ label, variant = "plans" }: { label: string; variant?: Variant }) {
  return (
    <section className={`v33-skeleton v33-skeleton-${variant}`} role="status" aria-label={label}>
      <p className="v33-loading-label">{label}</p>
      <div className="v33-skeleton-layout" aria-hidden="true">
        {variant === "calendar" ? (
          <div className="v33-skeleton-calendar">
            {Array.from({ length: 35 }, (_, index) => <span key={index} className="v33-placeholder" />)}
          </div>
        ) : (
          Array.from({ length: variant === "detail" ? 2 : 3 }, (_, index) => (
            <div className="v33-skeleton-card" key={index}>
              <div className="v33-placeholder v33-skeleton-art" />
              <div className="v33-skeleton-lines">
                <div className="v33-placeholder v33-skeleton-title" />
                <div className="v33-placeholder v33-skeleton-line" />
                <div className="v33-placeholder v33-skeleton-short" />
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
