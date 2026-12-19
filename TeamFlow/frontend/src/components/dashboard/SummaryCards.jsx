
import StatCard from "../common/StatCard";

function SummaryCards({ cards = [] }) {
  return (
    <div className="summary-grid">
      {cards.map((card) => (
        <StatCard
          key={card.title}
          title={card.title}
          value={card.value}
          description={card.description}
          icon={card.icon}
        />
      ))}
    </div>
  );
}

export default SummaryCards;
