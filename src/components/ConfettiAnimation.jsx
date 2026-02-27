import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ConfettiAnimation({ show, onComplete }) {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    if (show) {
      const newParticles = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * 0.5,
        color: ['#39FF14', '#ff3366', '#FFD700', '#00FFFF', '#FF6B6B'][Math.floor(Math.random() * 5)],
        size: Math.random() * 8 + 4,
        rotation: Math.random() * 360
      }));
      setParticles(newParticles);

      const timer = setTimeout(() => {
        setParticles([]);
        onComplete?.();
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  return (
    <AnimatePresence>
      {show && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {particles.map((particle) => (
            <motion.div
              key={particle.id}
              initial={{ 
                x: `${particle.x}vw`, 
                y: -20,
                rotate: 0,
                opacity: 1 
              }}
              animate={{ 
                y: '110vh',
                rotate: particle.rotation + 360,
                opacity: [1, 1, 0]
              }}
              transition={{ 
                duration: 2.5,
                delay: particle.delay,
                ease: 'easeIn'
              }}
              style={{
                position: 'absolute',
                width: particle.size,
                height: particle.size,
                backgroundColor: particle.color,
                borderRadius: Math.random() > 0.5 ? '50%' : '0%'
              }}
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  );
}