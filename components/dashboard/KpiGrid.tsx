import { KpiCard, type KpiCardProps } from "./KpiCard";

export function KpiGrid({
  cards,
  highlightedId,
}: {
  cards: KpiCardProps[];
  highlightedId?: string | null;
}) {
  return (
    <section aria-label="Sensor readings">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:gap-4">
        {cards.map((card) => (
          <KpiCard
            key={card.id}
            {...card}
            highlight={card.id === highlightedId}
          />
        ))}
      </div>
    </section>
  );
}
