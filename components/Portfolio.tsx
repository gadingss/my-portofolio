import React, { useState, useEffect, useRef, useMemo, Suspense } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, MeshDistortMaterial } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';

// Mouse position hook
const useMousePosition = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const updateMousePosition = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', updateMousePosition);
    return () => window.removeEventListener('mousemove', updateMousePosition);
  }, []);

  return mousePosition;
};

// 3D Components
type AnimatedSphereProps = {
  position: [number, number, number];
  color: string;
  speed?: number;
};

const AnimatedSphere: React.FC<AnimatedSphereProps> = ({ position, color, speed = 1 }) => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * speed;
      meshRef.current.rotation.y = state.clock.elapsedTime * speed * 0.5;
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.1;
    }
  });

  return (
    <Sphere ref={meshRef} position={position} args={[1, 100, 200]} scale={0.8 as any}>
      <MeshDistortMaterial
        color={color}
        attach="material"
        distort={0.5}
        speed={2}
        roughness={0.1}
      />
    </Sphere>
  );
};

const FloatingGeometry = () => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += 0.01;
      meshRef.current.rotation.y += 0.02;
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.2;
    }
  });

  return (
    <mesh ref={meshRef} position={[2, 0, 0]}>
      <octahedronGeometry args={[1]} />
      <meshLambertMaterial color="#FF6B6B" />
    </mesh>
  );
};

const ParticleField = () => {
  const pointsRef = useRef<THREE.Points>(null);
  const particleCount = 1000;

  const positions = useMemo(() => {
    const arr = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 10;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 10;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    return arr;
  }, []);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.x = state.clock.elapsedTime * 0.05;
      pointsRef.current.rotation.y = state.clock.elapsedTime * 0.1;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
        attach="attributes-position"
        args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial color="#FFD700" size={0.02} />
    </points>
  );
};


// UI Components
type GlitchTextProps = {
  children: React.ReactNode;
  className?: string;
};

const GlitchText: React.FC<GlitchTextProps> = ({ children, className = '' }) => {
  const [isGlitching, setIsGlitching] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsGlitching(true);
      setTimeout(() => setIsGlitching(false), 200);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`relative ${className}`}>
      <div className={`transition-all duration-200 ${isGlitching ? 'animate-pulse' : ''}`}>
        {children}
      </div>
      {isGlitching && (
        <div className="absolute inset-0 text-red-500 opacity-70 animate-pulse">
          {children}
        </div>
      )}
    </div>
  );
};

type SkillCardProps = {
  skill: string;
  level: number;
  icon: string;
  delay?: number;
};

