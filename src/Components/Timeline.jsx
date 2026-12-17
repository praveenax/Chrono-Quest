import TimelineCard from "./TimelineCard";

const ROMAN_NUMERALS = ["I", "II", "III", "IV", "V"];

function Timeline({ tArr, moveTo, emptyTL, count, isStatic }) {
  return (
    <section
      id="timeline"
      className={isStatic ? "timelineStatic" : ""}
      aria-label="Chronology timeline"
    >
      <div className="timelineHeader">
        <div className="subtitle">Timeline</div>
        {!isStatic && (
          <div className="timelineGuide" aria-hidden="true">
            <span>Oldest on the left</span>
            <span className="guideDivider">→</span>
            <span>Newest on the right</span>
          </div>
        )}
      </div>
      <div id="timeline-wrap">
        {tArr.map((v, i) => {
          const isActiveSlot = emptyTL === i && !isStatic;
          return (
            <div
              className={`cardHolder sm_card${isActiveSlot ? " active-slot" : ""}`}
              key={i}
            >
              <div className="ghostnum" aria-hidden="true">
                {ROMAN_NUMERALS[i] || i + 1}
              </div>
              <TimelineCard
                position={i}
                data={v}
                moveTo={moveTo}
                emptyTL={emptyTL}
                count={count}
                isStatic={isStatic}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default Timeline;
