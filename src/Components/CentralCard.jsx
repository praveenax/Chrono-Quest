import { motion } from "framer-motion";

function CentralCard({ data }) {
  const onImageError = (event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = "./card-placeholder.svg";
  };

  return (
    <motion.div
      className="centralCard centralCardPreview"
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.22 }}
    >
      <img
        className="centralCardImage"
        src={data.image}
        alt={data.title || "Historical event card"}
        onError={onImageError}
      />
      <div className="centralCardText">{data.title}</div>
      <div className="cardActionHint">Choose a gap below</div>
    </motion.div>
  );
}

export default CentralCard;
