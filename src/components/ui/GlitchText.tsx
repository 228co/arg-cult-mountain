import { motion } from "framer-motion";

interface GlitchTextProps {
  text: string;
  className?: string;
  active?: boolean;
}

export function GlitchText({ text, className = "", active = true }: GlitchTextProps) {
  if (!active) return <span className={className}>{text}</span>;

  return (
    <motion.span
      className={`glitch-text ${className}`}
      data-text={text}
      animate={{ x: [0, -1, 2, -1, 0] }}
      transition={{ duration: 0.3, repeat: Infinity, repeatType: "reverse", ease: "linear" }}
    >
      {text}
    </motion.span>
  );
}