const SkillCard: React.FC<SkillCardProps> = ({ skill, level, icon, delay = 0 }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className={`relative p-6 rounded-2xl backdrop-blur-lg bg-white/10 border border-white/20 
        transition-all duration-500 hover:scale-105 hover:bg-white/20 cursor-pointer
        ${isHovered ? 'shadow-2xl shadow-purple-500/50' : 'shadow-lg'}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="text-4xl mb-4 text-center">{icon}</div>
      <h3 className="text-xl font-bold text-white mb-2">{skill}</h3>
      <div className="relative h-2 bg-white/20 rounded-full overflow-hidden">
        <div
          className="absolute top-0 left-0 h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-1000"
          style={{ width: isHovered ? `${level}%` : '0%' }}
        />
      </div>
      <div className="text-right text-sm text-white/80 mt-1">{level}%</div>
    </div>
  );
};

type Project = {
  title: string;
  description: string;
  technologies: string[];
  icon: string;
  link?: string;
  image?: string;
};

type ProjectCardProps = {
  project: Project;
  index: number;
};

const ProjectCard: React.FC<ProjectCardProps> = ({ project, index }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className={`relative group overflow-hidden rounded-2xl backdrop-blur-lg bg-white/10 
        border border-white/20 transition-all duration-500 hover:scale-105 cursor-pointer
        ${isHovered ? 'shadow-2xl shadow-cyan-500/50' : 'shadow-lg'}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative h-48 overflow-hidden rounded-t-2xl">
        {project.image ? (
          <img
            src={project.image}
            alt={project.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
            <div className="text-6xl text-white/80">{project.icon}</div>
          </div>
        )}

        {/* Overlay hitam saat hover */}
        <div
          className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${
            isHovered ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Tombol “View Project” muncul di tengah saat hover */}
        <div
          className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ${
            isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
          }`}
        >
          {project.link && (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 bg-white/20 backdrop-blur-sm rounded-full text-white font-semibold hover:bg-white/30 transition-colors"
            >
              View Project
            </a>
          )}
        </div>
      </div>

      <div className="p-6">
        <h3 className="text-2xl font-bold text-white mb-2">{project.title}</h3>
        <p className="text-white/80 mb-4">{project.description}</p>
        <div className="flex flex-wrap gap-2">
          {project.technologies.map((tech, i) => (
            <span key={i} className="px-3 py-1 bg-white/20 rounded-full text-sm text-white">
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

const NeuralNetwork = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const nodes = Array.from({ length: 50 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      radius: Math.random() * 3 + 1,
    }));

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      nodes.forEach((node) => {
        node.x += node.vx;
        node.y += node.vy;

        if (node.x < 0 || node.x > canvas.width) node.vx *= -1;
        if (node.y < 0 || node.y > canvas.height) node.vy *= -1;
      });

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      nodes.forEach((node, i) => {
        nodes.slice(i + 1).forEach((otherNode) => {
          const dx = node.x - otherNode.x;
          const dy = node.y - otherNode.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < 100) {
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(otherNode.x, otherNode.y);
            ctx.stroke();
          }
        });
      });

      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      nodes.forEach((node) => {
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      requestAnimationFrame(animate);
    };

    animate();
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={600}
      className="absolute inset-0 w-full h-full opacity-30"
    />
  );
};


// Main Portfolio Component
const Portfolio = () => {
  const [currentSection, setCurrentSection] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const mousePosition = useMousePosition();
  
  const sections = ['home', 'about', 'skills', 'projects', 'contact'];
  
  const skills = [
    { name: 'React/Next.js', level: 95, icon: '⚛️', delay: 0 },
    { name: 'Three.js/WebGL', level: 90, icon: '🎮', delay: 100 },
    { name: 'Node.js/Express', level: 88, icon: '🚀', delay: 200 },
    { name: 'AI/ML Integration', level: 85, icon: '🤖', delay: 300 },
    { name: 'Blockchain/Web3', level: 80, icon: '⛓️', delay: 400 },
    { name: 'Cloud/DevOps', level: 82, icon: '☁️', delay: 500 },
  ];
  
  const projects = [
    {
      title: 'MiniKiyo Dimsum App',
      description:
        'A modern food ordering system with real-time updates, Firebase backend, and Midtrans integration.',
      technologies: ['Laravel', 'MySQL',  'Midtrans'],
      icon: '🍱',
      link: 'https://github.com/gadingss/minikiyo',
    },
    {
      title: 'SIMOLI CEKAT',
      description:
        'Smart Monitoring and License Checking System — a digital solution for efficient license verification and management.',
      technologies: ['Vite', 'Laravel', 'MySQL'],
      icon: '💡',
      link: 'https://simolicekat.kedirikab.go.id/',
      image: '/projects/simoli.PNG', // ganti dengan URL asli atau GitHub repo kamu
    },
    {
      title: 'Quantum Computing Simulator',
      description: 'Web-based quantum circuit simulator with educational interactive tutorials.',
      technologies: ['WebAssembly', 'Rust', 'React', 'WebGL'],
      icon: '⚛️',
    },
  ];
  
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);
  
    const handleScroll = (sectionIndex: number) => {

    setCurrentSection(sectionIndex);
    document.getElementById(sections[sectionIndex])?.scrollIntoView({ behavior: 'smooth' });
  };
  
  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center z-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <GlitchText className="text-2xl font-bold text-white">Loading Future...</GlitchText>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden">
      {/* Mouse follower */}
      <div
        className="fixed w-4 h-4 bg-purple-500 rounded-full pointer-events-none z-50 mix-blend-difference"
        style={{
          left: mousePosition.x - 8,
          top: mousePosition.y - 8,
          transition: 'all 0.1s ease-out',
        }}
      />
      
      {/* Navigation */}
      <nav className="fixed top-0 left-0 w-full z-40 p-6">
        <div className="flex justify-between items-center">
          <GlitchText className="text-2xl font-bold">
            <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
              QuantumDev
            </span>
          </GlitchText>
          <div className="flex space-x-6">
            {sections.map((section, index) => (
              <button
                key={section}
                onClick={() => handleScroll(index)}
                className={`px-4 py-2 rounded-full transition-all duration-300 ${
                  currentSection === index
                    ? 'bg-purple-500 text-white'
                    : 'text-white/70 hover:text-white hover:bg-white/10'
                }`}
              >
                {section.charAt(0).toUpperCase() + section.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </nav>
      
      {/* Hero Section */}
      {/* Hero Section */}
      <section
        id="home"
        className="relative min-h-screen w-screen flex flex-col md:flex-row items-center justify-center px-6 md:px-20 overflow-hidden"
      >
        {/* 3D Background */}
        <div className="absolute inset-0 z-0 w-screen h-screen">
          <Canvas camera={{ position: [0, 0, 5] }}>
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} />
            <Suspense fallback={null}>
              <AnimatedSphere position={[-2, 0, 0]} color="#8B5CF6" speed={1} />
              <AnimatedSphere position={[2, 0, 0]} color="#EC4899" speed={1.5} />
              <FloatingGeometry />
              <ParticleField />
            </Suspense>
            <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />
          </Canvas>
        </div>

        {/* Konten utama */}
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between w-full max-w-6xl mx-auto gap-10">
          {/* Foto kamu */}
          <div className="flex-shrink-0">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 via-pink-500 to-cyan-500 rounded-full blur-lg opacity-75 group-hover:opacity-100 transition duration-700"></div>
              <img
                src="/me.jpg" // simpan fotomu di folder public/
                alt="Gading Seto Satrio"
                className="relative w-56 h-56 md:w-72 md:h-72 rounded-full object-cover border-4 border-purple-500 shadow-[0_0_50px_rgba(168,85,247,0.5)] hover:scale-105 transition-transform duration-500"
              />
            </div>
          </div>

          {/* Teks Hero */}
          <div className="text-center md:text-left max-w-xl space-y-6">
            <GlitchText className="text-5xl md:text-7xl font-extrabold leading-tight">
              <span className="bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-500 bg-clip-text text-transparent">
                Gading Seto Satrio
              </span>
            </GlitchText>
            <p className="text-lg md:text-xl text-white/80">
              Full-stack & Web3 Developer crafting future-ready experiences with AI, blockchain, and 3D web technologies.
            </p>
            <div className="flex flex-wrap justify-center md:justify-start gap-4">
              <button
                onClick={() => handleScroll(3)}
                className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full font-semibold hover:scale-105 transition-transform duration-300"
              >
                View Projects
              </button>
              <button
                onClick={() => handleScroll(4)}
                className="px-8 py-4 border-2 border-white/30 rounded-full font-semibold hover:bg-white/10 transition-colors duration-300"
              >
                Contact Me
              </button>
            </div>
          </div>
        </div>
      </section>

      
      {/* About Section */}
      <section id="about" className="relative min-h-screen flex items-center py-20">
        <NeuralNetwork />
        <div className="relative z-10 container mx-auto px-6">
          <h2 className="text-5xl font-bold text-center mb-16">
            <span className="bg-gradient-to-r from-cyan-500 to-purple-500 bg-clip-text text-transparent">
              About Me
            </span>
          </h2>
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h3 className="text-3xl font-bold text-white">Hello! I'm Gading Seto Satrio</h3>
              <p className="text-white/80 text-lg leading-relaxed">
                I'm a full-stack developer passionate about emerging technologies. From AI-powered applications 
                to immersive 3D experiences, I create digital solutions that push the boundaries of what's possible.
              </p>
              <p className="text-white/80 text-lg leading-relaxed">
                With expertise in modern frameworks, machine learning, and blockchain technology, 
                I help businesses stay ahead of the technological curve.
              </p>
              <div className="flex space-x-4">
                <span className="px-4 py-2 bg-purple-500/20 rounded-full">AI/ML</span>
                <span className="px-4 py-2 bg-pink-500/20 rounded-full">Web3</span>
                <span className="px-4 py-2 bg-cyan-500/20 rounded-full">3D/VR</span>
              </div>
            </div>
            <div className="relative">
              <div className="w-80 h-80 mx-auto">
                <Canvas>
                  <ambientLight intensity={0.5} />
                  <pointLight position={[10, 10, 10]} />
                  <Suspense fallback={null}>
                    <AnimatedSphere position={[0, 0, 0]} color="#06B6D4" speed={2} />
                  </Suspense>
                </Canvas>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Skills Section */}
      <section id="skills" className="min-h-screen py-20">
        <div className="container mx-auto px-6">
          <h2 className="text-5xl font-bold text-center mb-16">
            <span className="bg-gradient-to-r from-pink-500 to-cyan-500 bg-clip-text text-transparent">
              Tech Stack
            </span>
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {skills.map((skill, index) => (
              <SkillCard key={index} skill={skill.name} level={skill.level} icon={skill.icon} delay={skill.delay} />
            ))}
          </div>
        </div>
      </section>
      
      {/* Projects Section */}
      <section id="projects" className="min-h-screen py-20">
        <div className="container mx-auto px-6">
          <h2 className="text-5xl font-bold text-center mb-16">
            <span className="bg-gradient-to-r from-cyan-500 to-purple-500 bg-clip-text text-transparent">
              Featured Projects
            </span>
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((project, index) => (
              <ProjectCard key={index} project={project} index={index} />
            ))}
          </div>
        </div>
      </section>
      
      {/* Contact Section */}
      <section id="contact" className="min-h-screen flex items-center py-20">
        <div className="container mx-auto px-6">
          <h2 className="text-5xl font-bold text-center mb-16">
            <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
              Let's Connect
            </span>
          </h2>
          <div className="max-w-2xl mx-auto">
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <input
                  type="text"
                  placeholder="Your Name"
                  className="w-full p-4 bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <input
                  type="email"
                  placeholder="Your Email"
                  className="w-full p-4 bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <input
                type="text"
                placeholder="Subject"
                className="w-full p-4 bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <textarea
                rows={6}
                placeholder="Your Message"
                className="w-full p-4 bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <button
                onClick={() => alert('Message sent! (Demo)')}
                className="w-full py-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-semibold hover:scale-105 transition-transform duration-300"
              >
                Send Message
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Portfolio;