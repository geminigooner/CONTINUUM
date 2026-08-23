import { motion } from 'motion/react';
import { ArrowRight, Crosshair } from 'lucide-react';

export default function PrimaryCTA() {
  return (
    <motion.button 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.5, ease: "easeOut", delay: 1 }}
      className="group relative flex items-center justify-between w-full px-2 py-2 rounded-full border border-white/10 bg-[#0a0a14]/60 backdrop-blur-xl shadow-2xl overflow-hidden transition-all duration-700 hover:border-[#8a9cff]/40 hover:bg-[#121222]/80"
    >
      {/* Subtle caustic liquid effect on hover behind text */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#8a9cff]/10 to-transparent opacity-0 group-hover:opacity-100 translate-x-[-100%] group-hover:translate-x-[100%] transition-all duration-1000 ease-in-out" />
      
      {/* Left Icon Circle */}
      <div className="w-10 h-10 rounded-full border border-[#8a9cff]/30 bg-[#8a9cff]/10 flex items-center justify-center relative z-10 transition-colors duration-500 group-hover:bg-[#8a9cff]/20">
        <Crosshair size={14} className="text-[#b5c2ff]" strokeWidth={1.5} />
      </div>

      <span className="text-[10px] tracking-[0.25em] uppercase font-light text-[#d9dae6] ml-4 mr-auto relative z-10">
        Enter Observatory
      </span>

      {/* Right Arrow */}
      <div className="w-10 h-10 flex items-center justify-center relative z-10">
        <ArrowRight size={16} strokeWidth={1} className="text-[#565d80] transition-all duration-500 group-hover:text-[#8a9cff] group-hover:translate-x-1" />
      </div>
    </motion.button>
  );
}
