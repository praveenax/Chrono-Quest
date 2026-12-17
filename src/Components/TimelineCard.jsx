import { motion } from "framer-motion";

function TimelineCard({ data, isStatic }) {
  const onImageError = (event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = "./card-placeholder.svg";
  };

  if (!data || data.title === "") {
    return null;
  }

  return (
    <motion.div
      className={isStatic ? "centralCard timelineCardExit" : "centralCard tl"}
      initial={{ opacity: 0, y: 8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.22 }}
    >
      <img
        className="centralCardImage tlImage"
        src={data.image}
        alt={data.title || "Timeline event card"}
        onError={onImageError}
      />
      <div className="centralCardText tlText">{data.title}</div>

      {isStatic && data.time?.display && (
        <div className="centralCardText tlText2">{data.time.display}</div>
      )}
    </motion.div>
  );
}

export default TimelineCard;
