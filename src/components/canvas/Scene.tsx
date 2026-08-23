import React, { useEffect, useRef } from 'react';

// Exact palette from prompt
const COLORS = {
  bg: '#07090E',
  cobalt: '#2E5BFF',
  violet: '#7952FF',
  periwinkle: '#94A3B8'
};

interface Particle {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  cluster: number;
  glow: number;
}

export default function NativeCanvasScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    window.addEventListener('resize', handleResize);

    const IS_MOBILE = width < 768;
    const NUM_PARTICLES = IS_MOBILE ? 800 : 1600;

    const CLUSTERS = [
      { x: width * 0.3, y: height * 0.3 },
      { x: width * 0.7, y: height * 0.4 },
      { x: width * 0.5, y: height * 0.7 },
      { x: width * 0.8, y: height * 0.8 }
    ];

    const particles: Particle[] = [];
    for (let i = 0; i < NUM_PARTICLES; i++) {
      const clusterIdx = Math.floor(Math.random() * CLUSTERS.length);
      const cluster = CLUSTERS[clusterIdx];
      
      const radius = (Math.random() + Math.random() + Math.random()) / 3 * (Math.min(width, height) * 0.4);
      const angle = Math.random() * Math.PI * 2;
      
      const x = cluster.x + Math.cos(angle) * radius;
      const y = cluster.y + Math.sin(angle) * radius;
      
      particles.push({
        x, y, baseX: x, baseY: y, cluster: clusterIdx, glow: 0
      });
    }

    let lensX = width / 2;
    let lensY = height / 2;
    let targetLensX = lensX;
    let targetLensY = lensY;
    let idleFrames = 0;
    
    const handlePointerMove = (e: PointerEvent) => {
      targetLensX = e.clientX;
      targetLensY = e.clientY;
      idleFrames = 0; 
    };
    window.addEventListener('pointermove', handlePointerMove);

    let animationFrameId: number;

    const render = () => {
      const LENS_RADIUS = Math.min(width, height) * 0.35;
      const time = Date.now() * 0.001;
      
      idleFrames++;
      
      if (idleFrames > 120) {
         targetLensX = width / 2 + Math.cos(time * 0.4) * (width * 0.25);
         targetLensY = height / 2 + Math.sin(time * 0.3) * (height * 0.25);
      }
      
      lensX += (targetLensX - lensX) * 0.05;
      lensY += (targetLensY - lensY) * 0.05;

      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      const inLensParticles: Particle[] = [];
      const outLensParticles: Particle[] = [];

      // Pass 1: Math Updates & Bloom (Batched)
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        
        p.x = p.baseX + Math.sin(time * 0.5 + p.baseY * 0.01) * 15;
        p.y = p.baseY + Math.cos(time * 0.5 + p.baseX * 0.01) * 15;

        const dx = p.x - lensX;
        const dy = p.y - lensY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        (p as any).distToLens = dist;
        (p as any).isInsideLens = dist < LENS_RADIUS;

        if ((p as any).isInsideLens) {
          p.glow = 1.0;
          inLensParticles.push(p);
        } else {
          p.glow = Math.max(0, p.glow - 0.02);
          outLensParticles.push(p);
        }

        if (p.glow > 0.05) {
            ctx.beginPath();
            const color = p.cluster % 2 === 0 ? '46,91,255' : '121,82,255';
            ctx.fillStyle = `rgba(${color}, ${p.glow * 0.06})`;
            ctx.arc(p.x, p.y, 14 * p.glow, 0, Math.PI * 2);
            ctx.fill();
        }
      }
      ctx.globalCompositeOperation = 'source-over';

      // Pass 2: Render Outside Particles
      for (let i = 0; i < outLensParticles.length; i++) {
        const p = outLensParticles[i];
        let size = 1.0;
        let alpha = 0.15;
        
        if (p.glow > 0) {
          size = 1.0 + (p.glow * 0.5);
          alpha = 0.15 + (p.glow * 0.5); 
          ctx.fillStyle = p.cluster % 2 === 0 ? COLORS.cobalt : COLORS.violet;
        } else {
          ctx.fillStyle = COLORS.periwinkle;
          alpha = 0.15 + (Math.sin(time * 3 + p.x * 0.1) * 0.05); 
        }
        
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1.0;

      // --- LENS OPTICS & CLIP ---
      ctx.save();
      ctx.beginPath();
      ctx.arc(lensX, lensY, LENS_RADIUS, 0, Math.PI * 2);
      ctx.clip(); // Ensure heavy optical refraction slices perfectly at the rim

      // Progressive optical distortion: Normal at center, warped at edges
      const getDistortedPos = (px: number, py: number, dist: number) => {
          const normalized = Math.min(1, dist / LENS_RADIUS);
          // Curve gives 1.0x (normal) at center, ramping up to 1.7x (warped) at the very edge
          const distortion = 1.0 + Math.pow(normalized, 3) * 0.7; 
          return {
              x: lensX + (px - lensX) * distortion,
              y: lensY + (py - lensY) * distortion
          };
      };

      // Pass 3: Vector Connections (Inside Lens)
      ctx.beginPath();
      ctx.strokeStyle = `rgba(148, 163, 184, 0.25)`; 
      ctx.lineWidth = IS_MOBILE ? 0.3 : 0.5;
      
      const step = IS_MOBILE ? 3 : 2; 
      for (let i = 0; i < inLensParticles.length; i += step) {
          const p = inLensParticles[i];
          const pos1 = getDistortedPos(p.x, p.y, (p as any).distToLens);

          for (let j = i + 1; j < inLensParticles.length; j += step) {
              const p2 = inLensParticles[j];
              const d2x = p2.x - p.x;
              const d2y = p2.y - p.y;
              const dist2 = Math.sqrt(d2x * d2x + d2y * d2y);
              
              if (dist2 < 40) {
                 const pos2 = getDistortedPos(p2.x, p2.y, (p2 as any).distToLens);
                 ctx.moveTo(pos1.x, pos1.y);
                 ctx.lineTo(pos2.x, pos2.y);
              }
          }
      }
      ctx.stroke(); 

      // Pass 4: Render Inside Particles
      for (let i = 0; i < inLensParticles.length; i++) {
        const p = inLensParticles[i];
        const dist = (p as any).distToLens;
        const pos = getDistortedPos(p.x, p.y, dist);
        
        let edgeSoftness = Math.max(0, 1 - (dist / LENS_RADIUS));
        let size = 1.8 + (edgeSoftness * 1.5);
        let alpha = 0.7 + (edgeSoftness * 0.3);
        
        // Chromatic Aberration at Lens Periphery
        const isPeriphery = dist > LENS_RADIUS * 0.65;
        const aberration = isPeriphery ? Math.pow((dist - LENS_RADIUS * 0.65) / (LENS_RADIUS * 0.35), 2) * (IS_MOBILE ? 6 : 10) : 0;
        
        if (aberration > 0 && dist > 0) {
          const dx = pos.x - lensX;
          const dy = pos.y - lensY;
          const pDist = Math.sqrt(dx*dx + dy*dy) || 1;
          
          // Red Shift
          ctx.fillStyle = `rgba(255, 60, 100, ${alpha * 0.6})`;
          ctx.beginPath();
          ctx.arc(pos.x + (dx/pDist)*aberration, pos.y + (dy/pDist)*aberration, size * 0.8, 0, Math.PI*2);
          ctx.fill();
          
          // Cyan Shift
          ctx.fillStyle = `rgba(0, 200, 255, ${alpha * 0.6})`;
          ctx.beginPath();
          ctx.arc(pos.x - (dx/pDist)*aberration, pos.y - (dy/pDist)*aberration, size * 0.8, 0, Math.PI*2);
          ctx.fill();
        }

        ctx.fillStyle = p.cluster % 2 === 0 ? COLORS.cobalt : COLORS.violet;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
      }
      

      
      ctx.restore(); // END CLIP

      // Pass 6: Real Glass Highlights and Surface Sheen
      
      // Diagonal glossy sheen across the glass
      const sheen = ctx.createLinearGradient(
          lensX - LENS_RADIUS, lensY - LENS_RADIUS,
          lensX + LENS_RADIUS, lensY + LENS_RADIUS
      );
      sheen.addColorStop(0, 'rgba(255,255,255,0.08)');
      sheen.addColorStop(0.3, 'rgba(255,255,255,0)');
      sheen.addColorStop(0.7, 'rgba(46,91,255,0)');
      sheen.addColorStop(1, 'rgba(121,82,255,0.06)');
      
      ctx.fillStyle = sheen;
      ctx.beginPath();
      ctx.arc(lensX, lensY, LENS_RADIUS, 0, Math.PI * 2);
      ctx.fill();

      // Sharp Specular Highlight (Top Left curve reflecting a light source)
      ctx.beginPath();
      ctx.arc(lensX, lensY, LENS_RADIUS * 0.95, Math.PI + 0.15, Math.PI * 1.5 - 0.2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = IS_MOBILE ? 3 : 5;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Secondary Soft Reflection (Bottom Right curve catching ambient environment light)
      ctx.beginPath();
      ctx.arc(lensX, lensY, LENS_RADIUS * 0.97, Math.PI * 2 - 0.2, Math.PI * 2 + 0.5);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = IS_MOBILE ? 2 : 3;
      ctx.lineCap = 'round';
      ctx.stroke();
      
      // Very faint crisp outer glass edge
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(lensX, lensY, LENS_RADIUS, 0, Math.PI * 2);
      ctx.stroke();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="w-full h-full block" 
      style={{ touchAction: 'none' }}
    />
  );
}
