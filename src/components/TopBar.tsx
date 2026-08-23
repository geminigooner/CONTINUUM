import { motion } from 'motion/react';
import { Menu, CircleDashed } from 'lucide-react';

export default function TopBar() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
      className="absolute top-0 left-0 right-0 p-6 flex justify-between items-start z-20 pointer-events-auto"
    >
      <div className="flex gap-4 items-start">
        <div className="mt-1">
          <CircleDashed size={20} className="text-[#8a9cff]" strokeWidth={1.5} />
        </div>
        <div className="flex flex-col gap-1">
          <h1 className="text-[11px] tracking-[0.3em] font-medium text-[#d9dae6] uppercase">
            Amanda × Gemini
          </h1>
          <span className="text-[9px] tracking-widest text-[#565d80] font-light uppercase">
            interaction observatory
          </span>
        </div>
      </div>
      
      <button className="w-10 h-10 rounded-full border border-white/5 bg-white/5 backdrop-blur-md flex items-center justify-center text-[#d9dae6] hover:bg-white/10 transition-colors duration-500">
        <Menu strokeWidth={1} size={18} />
      </button>
    </motion.div>
  );
}
