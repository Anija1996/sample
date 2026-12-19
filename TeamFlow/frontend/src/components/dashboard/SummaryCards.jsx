import StatCard from "../common/StatCard";

function SummaryCards({ cards = [] }) {
  return (
    <div className="summary-grid">
      {cards.map((card, index) => (
        <StatCard
          key={card.title}
          title={card.title}
          value={card.value}
          description={card.description}
          icon={card.icon}
          index={index}
        />
      ))}
    </div>
  );
}

export default SummaryCards;