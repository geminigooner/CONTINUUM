import React, { useEffect, useRef } from 'react';

// Exact palette from prompt
const COLORS = {
  bg: '#07090E',
  cobalt: '#2E5BFF',
  violet: '#7952FF',
  periwinkle: '#94A3B8'
};

interface Particle {
  id: number;
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  cluster: number;
  glow: number;
  vecCoord: string;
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
      
      const v1 = ((x / width) * 2 - 1 + (Math.random() - 0.5) * 0.08).toFixed(2);
      const v2 = (-(y / height) * 2 + 1 + (Math.random() - 0.5) * 0.08).toFixed(2);
      const v3 = (Math.cos(clusterIdx * 1.8 + i * 0.15) * 0.7 + (Math.random() - 0.5) * 0.08).toFixed(2);
      const vecCoord = `v_${i + 1} = [${v1}, ${v2}, ${v3}]`;

      particles.push({
        id: i + 1,
        x,
        y,
        baseX: x,
        baseY: y,
        cluster: clusterIdx,
        glow: 0,
        vecCoord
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

      // Progressive optical distortion: Normal at center, warped and expanding at edges
      const getDistortedPos = (px: number, py: number, dist: number) => {
          const normalized = Math.min(1.2, dist / LENS_RADIUS);
          // Curve gives subtle magnification at center (1.1x), curving and expanding outward towards the edges (up to ~1.85x)
          const distortion = 1.1 + Math.pow(normalized, 2.5) * 0.75; 
          return {
              x: lensX + (px - lensX) * distortion,
              y: lensY + (py - lensY) * distortion
          };
      };

      // Pass 3: Vector Connections (Inside Lens with optical curve bending & Proximity Glow)
      const step = IS_MOBILE ? 3 : 2; 
      const standardLines: Array<{ pos1: any, cpx: number, cpy: number, pos2: any }> = [];
      const glowingLines: Array<{ 
        pos1: any, 
        cpx: number, 
        cpy: number, 
        pos2: any, 
        prox: number, 
        isCoupled: boolean,
        pulse: number 
      }> = [];

      for (let i = 0; i < inLensParticles.length; i += step) {
          const p = inLensParticles[i];
          const pos1 = getDistortedPos(p.x, p.y, (p as any).distToLens);

          for (let j = i + 1; j < inLensParticles.length; j += step) {
              const p2 = inLensParticles[j];
              const d2x = p2.x - p.x;
              const d2y = p2.y - p.y;
              const dist2 = Math.sqrt(d2x * d2x + d2y * d2y);
              
              if (dist2 < 44) {
                 const pos2 = getDistortedPos(p2.x, p2.y, (p2 as any).distToLens);

                 // Compute distorted midpoint to curve the line radially outward like bending light
                 const mx = (p.x + p2.x) * 0.5;
                 const my = (p.y + p2.y) * 0.5;
                 const mdx = mx - lensX;
                 const mdy = my - lensY;
                 const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
                 const mpos = getDistortedPos(mx, my, mdist);

                 // Quadratic bezier control point forcing arc through distorted midpoint
                 const cpx = 2 * mpos.x - 0.5 * (pos1.x + pos2.x);
                 const cpy = 2 * mpos.y - 0.5 * (pos1.y + pos2.y);

                 const isCoupled = (p.cluster % 2 !== p2.cluster % 2);
                 const prox = Math.max(0, 1 - (mdist / (LENS_RADIUS * 0.45)));

                 if (prox > 0.05) {
                   const pulse = 0.65 + 0.35 * Math.sin(time * 5.5 + (p.id * 0.2 + p2.id * 0.3));
                   glowingLines.push({ pos1, cpx, cpy, pos2, prox, isCoupled, pulse });
                 } else {
                   standardLines.push({ pos1, cpx, cpy, pos2 });
                 }
              }
          }
      }

      // 1. Draw standard background lines
      if (standardLines.length > 0) {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(148, 163, 184, 0.25)`; 
        ctx.lineWidth = IS_MOBILE ? 0.35 : 0.5;
        for (let k = 0; k < standardLines.length; k++) {
          const l = standardLines[k];
          ctx.moveTo(l.pos1.x, l.pos1.y);
          ctx.quadraticCurveTo(l.cpx, l.cpy, l.pos2.x, l.pos2.y);
        }
        ctx.stroke();
      }

      // 2. Draw proximity glowing & flashing coupled purple/blue lines
      if (glowingLines.length > 0) {
        for (let k = 0; k < glowingLines.length; k++) {
          const l = glowingLines[k];
          const brightness = l.prox * l.pulse;
          
          ctx.beginPath();
          ctx.moveTo(l.pos1.x, l.pos1.y);
          ctx.quadraticCurveTo(l.cpx, l.cpy, l.pos2.x, l.pos2.y);
          
          if (l.isCoupled) {
            // Coupled Purple & Blue gradient line
            const grad = ctx.createLinearGradient(l.pos1.x, l.pos1.y, l.pos2.x, l.pos2.y);
            const alpha1 = Math.min(0.95, 0.35 + brightness * 0.6);
            const alpha2 = Math.min(0.95, 0.35 + brightness * 0.6);
            grad.addColorStop(0, `rgba(46, 91, 255, ${alpha1})`);   // Cobalt blue
            grad.addColorStop(1, `rgba(121, 82, 255, ${alpha2})`);  // Violet purple
            
            // Soft halo bloom when directly centered over intersection
            if (brightness > 0.25) {
              ctx.save();
              ctx.strokeStyle = `rgba(168, 85, 247, ${brightness * 0.35})`;
              ctx.lineWidth = (IS_MOBILE ? 1.5 : 2.4) * brightness;
              ctx.stroke();
              ctx.restore();
            }

            ctx.strokeStyle = grad;
            ctx.lineWidth = (IS_MOBILE ? 0.6 : 0.9) + brightness * 0.9;
          } else {
            ctx.strokeStyle = `rgba(148, 163, 184, ${0.25 + brightness * 0.45})`;
            ctx.lineWidth = (IS_MOBILE ? 0.4 : 0.6) + brightness * 0.5;
          }
          ctx.stroke();
        }
      }

      // Pass 4: Render Inside Particles
      for (let i = 0; i < inLensParticles.length; i++) {
        const p = inLensParticles[i];
        const dist = (p as any).distToLens;
        const pos = getDistortedPos(p.x, p.y, dist);
        const normalizedDist = Math.min(1, dist / LENS_RADIUS);
        
        let edgeSoftness = Math.max(0, 1 - normalizedDist);
        // Optical expansion: nodes gently scale and expand as they approach the glass boundary
        let size = 1.7 + (edgeSoftness * 1.1) + Math.pow(normalizedDist, 2.2) * 1.3;
        let alpha = 0.7 + (edgeSoftness * 0.3);

        // Center proximity boost
        if (dist < LENS_RADIUS * 0.4) {
          const prox = (1 - dist / (LENS_RADIUS * 0.4));
          const proxFlash = prox * (0.6 + 0.4 * Math.sin(time * 5.5 + p.id * 0.3));
          alpha = Math.min(1.0, alpha + proxFlash * 0.3);
          size += proxFlash * 0.6;
        }
        
        // Chromatic Aberration at Lens Periphery
        const isPeriphery = dist > LENS_RADIUS * 0.6;
        const aberration = isPeriphery ? Math.pow((dist - LENS_RADIUS * 0.6) / (LENS_RADIUS * 0.4), 2) * (IS_MOBILE ? 6 : 10) : 0;
        
        if (aberration > 0 && dist > 0) {
          const dx = pos.x - lensX;
          const dy = pos.y - lensY;
          const pDist = Math.sqrt(dx*dx + dy*dy) || 1;
          
          // Red Shift
          ctx.fillStyle = `rgba(255, 60, 100, ${alpha * 0.65})`;
          ctx.beginPath();
          ctx.arc(pos.x + (dx/pDist)*aberration, pos.y + (dy/pDist)*aberration, size * 0.85, 0, Math.PI*2);
          ctx.fill();
          
          // Cyan Shift
          ctx.fillStyle = `rgba(0, 200, 255, ${alpha * 0.65})`;
          ctx.beginPath();
          ctx.arc(pos.x - (dx/pDist)*aberration, pos.y - (dy/pDist)*aberration, size * 0.85, 0, Math.PI*2);
          ctx.fill();
        }

        ctx.fillStyle = p.cluster % 2 === 0 ? COLORS.cobalt : COLORS.violet;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
      }

      // Pass 5: Coordinate Overlay (Targeting Center Node)
      let targetParticle: Particle | null = null;
      let minTargetDist = Infinity;

      for (let i = 0; i < inLensParticles.length; i++) {
        const p = inLensParticles[i];
        const dist = (p as any).distToLens;
        if (dist < minTargetDist) {
          minTargetDist = dist;
          targetParticle = p;
        }
      }

      if (targetParticle && minTargetDist < LENS_RADIUS * 0.5) {
        const dist = (targetParticle as any).distToLens;
        const pos = getDistortedPos(targetParticle.x, targetParticle.y, dist);
        const targetAlpha = Math.max(0, 1 - (minTargetDist / (LENS_RADIUS * 0.5)));

        ctx.save();

        // 1. Subtle target reticle around node
        ctx.strokeStyle = `rgba(148, 163, 184, ${0.45 * targetAlpha})`;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 6.5 + Math.sin(time * 3) * 0.7, 0, Math.PI * 2);
        ctx.stroke();

        // Crosshairs
        const tick = 2.5;
        ctx.beginPath();
        ctx.moveTo(pos.x - 8, pos.y); ctx.lineTo(pos.x - 8 + tick, pos.y);
        ctx.moveTo(pos.x + 8 - tick, pos.y); ctx.lineTo(pos.x + 8, pos.y);
        ctx.moveTo(pos.x, pos.y - 8); ctx.lineTo(pos.x, pos.y - 8 + tick);
        ctx.moveTo(pos.x, pos.y + 8 - tick); ctx.lineTo(pos.x, pos.y + 8);
        ctx.stroke();

        // 2. Angled Leader line to coordinate label
        const leaderStartX = pos.x + 5;
        const leaderStartY = pos.y - 5;
        const cornerX = pos.x + 14;
        const cornerY = pos.y - 12;
        const leaderEndX = cornerX + 115;

        ctx.beginPath();
        ctx.moveTo(leaderStartX, leaderStartY);
        ctx.lineTo(cornerX, cornerY);
        ctx.lineTo(leaderEndX, cornerY);
        ctx.strokeStyle = `rgba(121, 82, 255, ${0.4 * targetAlpha})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();

        // 3. Faint backdrop badge for legibility
        ctx.fillStyle = `rgba(7, 9, 14, ${0.65 * targetAlpha})`;
        ctx.fillRect(cornerX + 2, cornerY - 14, 110, 13);

        // 4. Coordinate Text Label
        ctx.font = '9.5px ui-monospace, SFMono-Regular, "JetBrains Mono", Menlo, monospace';
        ctx.fillStyle = `rgba(226, 232, 240, ${0.9 * targetAlpha})`;
        ctx.fillText(targetParticle.vecCoord, cornerX + 5, cornerY - 4);

        ctx.restore();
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
