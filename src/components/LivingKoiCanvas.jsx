import React, { useEffect, useRef } from 'react';

export default function LivingKoiCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let width = (canvas.width = canvas.parentElement.offsetWidth);
    let height = (canvas.height = canvas.parentElement.offsetHeight);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.offsetWidth;
      height = canvas.height = canvas.parentElement.offsetHeight;
    };
    window.addEventListener('resize', handleResize);

    // Mouse tracking
    const mouse = { x: width / 2, y: height / 2, vx: 0, vy: 0, prevX: width / 2, prevY: height / 2, active: false };

    // Water Ripples
    const ripples = [];
    const addRipple = (x, y, radius = 5, strength = 1) => {
      ripples.push({ x, y, radius, maxRadius: 100 + Math.random() * 50, strength, alpha: 0.6 * strength });
    };

    const onMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const currentX = e.clientX - rect.left;
      const currentY = e.clientY - rect.top;

      mouse.vx = currentX - mouse.x;
      mouse.vy = currentY - mouse.y;
      mouse.x = currentX;
      mouse.y = currentY;
      mouse.active = true;

      const speed = Math.hypot(mouse.vx, mouse.vy);
      if (speed > 4 && Math.random() < 0.35) {
        addRipple(mouse.x, mouse.y, 4, Math.min(speed / 10, 1.5));
      }
    };

    const onClick = (e) => {
      const rect = canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      addRipple(clickX, clickY, 8, 2.0);
      addRipple(clickX, clickY, 16, 1.2);
    };

    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('click', onClick);

    // Koi Entity Class
    class Koi {
      constructor(index) {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.angle = Math.random() * Math.PI * 2;
        this.targetAngle = this.angle;
        this.speed = 1.2 + Math.random() * 0.8;
        this.baseSpeed = this.speed;
        this.length = 42 + Math.random() * 16;
        this.width = this.length * 0.22;
        this.colorType = index % 3; // 0 = Kohaku (Orange/White), 1 = Showa (Black/Orange/White), 2 = Platinum/Gold
        this.wiggle = Math.random() * 10;
        this.wiggleSpeed = 0.08 + Math.random() * 0.04;
        this.panicTimer = 0;
      }

      update() {
        this.wiggle += this.wiggleSpeed * (this.speed / this.baseSpeed);

        // Interaction with mouse
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 120 && mouse.active) {
          // Dart away from mouse
          this.targetAngle = Math.atan2(dy, dx);
          this.speed = this.baseSpeed * 2.8;
          this.panicTimer = 35;
          if (Math.random() < 0.2) {
            addRipple(this.x, this.y, 6, 0.9);
          }
        } else if (this.panicTimer > 0) {
          this.panicTimer--;
        } else {
          this.speed += (this.baseSpeed - this.speed) * 0.05;
          // Gentle autonomous turning
          if (Math.random() < 0.02) {
            this.targetAngle += (Math.random() - 0.5) * 1.2;
          }
        }

        // Keep inside bounds
        const margin = 80;
        if (this.x < margin) this.targetAngle = 0;
        if (this.x > width - margin) this.targetAngle = Math.PI;
        if (this.y < margin) this.targetAngle = Math.PI / 2;
        if (this.y > height - margin) this.targetAngle = -Math.PI / 2;

        // Smooth angle rotation
        let angleDiff = this.targetAngle - this.angle;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        this.angle += angleDiff * 0.06;

        this.x += Math.cos(this.angle) * this.speed;
        this.y += Math.sin(this.angle) * this.speed;
      }

      draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        // Soft water shadow underneath
        ctx.save();
        ctx.translate(14, 20);
        ctx.fillStyle = 'rgba(18, 19, 22, 0.04)';
        ctx.beginPath();
        ctx.ellipse(0, 0, this.length * 0.5, this.width * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Undulating Spine calculation
        const spine = [];
        const segments = 8;
        for (let i = 0; i <= segments; i++) {
          const t = i / segments;
          const lateralWiggle = Math.sin(this.wiggle - i * 0.45) * (this.width * 0.35 * t);
          spine.push({
            x: -i * (this.length / segments),
            y: lateralWiggle,
            thickness: Math.sin(Math.PI * (1 - t * 0.85)) * this.width,
          });
        }

        // Draw Fins (Pectoral)
        const finAngle = Math.sin(this.wiggle * 0.8) * 0.25;
        ctx.save();
        ctx.translate(-this.length * 0.2, 0);
        // Left Fin
        ctx.rotate(finAngle);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.beginPath();
        ctx.ellipse(0, -this.width * 1.1, this.width * 0.5, this.width * 0.85, -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(229, 155, 94, 0.4)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Right Fin
        ctx.beginPath();
        ctx.ellipse(0, this.width * 1.1, this.width * 0.5, this.width * 0.85, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Draw Body Shape along spine
        ctx.beginPath();
        // Right side
        for (let i = 0; i <= segments; i++) {
          const p = spine[i];
          const x = p.x;
          const y = p.y + p.thickness * 0.6;
          if (i === 0) ctx.moveTo(x + 8, y - p.thickness * 0.6);
          else ctx.lineTo(x, y);
        }
        // Tail tip
        const last = spine[segments];
        ctx.lineTo(last.x - 10, last.y);
        // Left side
        for (let i = segments; i >= 0; i--) {
          const p = spine[i];
          const x = p.x;
          const y = p.y - p.thickness * 0.6;
          ctx.lineTo(x, y);
        }
        ctx.closePath();

        // Base Body Color (Ivory / Warm White)
        const bodyGrad = ctx.createLinearGradient(0, -this.width, 0, this.width);
        bodyGrad.addColorStop(0, '#FFFFFF');
        bodyGrad.addColorStop(0.5, '#F7F5EE');
        bodyGrad.addColorStop(1, '#ECE6D8');
        ctx.fillStyle = bodyGrad;
        ctx.fill();

        // Decorative Markings (Japanese Kohaku / Sanke)
        ctx.save();
        ctx.clip(); // Clip pattern to body

        if (this.colorType === 0) {
          // Kohaku: Terracotta / Vermilion Red Patches
          ctx.fillStyle = '#C27838'; // Cognac vermilion
          ctx.beginPath();
          ctx.ellipse(-this.length * 0.25, -2, this.width * 0.8, this.width * 0.5, 0.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#A66027';
          ctx.beginPath();
          ctx.ellipse(-this.length * 0.6, 2, this.width * 0.6, this.width * 0.4, -0.3, 0, Math.PI * 2);
          ctx.fill();
        } else if (this.colorType === 1) {
          // Sanke: Terracotta + Sumi Ink Black
          ctx.fillStyle = '#C27838';
          ctx.beginPath();
          ctx.ellipse(-this.length * 0.2, 0, this.width * 0.9, this.width * 0.5, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#1E2024';
          ctx.beginPath();
          ctx.ellipse(-this.length * 0.45, -3, this.width * 0.45, this.width * 0.35, 0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(-this.length * 0.7, 2, this.width * 0.35, this.width * 0.25, -0.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Gold / Champagne
          ctx.fillStyle = '#D99B52';
          ctx.beginPath();
          ctx.ellipse(-this.length * 0.3, 0, this.width * 0.8, this.width * 0.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Tail Fin
        ctx.save();
        ctx.translate(last.x, last.y);
        const tailWiggle = Math.sin(this.wiggle - 3.5) * 0.4;
        ctx.rotate(tailWiggle);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-15, -12, -26, -10);
        ctx.quadraticCurveTo(-20, 0, -26, 10);
        ctx.quadraticCurveTo(-15, 12, 0, 0);
        ctx.fill();
        ctx.strokeStyle = 'rgba(229, 155, 94, 0.4)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();

        ctx.restore();
      }
    }

    // Instantiate 5 peaceful Koi fish
    const koiList = Array.from({ length: 5 }, (_, i) => new Koi(i));

    // Floating Lotus Leaves
    const lilyPads = [
      { x: width * 0.15, y: height * 0.25, r: 42, angle: 0.4 },
      { x: width * 0.82, y: height * 0.35, r: 54, angle: 1.2 },
      { x: width * 0.22, y: height * 0.78, r: 48, angle: 2.1 },
      { x: width * 0.88, y: height * 0.82, r: 38, angle: 0.8 },
    ];

    // Main Render Loop
    let time = 0;
    const animate = () => {
      time += 0.015;
      ctx.clearRect(0, 0, width, height);

      // 1. Water subtle ambient caustics / gradient
      const ambientGrad = ctx.createRadialGradient(
        width * 0.5 + Math.sin(time * 0.3) * 60,
        height * 0.4 + Math.cos(time * 0.2) * 40,
        20,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.7
      );
      ambientGrad.addColorStop(0, 'rgba(253, 252, 249, 0.95)');
      ambientGrad.addColorStop(0.6, 'rgba(247, 245, 239, 0.85)');
      ambientGrad.addColorStop(1, 'rgba(240, 236, 227, 0.75)');
      ctx.fillStyle = ambientGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Render and update Ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += 1.4;
        r.alpha -= 0.008;

        if (r.alpha <= 0 || r.radius >= r.maxRadius) {
          ripples.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(194, 120, 56, ${r.alpha * 0.35})`;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Inner secondary ring
        if (r.radius > 15) {
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius * 0.65, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(18, 19, 22, ${r.alpha * 0.12})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        ctx.restore();
      }

      // 3. Update & Draw Koi
      koiList.forEach((koi) => {
        koi.update();
        koi.draw(ctx);
      });

      // 4. Draw Floating Lily Pads with soft shadows
      lilyPads.forEach((pad) => {
        const bobX = Math.sin(time + pad.angle) * 3;
        const bobY = Math.cos(time * 0.8 + pad.angle) * 3;
        const px = pad.x + bobX;
        const py = pad.y + bobY;

        // Shadow
        ctx.save();
        ctx.translate(px + 8, py + 12);
        ctx.fillStyle = 'rgba(18, 19, 22, 0.04)';
        ctx.beginPath();
        ctx.arc(0, 0, pad.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Lily Pad Body (Subtle Sage / Moss Green)
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(pad.angle + Math.sin(time * 0.5) * 0.05);

        ctx.fillStyle = '#E8EFE6';
        ctx.strokeStyle = '#CAD8C7';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        // Cutout slice in the pad
        ctx.arc(0, 0, pad.r, 0.25, Math.PI * 1.9);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Pad Veins
        ctx.strokeStyle = 'rgba(176, 194, 172, 0.6)';
        ctx.lineWidth = 0.8;
        for (let a = 0.5; a < Math.PI * 1.8; a += 0.5) {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * pad.r * 0.85, Math.sin(a) * pad.r * 0.85);
          ctx.stroke();
        }
        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('click', onClick);
    };
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-auto">
      <canvas ref={canvasRef} className="w-full h-full block cursor-crosshair" />
      {/* Subtle organic vignetting */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-transparent to-cream-100/90" />
      {/* Hint label */}
      <div className="absolute bottom-4 right-6 pointer-events-none text-[11px] font-mono uppercase tracking-widest text-obsidian/40 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-cognac animate-pulse" />
        Interactive Water Surface — Move or Click
      </div>
    </div>
  );
}

