import TopBar from './components/TopBar';
import PrimaryCTA from './components/PrimaryCTA';
import NativeCanvasScene from './components/canvas/Scene';

export default function App() {
  return (
    <div className="relative w-full h-[100dvh] bg-[#07090E] text-slate-200 overflow-hidden font-sans selection:bg-[#2E5BFF]/50">
      
      {/* Background Interactive 2D Canvas */}
      <div className="absolute inset-0 z-0">
         <NativeCanvasScene />
      </div>

      <TopBar />
      
      <div className="absolute inset-0 flex flex-col items-center justify-between pb-8 pt-24 z-10 pointer-events-none">
         {/* HUD removed as requested in step 4 */}
         <div className="flex-1" />
         
         <div className="flex flex-col items-center gap-6 mt-auto pointer-events-auto w-full px-6">
           <div className="w-full max-w-[340px]">
             <PrimaryCTA />
           </div>
         </div>
      </div>
    </div>
  )
}
