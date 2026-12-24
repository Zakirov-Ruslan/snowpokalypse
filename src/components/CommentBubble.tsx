import { motion } from 'framer-motion';
import GlitchText from './GlitchText';

interface CommentBubbleProps {
  text: string;
  glitch: boolean;
  glitchIntensity?: number;
  isLatest?: boolean;
}

export default function CommentBubble({
  text,
  glitch,
  glitchIntensity = 0.09,
  isLatest = true,
}: CommentBubbleProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 26, scale: 0.88 }}
      animate={{ opacity: isLatest ? 1 : 0.72, y: 0, scale: isLatest ? 1 : 0.94 }}
      exit={{ opacity: 0, y: -20, scale: 0.85 }}
      transition={{ type: 'spring', stiffness: 430, damping: 32 }}
      className="pointer-events-none relative mx-auto w-fit max-w-[min(88vw,34rem)] rounded-2xl border border-red-200/80 bg-white/95 px-4 py-2.5 text-center text-sm font-medium leading-snug text-slate-800 shadow-xl shadow-black/30 sm:text-base"
    >
      <GlitchText text={text} active={glitch} intensity={glitchIntensity} />
      <span
        className="absolute -bottom-1.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 border-b border-r border-red-200/80 bg-white/95"
        aria-hidden="true"
      />
    </motion.div>
  );
}
