import React, { useRef, useEffect, useCallback } from 'react';
import { useCarbonIntensity } from '../../hooks/useCarbonIntensity';

/**
 * EnergyOrb - The visual heart of the Carbon-Aware demo
 * 
 * This canvas-based particle system dramatically adapts to carbon intensity:
 * - CLEAN: 400 particles, 60fps, vibrant connections, pulsing core
 * - DIRTY: 50 particles, 15fps, glitchy jitter, dim core
 */
export const EnergyOrb = () => {
    const canvasRef = useRef(null);
    const { intensity, isDirty, isClean, level } = useCarbonIntensity();
    const requestRef = useRef();
    const particlesRef = useRef([]);
    const configRef = useRef(null);
    const lastFrameTime = useRef(0);
    const fpsRef = useRef(60);

    // Configuration that dramatically adapts to intensity
    const getConfig = useCallback(() => {
        if (isDirty) {
            return {
                particleCount: 40,
                speed: 0.15,
                baseColor: { r: 255, g: 51, b: 85 },
                glowIntensity: 0,
                connectionDistance: 0,
                connectionOpacity: 0,
                coreSize: 60,
                coreGlow: 10,
                corePulseSpeed: 0.002,
                enableGlitch: true,
                enableConnections: false,
                particleSize: { min: 1, max: 2 },
                trailLength: 0,
                frameSkip: 4, // Render every 4th frame (~15fps)
            };
        } else if (isClean) {
            return {
                particleCount: 350,
                speed: 1.8,
                baseColor: { r: 0, g: 255, b: 157 },
                glowIntensity: 25,
                connectionDistance: 120,
                connectionOpacity: 0.4,
                coreSize: 100,
                coreGlow: 40,
                corePulseSpeed: 0.008,
                enableGlitch: false,
                enableConnections: true,
                particleSize: { min: 1.5, max: 4 },
                trailLength: 3,
                frameSkip: 1, // Full 60fps
            };
        } else {
            // Moderate
            return {
                particleCount: 150,
                speed: 0.8,
                baseColor: { r: 255, g: 221, b: 0 },
                glowIntensity: 10,
                connectionDistance: 70,
                connectionOpacity: 0.2,
                coreSize: 80,
                coreGlow: 20,
                corePulseSpeed: 0.004,
                enableGlitch: false,
                enableConnections: true,
                particleSize: { min: 1, max: 3 },
                trailLength: 1,
                frameSkip: 2, // ~30fps
            };
        }
    }, [isDirty, isClean]);

    // Initialize particles with orbital motion
    const initParticles = useCallback((width, height, config) => {
        const centerX = width / 2;
        const centerY = height / 2;
        const particles = [];

        for (let i = 0; i < config.particleCount; i++) {
            // Create particles in orbital rings around center
            const angle = Math.random() * Math.PI * 2;
            const radius = 100 + Math.random() * Math.min(width, height) * 0.35;
            const orbitSpeed = (Math.random() - 0.5) * config.speed * 0.02;

            particles.push({
                x: centerX + Math.cos(angle) * radius,
                y: centerY + Math.sin(angle) * radius,
                angle,
                radius,
                orbitSpeed,
                size: config.particleSize.min + Math.random() * (config.particleSize.max - config.particleSize.min),
                opacity: 0.5 + Math.random() * 0.5,
                pulseOffset: Math.random() * Math.PI * 2,
            });
        }
        return particles;
    }, []);

    // Transition particles smoothly between states
    const transitionParticles = useCallback((width, height, newConfig) => {
        const centerX = width / 2;
        const centerY = height / 2;
        const currentCount = particlesRef.current.length;
        const targetCount = newConfig.particleCount;

        if (targetCount > currentCount) {
            // Add particles
            for (let i = currentCount; i < targetCount; i++) {
                const angle = Math.random() * Math.PI * 2;
                const radius = 100 + Math.random() * Math.min(width, height) * 0.35;
                particlesRef.current.push({
                    x: centerX + Math.cos(angle) * radius,
                    y: centerY + Math.sin(angle) * radius,
                    angle,
                    radius,
                    orbitSpeed: (Math.random() - 0.5) * newConfig.speed * 0.02,
                    size: newConfig.particleSize.min + Math.random() * (newConfig.particleSize.max - newConfig.particleSize.min),
                    opacity: 0,
                    pulseOffset: Math.random() * Math.PI * 2,
                });
            }
        } else if (targetCount < currentCount) {
            // Remove particles
            particlesRef.current = particlesRef.current.slice(0, targetCount);
        }

        // Update existing particles' properties
        particlesRef.current.forEach(p => {
            p.orbitSpeed = (Math.random() - 0.5) * newConfig.speed * 0.02;
        });
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let width = canvas.width = canvas.offsetWidth;
        let height = canvas.height = canvas.offsetHeight;

        const handleResize = () => {
            width = canvas.width = canvas.offsetWidth;
            height = canvas.height = canvas.offsetHeight;
        };
        window.addEventListener('resize', handleResize);

        // Get initial config and init particles
        const config = getConfig();
        configRef.current = config;

        if (particlesRef.current.length === 0) {
            particlesRef.current = initParticles(width, height, config);
        } else {
            transitionParticles(width, height, config);
        }

        let frameCount = 0;
        let time = 0;

        const animate = (timestamp) => {
            // Calculate FPS
            if (lastFrameTime.current) {
                const delta = timestamp - lastFrameTime.current;
                fpsRef.current = Math.round(1000 / delta);
            }
            lastFrameTime.current = timestamp;

            const currentConfig = configRef.current;

            // Frame skipping for dirty mode
            frameCount++;
            if (frameCount % currentConfig.frameSkip !== 0) {
                requestRef.current = requestAnimationFrame(animate);
                return;
            }

            time += 0.016 * currentConfig.frameSkip;
            const centerX = width / 2;
            const centerY = height / 2;

            // Clear with fade trail effect (only in clean mode)
            if (currentConfig.trailLength > 0) {
                ctx.fillStyle = `rgba(3, 3, 8, ${0.15 / currentConfig.trailLength})`;
                ctx.fillRect(0, 0, width, height);
            } else {
                ctx.clearRect(0, 0, width, height);
            }

            // Draw pulsing core
            const coreProgress = Math.sin(time * currentConfig.corePulseSpeed * 100) * 0.5 + 0.5;
            const coreRadius = currentConfig.coreSize * (0.8 + coreProgress * 0.4);
            const coreGlowSize = currentConfig.coreGlow * (0.5 + coreProgress * 0.5);

            // Outer glow
            const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, coreRadius + coreGlowSize);
            const { r, g, b } = currentConfig.baseColor;
            gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${0.3 * (1 - (isDirty ? 0.7 : 0))})`);
            gradient.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, ${0.1 * (1 - (isDirty ? 0.7 : 0))})`);
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

            ctx.beginPath();
            ctx.arc(centerX, centerY, coreRadius + coreGlowSize, 0, Math.PI * 2);
            ctx.fillStyle = gradient;
            ctx.fill();

            // Inner core with subtle ring
            ctx.beginPath();
            ctx.arc(centerX, centerY, coreRadius * 0.3, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${isDirty ? 0.2 : 0.5})`;
            ctx.lineWidth = 2;
            ctx.stroke();

            // Set up particle rendering
            ctx.shadowBlur = currentConfig.glowIntensity;
            ctx.shadowColor = `rgb(${r}, ${g}, ${b})`;

            // Update and draw particles
            particlesRef.current.forEach((p, i) => {
                // Orbital motion
                p.angle += p.orbitSpeed;

                // Apply glitch in dirty mode
                let glitchX = 0, glitchY = 0;
                if (currentConfig.enableGlitch && Math.random() > 0.92) {
                    glitchX = (Math.random() - 0.5) * 40;
                    glitchY = (Math.random() - 0.5) * 40;
                }

                // Calculate new position
                p.x = centerX + Math.cos(p.angle) * p.radius + glitchX;
                p.y = centerY + Math.sin(p.angle) * p.radius + glitchY;

                // Gentle radius oscillation
                p.radius += Math.sin(time * 2 + p.pulseOffset) * 0.3;

                // Keep in bounds
                p.radius = Math.max(50, Math.min(p.radius, Math.min(width, height) * 0.45));

                // Fade in new particles
                p.opacity = Math.min(1, p.opacity + 0.02);

                // Draw particle
                const pulseSize = p.size * (1 + Math.sin(time * 3 + p.pulseOffset) * 0.2);
                ctx.beginPath();
                ctx.arc(p.x, p.y, pulseSize, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.opacity * (isDirty ? 0.5 : 1)})`;
                ctx.fill();

                // Draw connections (only when enabled)
                if (currentConfig.enableConnections && currentConfig.connectionDistance > 0) {
                    for (let j = i + 1; j < Math.min(particlesRef.current.length, i + 30); j++) {
                        const p2 = particlesRef.current[j];
                        const dx = p.x - p2.x;
                        const dy = p.y - p2.y;
                        const dist = Math.sqrt(dx * dx + dy * dy);

                        if (dist < currentConfig.connectionDistance) {
                            const opacity = (1 - dist / currentConfig.connectionDistance) * currentConfig.connectionOpacity;
                            ctx.beginPath();
                            ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${opacity})`;
                            ctx.lineWidth = 0.5;
                            ctx.moveTo(p.x, p.y);
                            ctx.lineTo(p2.x, p2.y);
                            ctx.stroke();
                        }
                    }
                }
            });

            // Draw rotating ring
            ctx.shadowBlur = 0;
            const ringRadius = coreRadius + 50 + Math.sin(time) * 10;
            ctx.beginPath();
            ctx.arc(centerX, centerY, ringRadius, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${isDirty ? 0.1 : 0.3})`;
            ctx.lineWidth = 1;
            ctx.setLineDash([5, 15]);
            ctx.stroke();
            ctx.setLineDash([]);

            // Outer dashed ring
            ctx.beginPath();
            ctx.arc(centerX, centerY, ringRadius + 40, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${isDirty ? 0.05 : 0.15})`;
            ctx.lineWidth = 1;
            ctx.setLineDash([2, 8]);
            ctx.stroke();
            ctx.setLineDash([]);

            requestRef.current = requestAnimationFrame(animate);
        };

        requestRef.current = requestAnimationFrame(animate);

        return () => {
            cancelAnimationFrame(requestRef.current);
            window.removeEventListener('resize', handleResize);
        };
    }, [intensity, isDirty, isClean, getConfig, initParticles, transitionParticles]);

    // Update config when intensity changes
    useEffect(() => {
        configRef.current = getConfig();
    }, [intensity, isDirty, isClean, getConfig]);

    return (
        <canvas
            ref={canvasRef}
            className="w-full h-full absolute inset-0 z-0"
            style={{
                opacity: isDirty ? 0.7 : 1,
                transition: 'opacity 1s ease',
                filter: isDirty ? 'saturate(0.7)' : 'saturate(1.2)',
            }}
        />
    );
};

export default EnergyOrb;
