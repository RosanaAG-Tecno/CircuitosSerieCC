
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { CircuitComponent } from './components/CircuitComponent';
import { WireLayer } from './components/WireLayer';
import { PropertiesPanel } from './components/PropertiesPanel';
import { ComponentData, ComponentType, Wire, Port, WireAlignment } from './types';
import { COMPONENT_SIZE, INITIAL_VALUES } from './constants';
import { solveCircuit } from './services/circuitSolver';
import { GraduationCap, CheckCircle2, XCircle, Calculator, ClipboardList, ArrowRight, ArrowLeft, MoveRight, Lightbulb, BrainCircuit, Lock, Trophy, Star, LayoutList, Table, Info, BookOpen, Monitor, Zap, Flame, Droplets, TreeDeciduous, Home, ShieldAlert, Settings, Trash2, PlayCircle } from 'lucide-react';

// Helper to get port coordinates after rotation
const getAbsolutePortPosition = (component: ComponentData, position: 'start' | 'end'): Port => {
  const angleRad = (component.rotation * Math.PI) / 180;
  const offset = COMPONENT_SIZE / 2;
  const sign = position === 'start' ? -1 : 1;
  const lx = sign * offset;
  const rx = lx * Math.cos(angleRad);
  const ry = lx * Math.sin(angleRad);
  return {
    componentId: component.id,
    position,
    x: component.x + rx,
    y: component.y + ry
  };
};

// --- DATA TYPES ---
interface StepByStepExercise {
    id: number;
    batteryV: number;
    resistors: number[]; 
}

interface OhmChallenge {
    id: number;
    title: string;
    scenario: string;
    question: string;
    answer: number;
    unit: string;
    explanation: string;
    icon: React.ReactNode;
}

const STEP_BY_STEP_EXERCISES: StepByStepExercise[] = [
    { id: 1, batteryV: 10, resistors: [10] },
    { id: 2, batteryV: 12, resistors: [6] },
    { id: 3, batteryV: 24, resistors: [10, 2] },
    { id: 4, batteryV: 12, resistors: [4, 8] },
    { id: 5, batteryV: 20, resistors: [5, 15] },
    { id: 6, batteryV: 15, resistors: [10, 20] },
    { id: 7, batteryV: 12, resistors: [4, 4, 4] },
    { id: 8, batteryV: 24, resistors: [10, 2, 12] },
    { id: 9, batteryV: 30, resistors: [10, 10, 10] },
    { id: 10, batteryV: 60, resistors: [10, 20, 30] },
    { id: 11, batteryV: 9, resistors: [3, 6] },
    { id: 12, batteryV: 50, resistors: [25, 25] },
    { id: 13, batteryV: 9, resistors: [3, 3, 3] },
    { id: 14, batteryV: 100, resistors: [20, 30, 50] },
    { id: 15, batteryV: 24, resistors: [6, 8, 10] }
];

const OHM_CHALLENGES: OhmChallenge[] = [
    { 
        id: 1, 
        title: "La Videoconsola", 
        scenario: "Enchufe (230V) -> Resistencia (?) -> Videoconsola (150V, 2A). La consola debe estar en serie con una resistencia para reducir el voltaje.", 
        question: "¿Qué valor de resistencia (Ω) deberías poner para proteger la consola?", 
        answer: 40, 
        unit: "Ω", 
        explanation: "Para bajar de 230V a 150V necesitamos que la resistencia 'se quede' con los 80V sobrantes. Aplicando la Ley de Ohm: R = V / I = 80V / 2A = 40Ω.",
        icon: <Monitor className="w-10 h-10 text-indigo-500" />
    },
    { 
        id: 2, 
        title: "Seguridad Eléctrica", 
        scenario: "Cuerpo humano mojado (1.000Ω) conectado accidentalmente a la red eléctrica de 230V. La corriente fluye de la mano al pie.", 
        question: "¿Cuántos Amperios (A) circularían por el cuerpo?", 
        answer: 0.23, 
        unit: "A", 
        explanation: "I = V / R. Con 230V y 1.000Ω, circulan 0.23A. Recuerda: solo 0.05A pueden detener el corazón. ¡Nunca manipules electricidad con humedad!",
        icon: <Droplets className="w-10 h-10 text-blue-400" />
    },
    { 
        id: 3, 
        title: "Potencia del Tostador", 
        scenario: "Tostador de pan conectado a 230V. Originalmente tiene una resistencia que permite el paso de 5A. Quieres modificarlo para que pasen 10A.", 
        question: "¿A qué valor (Ω) debes ajustar su resistencia interna?", 
        answer: 23, 
        unit: "Ω", 
        explanation: "R = V / I. Para conseguir 10A con un voltaje fijo de 230V, necesitamos una resistencia de 23Ω. A menor resistencia, mayor intensidad.",
        icon: <Flame className="w-10 h-10 text-orange-500" />
    },
    { 
        id: 4, 
        title: "Luces de Fiesta", 
        scenario: "Circuito con 10 bombillas iguales en serie. Cada una tiene 23Ω. El conjunto se conecta a 230V.", 
        question: "¿Qué intensidad total (A) recorre el circuito?", 
        answer: 1, 
        unit: "A", 
        explanation: "En serie, las resistencias se suman: 10 x 23Ω = 230Ω. Luego, I = V / R total = 230V / 230Ω = 1A. Si una se funde, todas se apagan.",
        icon: <TreeDeciduous className="w-10 h-10 text-green-500" />
    },
    { 
        id: 5, 
        title: "Peligro: Cortocircuito", 
        scenario: "Falla de aislamiento: Fase y Neutro se tocan directamente. La resistencia del camino es casi nula (0.1Ω) y el voltaje es 230V.", 
        question: "¿Qué intensidad (A) se genera antes de que salte el automático?", 
        answer: 2300, 
        unit: "A", 
        explanation: "I = 230 / 0.1 = 2.300 Amperios. Esta energía tan brutal genera calor instantáneo y puede fundir cables o provocar incendios. Los magnetotérmicos son vitales.",
        icon: <Zap className="w-10 h-10 text-yellow-500" />
    }
];

const ChallengeSchema: React.FC<{ id: number }> = ({ id }) => {
    const strokeColor = "#475569";
    const batteryColor = "#ef4444";
    const componentColor = "#3b82f6";
    switch(id) {
        case 1: return (
                <svg viewBox="0 0 300 120" className="w-full h-24 mt-2 mb-4 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                    <rect x="20" y="40" width="30" height="40" fill="none" stroke={batteryColor} strokeWidth="3" />
                    <line x1="25" y1="40" x2="45" y2="40" stroke={batteryColor} strokeWidth="3" /><text x="15" y="35" fontSize="10" className="font-bold fill-red-600">230V</text>
                    <path d="M 50 60 H 100" stroke={strokeColor} strokeWidth="2" /><path d="M 100 60 L 105 50 L 115 70 L 125 50 L 135 70 L 140 60" fill="none" stroke={componentColor} strokeWidth="2" />
                    <text x="110" y="45" fontSize="10" className="font-black fill-blue-600">R ?</text><path d="M 140 60 H 190" stroke={strokeColor} strokeWidth="2" />
                    <rect x="190" y="45" width="40" height="30" rx="4" fill="none" stroke={strokeColor} strokeWidth="2" /><text x="195" y="65" fontSize="8" className="font-bold fill-slate-700">Consola</text>
                    <text x="195" y="90" fontSize="8" className="font-bold fill-slate-500">150V (2A)</text><path d="M 230 60 H 260 V 100 H 35 V 80" fill="none" stroke={strokeColor} strokeWidth="2" />
                </svg>
            );
        case 2: return (
                <svg viewBox="0 0 300 120" className="w-full h-24 mt-2 mb-4 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                    <line x1="40" y1="40" x2="40" y2="80" stroke={batteryColor} strokeWidth="4" /><text x="30" y="30" fontSize="10" className="font-bold fill-red-600">Enchufe (230V)</text>
                    <path d="M 40 40 H 130" stroke={strokeColor} strokeWidth="2" /><circle cx="150" cy="40" r="10" fill="none" stroke="#fbbf24" strokeWidth="2" />
                    <line x1="150" y1="50" x2="150" y2="80" stroke="#fbbf24" strokeWidth="2" /><line x1="150" y1="60" x2="135" y2="45" stroke="#fbbf24" strokeWidth="2" />
                    <line x1="150" y1="60" x2="165" y2="45" stroke="#fbbf24" strokeWidth="2" /><text x="165" y="75" fontSize="9" className="font-bold fill-amber-600">Cuerpo (1kΩ)</text>
                    <path d="M 150 80 H 40" stroke={strokeColor} strokeWidth="2" /><path d="M 140 55 L 160 65 M 140 65 L 160 55" stroke="red" strokeWidth="1" />
                </svg>
            );
        case 3: return (
                <svg viewBox="0 0 300 120" className="w-full h-24 mt-2 mb-4 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                    <line x1="20" y1="40" x2="20" y2="80" stroke={batteryColor} strokeWidth="4" /><text x="15" y="30" fontSize="10" className="font-bold fill-red-600">230V</text>
                    <path d="M 20 40 H 120" stroke={strokeColor} strokeWidth="2" /><path d="M 120 40 L 130 30 L 150 50 L 170 30 L 190 50 L 200 40" fill="none" stroke="#f97316" strokeWidth="3" />
                    <text x="140" y="25" fontSize="10" className="font-black fill-orange-600">Resistencia Tostador</text><path d="M 200 40 H 280 V 80 H 20" fill="none" stroke={strokeColor} strokeWidth="2" />
                    <text x="140" y="100" fontSize="10" className="font-black fill-indigo-600">Intensidad deseada: 10A</text>
                </svg>
            );
        case 4: return (
                <svg viewBox="0 0 300 120" className="w-full h-24 mt-2 mb-4 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                    <line x1="20" y1="60" x2="40" y2="60" stroke={batteryColor} strokeWidth="4" /><text x="10" y="50" fontSize="9" className="font-bold fill-red-600">230V</text>
                    <path d="M 40 60 H 60" stroke={strokeColor} strokeWidth="2" />{[0,1,2,3,4,5,6,7,8,9].map(i => (
                        <circle key={i} cx={75 + i*20} cy="60" r="6" fill="#fde047" stroke="#854d0e" strokeWidth="1" />
                    ))}
                    <text x="140" y="45" fontSize="9" className="font-bold fill-green-700">10 Bombillas en Serie (23Ω c/u)</text><path d="M 265 60 H 280 V 100 H 20 V 60" fill="none" stroke={strokeColor} strokeWidth="2" />
                </svg>
            );
        case 5: return (
                <svg viewBox="0 0 300 120" className="w-full h-24 mt-2 mb-4 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                    <line x1="20" y1="40" x2="20" y2="80" stroke={batteryColor} strokeWidth="4" /><text x="10" y="30" fontSize="10" className="font-bold fill-red-600">Enchufe 230V</text>
                    <path d="M 20 40 H 250 V 80 H 20" fill="none" stroke={strokeColor} strokeWidth="4" /><circle cx="250" cy="60" r="12" fill="#fef08a" className="animate-pulse" />
                    <text x="210" y="100" fontSize="10" className="font-black fill-red-600">¡CORTO! R = 0.1Ω</text><Zap className="w-8 h-8 text-yellow-500 absolute" style={{left: '235px', top: '45px'}} />
                </svg>
            );
        default: return null;
    }
};

export default function App() {
  const [components, setComponents] = useState<ComponentData[]>([]);
  const [wires, setWires] = useState<Wire[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingValueId, setEditingValueId] = useState<string | null>(null);
  
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [drawingWire, setDrawingWire] = useState<{ start: Port; end: { x: number; y: number } } | null>(null);
  const [wireAlignment, setWireAlignment] = useState<WireAlignment>('horizontal');
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [draggingWireId, setDraggingWireId] = useState<{ id: string, alignment: WireAlignment } | null>(null);

  const [ohmMode, setOhmMode] = useState(false);
  const [stepByStepMode, setStepByStepMode] = useState(false);
  const [customPracticeMode, setCustomPracticeMode] = useState(false);
  
  const [resStep, setResStep] = useState<number>(0);
  const [initialCircuit, setInitialCircuit] = useState<{c: ComponentData[], w: Wire[]} | null>(null);
  const [eqCircuit, setEqCircuit] = useState<{c: ComponentData[], w: Wire[]} | null>(null);
  const [userVoltages, setUserVoltages] = useState<string[]>([]); 

  const [currentExIdx, setCurrentExIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [mistakeMade, setMistakeMade] = useState(false);
  const [showFinalScore, setShowFinalScore] = useState(false);

  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [showOhmExplanation, setShowOhmExplanation] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  const [showTheory, setShowTheory] = useState<{title: string, msg: string, formula: string} | null>(null);

  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    setComponents(prev => {
        const solved = solveCircuit(prev, wires);
        const hasChanged = solved.some((c, i) => c.isActive !== prev[i].isActive);
        return hasChanged ? solved : prev;
    });
  }, [wires, components.length, components.map(c => c.isClosed).join(','), components.map(c => `${c.x},${c.y}`).join(','), components.map(c => c.rotation).join(',')]);

  const getMousePos = (e: React.PointerEvent | React.DragEvent) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const CTM = svgRef.current.getScreenCTM();
    if (!CTM) return { x: 0, y: 0 };
    return { x: (e.clientX - CTM.e) / CTM.a, y: (e.clientY - CTM.f) / CTM.d };
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('application/react-circuit-type') as ComponentType;
    if (!type) return;
    const { x, y } = getMousePos(e);
    const newComp: ComponentData = {
      id: crypto.randomUUID(), type, x, y, rotation: 0, isActive: false,
      value: INITIAL_VALUES[type], isClosed: type === 'switch' ? false : undefined
    };
    setComponents(p => [...p, newComp]);
    setSelectedId(newComp.id);
  };

  const handleDragOver = (e: React.DragEvent) => e.preventDefault();
  
  const handleCompDown = (e: React.PointerEvent, id: string) => {
    const { x, y } = getMousePos(e);
    const comp = components.find(c => c.id === id);
    if (comp) { 
        setDraggingId(id); 
        setDragOffset({ x: x - comp.x, y: y - comp.y }); 
        setSelectedId(id); 
        if (comp.type === 'switch') toggleSwitch(id);
    }
  };

  const handleLabelClick = (id: string) => {
      setEditingValueId(id);
      setSelectedId(id);
  };

  const handlePortDown = (e: React.PointerEvent, cid: string, pos: 'start' | 'end') => {
     const comp = components.find(c => c.id === cid);
     if (!comp) return;
     const portPos = getAbsolutePortPosition(comp, pos);
     setDrawingWire({ start: portPos, end: { x: portPos.x, y: portPos.y } });
     setSelectedId(null);
  };

  const handlePortUp = (e: React.PointerEvent, cid: string, pos: 'start' | 'end') => {
      if (!drawingWire) return;
      if (drawingWire.start.componentId === cid && drawingWire.start.position === pos) { setDrawingWire(null); return; }
      const endComp = components.find(c => c.id === cid);
      if (endComp) {
          const endPortPos = getAbsolutePortPosition(endComp, pos);
          const newWire: Wire = { id: crypto.randomUUID(), start: drawingWire.start, end: endPortPos, alignment: wireAlignment };
          setWires(p => [...p, newWire]);
      }
      setDrawingWire(null);
  };

  const handleWireDown = (e: React.PointerEvent, id: string, al: WireAlignment) => { 
      setDraggingWireId({ id, alignment: al }); 
      setSelectedId(null); 
  };

  const handlePointerMove = (e: React.PointerEvent) => {
      const { x, y } = getMousePos(e);
      if (draggingId) setComponents(p => p.map(c => c.id === draggingId ? { ...c, x: x - dragOffset.x, y: y - dragOffset.y } : c));
      if (drawingWire) setDrawingWire(p => p ? { ...p, end: { x, y } } : null);
      if (draggingWireId) setWires(p => p.map(w => w.id === draggingWireId.id ? { ...w, customPos: draggingWireId.alignment === 'horizontal' ? x : y } : w));
  };

  const handlePointerUp = () => { 
      setDraggingId(null); 
      setDrawingWire(null); 
      setDraggingWireId(null); 
  };

  const renderedWires = wires.map(w => {
      const s = components.find(c => c.id === w.start.componentId);
      const e = components.find(c => c.id === w.end.componentId);
      if (!s || !e) return null;
      return { ...w, isActive: s.isActive && e.isActive, start: getAbsolutePortPosition(s, w.start.position), end: getAbsolutePortPosition(e, w.end.position) };
  }).filter(Boolean) as (Wire & { isActive?: boolean })[];

  const updateValue = (id: string, val: number) => setComponents(p => p.map(c => c.id === id ? { ...c, value: val } : c));
  const deleteComp = useCallback((id: string) => { setComponents(p => p.filter(c => c.id !== id)); setWires(p => p.filter(w => w.start.componentId !== id && w.end.componentId !== id)); setSelectedId(null); }, []);
  const rotateComp = (id: string) => setComponents(p => p.map(c => c.id === id ? { ...c, rotation: (c.rotation + 90) % 360 } : c));
  const toggleSwitch = (id: string) => setComponents(p => p.map(c => c.id === id && c.type === 'switch' ? { ...c, isClosed: !c.isClosed } : c));

  const clearAll = () => { setComponents([]); setWires([]); setSelectedId(null); setErrorMessage(null); setEditingValueId(null); };
  const resetModes = () => {
      setOhmMode(false); setStepByStepMode(false); setCustomPracticeMode(false);
      setFeedback(null); setUserAnswer(''); setShowFinalScore(false); setScore(0); setMistakeMade(false);
      setInitialCircuit(null); setEqCircuit(null); setResStep(0); setUserVoltages([]); setErrorMessage(null);
      clearAll(); setShowTheory(null); setShowOhmExplanation(false);
  };

  const startStepByStep = () => { resetModes(); setStepByStepMode(true); setCurrentExIdx(0); setResStep(0); };
  const startOhmChallenge = () => { resetModes(); setOhmMode(true); setCurrentExIdx(0); };
  
  const startCustomPractice = () => {
      setCustomPracticeMode(true);
      setResStep(0); // Empezamos en validación de dibujo
      setFeedback(null);
      setUserAnswer('');
      setUserVoltages([]);
      setErrorMessage(null);
  };

  const validateCircuit = (targetBattery?: number, targetResistors?: number[]) => {
      setErrorMessage(null);
      const activeComponents = components.filter(c => c.isActive);
      const batteries = activeComponents.filter(c => c.type === 'battery');
      const resistors = activeComponents.filter(c => c.type === 'resistor' || c.type === 'bulb');
      const switches = activeComponents.filter(c => c.type === 'switch');
      
      // Si estamos en modo personalizado, definimos el circuito inicial al validar el dibujo con éxito
      if (customPracticeMode && resStep === 0) {
          if (batteries.length !== 1) { setErrorMessage("Asegúrate de tener exactamente UNA batería conectada en un lazo cerrado."); setFeedback('incorrect'); return; }
          if (resistors.length === 0) { setErrorMessage("Tu lazo cerrado debe tener al menos una resistencia o bombilla."); setFeedback('incorrect'); return; }
          if (switches.length === 0) { setErrorMessage("Tu diseño debe incluir un interruptor cerrado (ON) para ser válido."); setFeedback('incorrect'); return; }
          
          setFeedback('correct');
          setInitialCircuit({ c: [...activeComponents], w: [...wires] });
          return;
      }

      // Validación para modo paso a paso (ejercicios prefijados)
      if (stepByStepMode && targetBattery && targetResistors) {
          const resValues = resistors.map(r => r.value).sort();
          const targetValues = [...targetResistors].sort();

          if (batteries.length === 0) { setErrorMessage("No hay ninguna batería activa. Cierra el circuito."); setFeedback('incorrect'); return; }
          if (batteries[0].value !== targetBattery) { setErrorMessage(`El voltaje de la batería debe ser ${targetBattery}V.`); setFeedback('incorrect'); return; }
          if (resistors.length !== targetResistors.length) { setErrorMessage(`El lazo requiere ${targetResistors.length} componente(s) resistivo(s).`); setFeedback('incorrect'); return; }
          if (JSON.stringify(resValues) !== JSON.stringify(targetValues)) { setErrorMessage("Los valores de las resistencias no coinciden con la guía."); setFeedback('incorrect'); return; }
          
          setFeedback('correct');
          if (resStep === 0) setInitialCircuit({ c: [...activeComponents], w: [...wires] });
          if (resStep === 2) setEqCircuit({ c: [...activeComponents], w: [...wires] });
      }
  };

  const getCustomTargets = () => {
      if (!initialCircuit) return { v: 0, req: 0, i: 0, voltages: [], resistors: [] };
      const battery = initialCircuit.c.find(c => c.type === 'battery');
      const resistors = initialCircuit.c.filter(c => c.type === 'resistor' || c.type === 'bulb');
      const v = battery?.value || 0;
      const req = resistors.reduce((acc, r) => acc + r.value, 0);
      const i = req > 0 ? v / req : 0;
      const voltages = resistors.map(r => i * r.value);
      return { v, req, i, voltages, resistors };
  };

  const checkAnswerSBS = () => {
      if (resStep === 0) {
          const ex = STEP_BY_STEP_EXERCISES[currentExIdx];
          validateCircuit(ex.batteryV, ex.resistors);
          return;
      }
      
      const ex = STEP_BY_STEP_EXERCISES[currentExIdx];
      const req = ex.resistors.reduce((a, b) => a + b, 0);
      const intensity = ex.batteryV / req;
      const val = parseFloat(userAnswer);

      if (resStep === 1) {
          if (Math.abs(val - req) < 0.1) setFeedback('correct');
          else setFeedback('incorrect');
      } else if (resStep === 2) {
          validateCircuit(ex.batteryV, [req]);
      } else if (resStep === 3) {
          if (Math.abs(val - intensity) < 0.05) setFeedback('correct');
          else setFeedback('incorrect');
      } else if (resStep === 4) {
          const correct = userVoltages.length === ex.resistors.length && userVoltages.every((v, i) => Math.abs(parseFloat(v) - (intensity * ex.resistors[i])) < 0.1);
          if (correct) setFeedback('correct');
          else setFeedback('incorrect');
      }
  };

  const checkAnswerCustom = () => {
      if (resStep === 0) {
          validateCircuit();
          return;
      }
      const { req, i, voltages } = getCustomTargets();
      const val = parseFloat(userAnswer);

      if (resStep === 1) {
          if (Math.abs(val - req) < 0.1) setFeedback('correct');
          else setFeedback('incorrect');
      } else if (resStep === 3) {
          if (Math.abs(val - i) < 0.05) setFeedback('correct');
          else setFeedback('incorrect');
      } else if (resStep === 4) {
          const correct = userVoltages.length === voltages.length && userVoltages.every((v, idx) => v !== '' && Math.abs(parseFloat(v) - voltages[idx]) < 0.1);
          if (correct) setFeedback('correct');
          else setFeedback('incorrect');
      }
  };

  const nextSubStep = () => {
      setFeedback(null); setErrorMessage(null); setUserAnswer('');
      let next = resStep + 1;
      if (stepByStepMode && next === 2 && STEP_BY_STEP_EXERCISES[currentExIdx].resistors.length === 1) next = 3; 
      if (customPracticeMode && next === 2) next = 3; 
      setResStep(next);
  };

  const finishExercise = () => {
      if (stepByStepMode) {
          if (currentExIdx < STEP_BY_STEP_EXERCISES.length - 1) {
              setCurrentExIdx(i => i + 1); setResStep(0); setInitialCircuit(null); setEqCircuit(null); setUserVoltages([]); setMistakeMade(false); setFeedback(null); setErrorMessage(null); clearAll(); setShowTheory(null);
          } else setShowFinalScore(true);
      } else if (customPracticeMode) {
          resetModes();
      }
  };

  const checkAnswerGeneral = () => {
      const val = parseFloat(userAnswer);
      if (isNaN(val)) return;
      let target = OHM_CHALLENGES[currentExIdx].answer;
      if (Math.abs(val - target) < 0.05) { setFeedback('correct'); setShowOhmExplanation(true); if (!mistakeMade) setScore(s => s + 1); }
      else { setFeedback('incorrect'); setShowOhmExplanation(true); setMistakeMade(true); }
  };

  const nextOhmChallenge = () => {
      setShowOhmExplanation(false); setFeedback(null); setUserAnswer(''); setMistakeMade(false);
      if(currentExIdx < OHM_CHALLENGES.length - 1) setCurrentExIdx(i => i + 1);
      else setShowFinalScore(true);
  };

  const isSBS = stepByStepMode;
  const isCustom = customPracticeMode;
  const currentEx = STEP_BY_STEP_EXERCISES[currentExIdx];
  const reqTotal = currentEx?.resistors.reduce((a, b) => a + b, 0) || 0;
  const iTotal = currentEx?.batteryV / reqTotal || 0;

  const getRefOpacity = (isInitial: boolean) => (resStep === 4 ? 0.6 : 0.15);
  const getRefFilter = () => (resStep === 4 ? "none" : "grayscale(100%)");

  const customData = isCustom ? getCustomTargets() : null;

  return (
    <div className={`flex h-screen w-full bg-[#f8fafc] overflow-hidden text-slate-900 font-sans ${draggingWireId ? 'cursor-grabbing' : ''}`}>
      <Sidebar onDragStart={() => {}} />
      <main className="flex-1 relative flex flex-col">
        <div className={`h-16 border-b border-slate-200 flex items-center justify-between px-8 z-10 shadow-sm transition-all duration-500 ${(isSBS || isCustom) ? 'bg-indigo-50' : 'bg-white'}`}>
            <div className="flex flex-col">
                <h2 className="font-black text-slate-800 uppercase tracking-tighter text-sm">
                    {isSBS ? `Resolución Paso a Paso - Ejercicio ${currentExIdx + 1}` : 
                     isCustom ? "Práctica Libre con tu Circuito" :
                     ohmMode ? `Retos del Mundo Real - Situación ${currentExIdx + 1}` : 'Mesa de Trabajo'}
                </h2>
                <div className="flex items-center gap-1.5 text-[10px] text-indigo-500 font-black uppercase tracking-widest">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                    Simulación Activa
                </div>
            </div>
            
            <div className="flex items-center gap-4">
                {!isSBS && !ohmMode && !isCustom && (
                    <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-xl">
                        <button onClick={startStepByStep} className="flex items-center gap-2 bg-white text-indigo-700 px-4 py-2 rounded-lg shadow-sm hover:shadow-md hover:bg-indigo-50 transition-all text-xs font-black uppercase tracking-wider">
                            <LayoutList className="w-4 h-4" /> Paso a Paso
                        </button>
                        <button onClick={startOhmChallenge} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg shadow-lg shadow-indigo-500/20 hover:bg-indigo-700 transition-all text-xs font-black uppercase tracking-wider">
                            <GraduationCap className="w-4 h-4" /> Retos Ohm
                        </button>
                        <button onClick={startCustomPractice} className="flex items-center gap-2 bg-amber-500 text-white px-4 py-2 rounded-lg shadow-lg shadow-amber-500/20 hover:bg-amber-600 transition-all text-xs font-black uppercase tracking-wider ml-2">
                            <PlayCircle className="w-4 h-4" /> Practicar con mi Diseño
                        </button>
                    </div>
                )}
                {(isSBS || ohmMode || isCustom) && (
                    <button onClick={resetModes} className="flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-xl hover:bg-slate-900 transition-all text-xs font-black uppercase tracking-wider">
                        <ArrowLeft className="w-4 h-4" /> Volver al Menú
                    </button>
                )}
                <button onClick={clearAll} className="flex items-center gap-2 text-xs bg-red-50 hover:bg-red-600 hover:text-white text-red-600 px-4 py-2 rounded-xl font-black uppercase tracking-wider transition-all border border-red-100">
                    <Trash2 className="w-4 h-4" /> Limpiar
                </button>
            </div>
        </div>

        <div className="flex-1 relative overflow-hidden touch-none bg-grid-pattern" onDrop={handleDrop} onDragOver={handleDragOver} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp}>
            <svg ref={svgRef} className="w-full h-full absolute top-0 left-0 z-0">
                {/* Referencias gráficas solo en modo paso a paso guiado */}
                {initialCircuit && isSBS && (
                    <g opacity={getRefOpacity(true)} filter={getRefFilter()} transform="translate(15, 15) scale(0.6)">
                        <text x="0" y="-40" className={`text-3xl font-black ${resStep === 4 ? 'fill-indigo-600' : 'fill-slate-400'} uppercase tracking-tighter`}>Referencia: Circuito Diseñado</text>
                        <rect x="-100" y="-80" width="850" height="520" fill={resStep === 4 ? "#eef2ff" : "#f1f5f9"} stroke={resStep === 4 ? "#4f46e5" : "#94a3b8"} strokeWidth="4" strokeDasharray="10 10" rx="30"/>
                        {initialCircuit.c.map(c => <CircuitComponent key={c.id} data={c} isSelected={false} onPointerDown={()=>{}} onPortDown={()=>{}} onLabelClick={()=>{}} />)}
                        {initialCircuit.w.map(w => {
                            const s = initialCircuit.c.find(c => c.id === w.start.componentId), e = initialCircuit.c.find(c => c.id === w.end.componentId);
                            if (!s || !e) return null;
                            const sp = getAbsolutePortPosition(s, w.start.position), ep = getAbsolutePortPosition(e, w.end.position);
                            const midX = w.customPos ?? (sp.x + ep.x) / 2, midY = w.customPos ?? (sp.y + ep.y) / 2;
                            const d = w.alignment === 'horizontal' ? `M ${sp.x} ${sp.y} L ${midX} ${sp.y} L ${midX} ${ep.y} L ${ep.x} ${ep.y}` : `M ${sp.x} ${sp.y} L ${sp.x} ${midY} L ${ep.x} ${midY} L ${ep.x} ${ep.y}`;
                            return <path key={w.id} d={d} stroke={resStep === 4 ? "#4f46e5" : "#cbd5e1"} strokeWidth="6" fill="none" />;
                        })}
                    </g>
                )}
                {eqCircuit && isSBS && (
                    <g opacity={getRefOpacity(false)} filter={getRefFilter()} transform="translate(15, 380) scale(0.6)">
                        <text x="0" y="-40" className={`text-3xl font-black ${resStep === 4 ? 'fill-emerald-600' : 'fill-slate-400'} uppercase tracking-tighter`}>Referencia 2: Circuito Equivalente</text>
                        <rect x="-100" y="-80" width="850" height="520" fill={resStep === 4 ? "#ecfdf5" : "#f1f5f9"} stroke={resStep === 4 ? "#10b981" : "#94a3b8"} strokeWidth="4" strokeDasharray="10 10" rx="30"/>
                        {eqCircuit.c.map(c => <CircuitComponent key={c.id} data={c} isSelected={false} onPointerDown={()=>{}} onPortDown={()=>{}} onLabelClick={()=>{}} />)}
                        {eqCircuit.w.map(w => {
                            const s = eqCircuit.c.find(c => c.id === w.start.componentId), e = eqCircuit.c.find(c => c.id === w.end.componentId);
                            if (!s || !e) return null;
                            const sp = getAbsolutePortPosition(s, w.start.position), ep = getAbsolutePortPosition(e, w.end.position);
                            const midX = w.customPos ?? (sp.x + ep.x) / 2, midY = w.customPos ?? (sp.y + ep.y) / 2;
                            const d = w.alignment === 'horizontal' ? `M ${sp.x} ${sp.y} L ${midX} ${sp.y} L ${midX} ${ep.y} L ${ep.x} ${ep.y}` : `M ${sp.x} ${sp.y} L ${sp.x} ${midY} L ${ep.x} ${midY} L ${ep.x} ${ep.y}`;
                            return <path key={w.id} d={d} stroke={resStep === 4 ? "#10b981" : "#cbd5e1"} strokeWidth="6" fill="none" />;
                        })}
                    </g>
                )}
                <WireLayer wires={renderedWires} drawingWire={drawingWire} drawingAlignment={wireAlignment} onWireMouseDown={handleWireDown} />
            </svg>
            <svg className="w-full h-full absolute top-0 left-0 overflow-visible z-10 pointer-events-none">
                 {components.map(comp => <g key={comp.id} className="pointer-events-auto"><CircuitComponent data={comp} isSelected={selectedId === comp.id} onPointerDown={(e) => handleCompDown(e, comp.id)} onPortDown={(e, pos) => handlePortDown(e, comp.id, pos)} onLabelClick={() => handleLabelClick(comp.id)} /></g>)}
                 {drawingWire && components.map(comp => <g key={`targets-${comp.id}`} className="pointer-events-auto" transform={`translate(${comp.x}, ${comp.y}) rotate(${comp.rotation})`}><circle cx={-COMPONENT_SIZE/2} cy={0} r={15} fill="transparent" className="cursor-crosshair" onPointerUp={(e) => { e.stopPropagation(); handlePortUp(e, comp.id, 'start'); }} /><circle cx={COMPONENT_SIZE/2} cy={0} r={15} fill="transparent" className="cursor-crosshair" onPointerUp={(e) => { e.stopPropagation(); handlePortUp(e, comp.id, 'end'); }} /></g>)}
            </svg>

            {editingValueId && (
                <div className="absolute z-50 p-3 bg-white shadow-2xl border border-indigo-500 rounded-2xl animate-in fade-in zoom-in-95 duration-150" style={{ left: components.find(c => c.id === editingValueId)?.x ?? 0, top: (components.find(c => c.id === editingValueId)?.y ?? 0) + 50, transform: 'translate(-50%, -50%)' }}>
                    <div className="flex flex-col gap-1.5"><label className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Ajustar Valor</label><input autoFocus type="number" className="w-28 border-2 border-slate-100 rounded-xl px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" value={components.find(c => c.id === editingValueId)?.value ?? 0} onChange={(e) => updateValue(editingValueId, Number(e.target.value))} onKeyDown={(e) => { if(e.key === 'Enter' || e.key === 'Escape') setEditingValueId(null); }} onBlur={() => setEditingValueId(null)} /></div>
                </div>
            )}
            <PropertiesPanel component={selectedId ? components.find(c => c.id === selectedId) || null : null} onChangeValue={updateValue} onDelete={deleteComp} onRotate={rotateComp} onToggleSwitch={toggleSwitch} />

            {showTheory && (
                <div className="absolute inset-0 z-[60] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-sm w-full border-t-8 border-indigo-600 animate-in zoom-in-95 duration-200">
                        <div className="flex items-center gap-3 mb-4 text-indigo-600"><BookOpen className="w-6 h-6" /><h3 className="font-black text-sm uppercase tracking-widest">{showTheory.title}</h3></div>
                        <p className="text-slate-700 font-medium mb-6 leading-relaxed text-sm">{showTheory.msg}</p>
                        <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100 text-center font-mono font-black text-indigo-700 text-xl mb-6 shadow-inner tracking-tighter">{showTheory.formula}</div>
                        <button onClick={() => setShowTheory(null)} className="w-full bg-slate-900 text-white py-3 rounded-2xl font-black uppercase tracking-widest hover:bg-slate-800 transition-colors shadow-lg active:scale-95">Entendido</button>
                    </div>
                </div>
            )}

            {(isSBS || isCustom) && !showFinalScore && (
                <div className="absolute top-4 right-4 z-40 w-[400px] bg-white/95 backdrop-blur-xl shadow-2xl rounded-3xl border border-indigo-100 p-8 animate-in slide-in-from-right duration-300">
                    <div className="flex items-center justify-between mb-6 border-b border-indigo-50 pb-4">
                        <div className="flex items-center gap-2 text-indigo-700">
                            <Calculator className="w-5 h-5"/>
                            <h3 className="font-black uppercase tracking-tighter text-sm">
                                {isCustom ? "Práctica Libre" : `Paso ${resStep + 1} de 6`}
                            </h3>
                        </div>
                        {isCustom ? (
                            <div className="flex items-center gap-1.5 bg-amber-50 px-3 py-1.5 rounded-xl text-xs font-black text-amber-600 border border-amber-100/50">
                                <BrainCircuit className="w-3.5 h-3.5" />
                                <span>MODO LIBRE</span>
                            </div>
                        ) : (
                            <div className="flex items-center gap-1.5 bg-indigo-50 px-3 py-1.5 rounded-xl text-xs font-black text-indigo-600 border border-indigo-100/50">
                                <Trophy className="w-3.5 h-3.5 text-amber-500" />
                                <span>{score} PTS</span>
                            </div>
                        )}
                    </div>

                    {resStep === 0 && (
                        <div>
                            <h4 className="font-black text-slate-800 mb-2 uppercase text-xs tracking-widest text-indigo-600">Paso 0: Comprobar Circuito</h4>
                            <div className="text-sm text-slate-600 mb-6 bg-slate-50 p-5 rounded-2xl border border-slate-200/50 space-y-3">
                                <p className="font-bold text-slate-900 italic leading-tight">
                                    {isCustom ? "Primero, comprueba que tu diseño es un circuito serie válido." : "Replica el circuito de la guía para empezar el análisis:"}
                                </p>
                                {!isCustom ? (
                                    <ul className="space-y-2 font-black text-[11px] uppercase tracking-tighter">
                                        <li>Batería: <b className="text-red-600 ml-2">{currentEx.batteryV}V</b></li>
                                        <li>Interruptor: <b className="text-indigo-600 ml-2">CERRADO</b></li>
                                        <li>Resistencias: <b className="text-amber-600 ml-2">{currentEx.resistors.join('Ω, ')}Ω</b></li>
                                    </ul>
                                ) : (
                                    <p className="text-[10px] text-slate-500 font-bold leading-tight">Asegúrate de tener una sola batería y que todos los componentes estén en el lazo cerrado (ON).</p>
                                )}
                            </div>
                            <button onClick={isCustom ? checkAnswerCustom : checkAnswerSBS} className="w-full bg-indigo-600 text-white py-3.5 rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-700 shadow-xl active:scale-95 transition-all">Comprobar Montaje</button>
                        </div>
                    )}

                    {resStep === 1 && (
                        <div>
                            <h4 className="font-black text-slate-800 mb-2 uppercase text-xs tracking-widest text-indigo-600">Paso 1: R. Equivalente</h4>
                            <p className="text-xs text-slate-500 mb-4 font-bold uppercase tracking-tighter italic">"¿Cuál es el valor de la resistencia total (Req)?"</p>
                            <div className="flex gap-2 mb-6">
                                <input type="number" value={userAnswer} onChange={e => {setUserAnswer(e.target.value); setFeedback(null);}} className="flex-1 border-2 border-slate-100 rounded-2xl px-5 py-3 font-mono text-xl focus:border-indigo-500 outline-none shadow-inner" placeholder="VALOR Ω" />
                                <button onClick={isCustom ? checkAnswerCustom : checkAnswerSBS} className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-700 shadow-lg active:scale-95">Comprobar</button>
                            </div>
                        </div>
                    )}

                    {resStep === 2 && !isCustom && (
                        <div>
                            <h4 className="font-black text-slate-800 mb-2 uppercase text-xs tracking-widest text-indigo-600">3. Circuito Equivalente</h4>
                            <div className="text-sm text-slate-600 mb-6 bg-emerald-50 p-5 rounded-2xl border border-emerald-100 space-y-3">
                                <p className="font-bold text-emerald-900 italic leading-tight">Monta el circuito simplificado con la resistencia total calculada:</p>
                                <ul className="space-y-2 font-black text-[11px] uppercase tracking-tighter">
                                    <li>Batería: <b className="text-red-600 ml-2">{currentEx.batteryV}V</b></li>
                                    <li>Interruptor: <b className="text-indigo-600 ml-2">CERRADO</b></li>
                                    <li>R. Equivalente: <b className="text-emerald-600 ml-2">{reqTotal}Ω</b></li>
                                </ul>
                            </div>
                            <button onClick={checkAnswerSBS} className="w-full bg-emerald-600 text-white py-3.5 rounded-2xl font-black uppercase tracking-widest hover:bg-emerald-700 shadow-xl active:scale-95">Comprobar</button>
                        </div>
                    )}

                    {resStep === 3 && (
                        <div>
                            <h4 className="font-black text-slate-800 mb-2 uppercase text-xs tracking-widest text-indigo-600">Paso 2: Intensidad Total</h4>
                            <p className="text-xs text-slate-500 mb-4 font-bold uppercase tracking-tighter italic">"¿Qué intensidad de corriente (I) circula por el circuito?"</p>
                            <div className="flex gap-2 mb-6">
                                <input type="number" value={userAnswer} onChange={e => {setUserAnswer(e.target.value); setFeedback(null);}} className="flex-1 border-2 border-slate-100 rounded-2xl px-5 py-3 font-mono text-xl focus:border-indigo-500 outline-none shadow-inner" placeholder="VALOR A" />
                                <button onClick={isCustom ? checkAnswerCustom : checkAnswerSBS} className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-700 shadow-lg active:scale-95">Comprobar</button>
                            </div>
                        </div>
                    )}

                    {resStep === 4 && (
                        <div>
                            <h4 className="font-black text-slate-800 mb-2 uppercase text-xs tracking-widest text-indigo-600">Paso 3: Caídas de Tensión</h4>
                            <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-4 flex justify-between">
                                <span>V = I × R</span> 
                                <span>I = {isCustom ? customData?.i.toFixed(2) : iTotal.toFixed(2)}A</span>
                            </div>
                            <div className="space-y-4 mb-6">
                                {(isCustom ? initialCircuit?.c.filter(c => c.type === 'resistor' || c.type === 'bulb') : currentEx.resistors.map((r, i) => ({value: r})) )?.map((comp: any, i: number) => (
                                    <div key={i} className="flex items-center gap-3">
                                        <span className="text-[10px] font-black text-slate-500 w-24 text-right uppercase">Comp.{i+1} ({comp.value}Ω):</span>
                                        <input 
                                            type="number" 
                                            value={userVoltages[i] || ''} 
                                            onChange={e => { const newV = [...userVoltages]; newV[i] = e.target.value; setUserVoltages(newV); setFeedback(null); }} 
                                            className="flex-1 border-2 border-slate-100 rounded-xl px-4 py-2.5 text-sm font-mono focus:border-indigo-500 outline-none shadow-sm" 
                                            placeholder="Voltios" 
                                        />
                                    </div>
                                ))}
                            </div>
                            <button onClick={isCustom ? checkAnswerCustom : checkAnswerSBS} className="w-full bg-indigo-600 text-white py-3.5 rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-700 shadow-xl active:scale-95">Comprobar Voltajes</button>
                        </div>
                    )}

                    {resStep === 5 && (
                        <div>
                            <div className="flex items-center gap-2 mb-4 text-emerald-700"><Table className="w-6 h-6" /><h4 className="font-black text-xl uppercase tracking-tighter">Resultados Finales</h4></div>
                            <div className="bg-slate-900 text-white rounded-2xl p-6 font-mono text-xs space-y-4 mb-8 shadow-2xl border border-slate-800">
                                <div className="flex justify-between border-b border-slate-800 pb-2">
                                    <span className="text-slate-500 uppercase tracking-widest">Voltaje Fuente:</span> 
                                    <span className="text-red-400 font-black">{isCustom ? customData?.v : currentEx.batteryV} V</span>
                                </div>
                                <div className="bg-slate-800/50 p-3 rounded-xl border-l-4 border-amber-500">
                                    <p className="text-[9px] text-amber-400 font-black mb-1 uppercase tracking-widest">Resistencia Total:</p>
                                    <p className="text-lg font-black">{isCustom ? customData?.req : reqTotal} Ω</p>
                                </div>
                                <div className="bg-slate-800/50 p-3 rounded-xl border-l-4 border-blue-400">
                                    <p className="text-[9px] text-blue-400 font-black mb-1 uppercase tracking-widest">Intensidad Serie:</p>
                                    <p className="text-lg font-black">{(isCustom ? customData?.i : iTotal)?.toFixed(2)} A</p>
                                </div>
                                <div className="bg-slate-800/50 p-3 rounded-xl border-l-4 border-emerald-400">
                                    <p className="text-[9px] text-emerald-400 font-black mb-1 uppercase tracking-widest">Reparto Voltajes:</p>
                                    <div className="mt-2 space-y-2">
                                        {(isCustom ? customData?.voltages.map((v, idx) => ({v, label: `Comp ${idx+1}`})) : currentEx.resistors.map((r, i) => ({v: iTotal * r, label: `R${i+1}`})) )?.map((item, i) => (
                                            <div key={i} className="flex justify-between text-[11px] border-b border-slate-700/50 pb-1">
                                                <span>{item.label}:</span> 
                                                <span className="text-emerald-400 font-black">{item.v.toFixed(1)} V</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <button onClick={finishExercise} className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-slate-800 flex items-center justify-center gap-3 active:scale-95 shadow-xl">
                                {isCustom ? "Finalizar Práctica" : "Siguiente Ejercicio"} <ArrowRight className="w-4 h-4"/>
                            </button>
                        </div>
                    )}

                    {feedback === 'correct' && resStep < 5 && (
                        <div className="mt-6 p-4 bg-emerald-50 text-emerald-700 rounded-2xl flex items-center justify-between animate-in zoom-in-95 border border-emerald-100 shadow-sm">
                            <div className="flex items-center gap-3"><CheckCircle2 className="w-6 h-6 text-emerald-500"/> <span className="font-black uppercase text-xs tracking-widest">¡Excelente!</span></div>
                            <button onClick={nextSubStep} className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest active:scale-95">Siguiente Paso</button>
                        </div>
                    )}
                    {feedback === 'incorrect' && (
                        <div className="mt-6 p-4 bg-red-50 text-red-700 rounded-2xl flex flex-col gap-2 animate-in zoom-in-95 border border-red-100 shadow-sm">
                            <div className="flex items-center gap-3"><XCircle className="w-6 h-6 text-red-500"/> <span className="font-black uppercase text-xs tracking-widest">Error</span></div>
                            <p className="text-[10px] font-bold uppercase opacity-80">{errorMessage || "Tus cálculos o el montaje no son correctos."}</p>
                        </div>
                    )}
                </div>
            )}

            {ohmMode && !showFinalScore && (
                 <div className="absolute top-4 right-4 z-40 w-[450px] bg-white/95 backdrop-blur-2xl shadow-2xl rounded-[2rem] border border-indigo-100 p-8 animate-in slide-in-from-right duration-300">
                    <div className="flex items-center justify-between mb-6 border-b border-indigo-50 pb-4">
                        <div className="flex items-center gap-2 text-indigo-700"><GraduationCap className="w-5 h-5"/><h3 className="font-black uppercase tracking-tighter text-sm">Escenario LOMLOE {currentExIdx + 1} / 5</h3></div>
                        <div className="flex items-center gap-2 bg-indigo-50 px-3 py-1.5 rounded-xl text-xs font-black text-indigo-600 border border-indigo-100/50"><Trophy className="w-3.5 h-3.5 text-amber-500" /><span>{score} PTS</span></div>
                    </div>
                    {(() => {
                        const ex = OHM_CHALLENGES[currentExIdx];
                        if (!ex) return null;
                        return (
                            <div className="flex flex-col gap-3">
                                <div className="flex items-center gap-4 bg-gradient-to-br from-indigo-50 to-white p-4 rounded-2xl border border-indigo-100 shadow-sm">
                                    <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-50">{ex.icon}</div>
                                    <h4 className="font-black text-xl text-slate-800 uppercase tracking-tighter leading-none">{ex.title}</h4>
                                </div>
                                <p className="text-xs leading-relaxed text-slate-600 font-bold bg-slate-50/50 p-4 rounded-2xl border border-slate-100 italic">{ex.scenario}</p>
                                <div className="flex flex-col items-center gap-1 mt-2">
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] self-start mb-2">Esquema del Sistema</span>
                                    <ChallengeSchema id={ex.id} />
                                </div>
                                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-inner mt-2">
                                    <p className="text-xs font-black text-indigo-600 mb-3 uppercase tracking-widest">{ex.question}</p>
                                    <div className="flex gap-2">
                                        <input type="number" disabled={showOhmExplanation} value={userAnswer} onChange={e => {setUserAnswer(e.target.value); setFeedback(null);}} className="flex-1 border-2 border-slate-50 rounded-2xl px-5 py-3 font-mono text-2xl focus:border-indigo-400 outline-none shadow-sm disabled:bg-slate-50/50" placeholder="0.00" />
                                        <div className="flex items-center justify-center bg-slate-50 rounded-2xl px-6 font-black text-slate-400 border border-slate-100">{ex.unit}</div>
                                    </div>
                                </div>
                                {!showOhmExplanation ? (
                                    <button onClick={checkAnswerGeneral} className="w-full py-4 mt-2 rounded-2xl font-black text-white shadow-xl bg-indigo-600 hover:bg-indigo-700 uppercase tracking-widest active:scale-95 transition-all shadow-indigo-500/30">Validar Solución</button>
                                ) : (
                                    <div className={`p-5 mt-2 rounded-3xl animate-in zoom-in-95 border-2 ${feedback === 'correct' ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}>
                                        <div className="flex items-center gap-3 mb-3">
                                            {feedback === 'correct' ? <><CheckCircle2 className="w-5 h-5 text-emerald-600" /><span className="font-black text-emerald-700 uppercase text-[11px] tracking-widest">¡Razonamiento Correcto!</span></> : <><XCircle className="w-5 h-5 text-red-600" /><span className="font-black text-red-700 uppercase text-[11px] tracking-widest">Análisis Incorrecto</span></>}
                                        </div>
                                        <p className="text-xs text-slate-700 font-medium mb-5 leading-relaxed bg-white/50 p-4 rounded-xl border border-current/10">{ex.explanation}</p>
                                        <button onClick={nextOhmChallenge} className="w-full bg-slate-900 text-white py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-slate-800 transition-all shadow-lg active:scale-95">{currentExIdx < OHM_CHALLENGES.length - 1 ? 'Siguiente Situación' : 'Ver Evaluación Final'}</button>
                                    </div>
                                )}
                            </div>
                        )
                    })()}
                 </div>
            )}

            {showFinalScore && (
                <div className="absolute inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4">
                    <div className="bg-white rounded-[3rem] shadow-2xl p-10 max-w-md w-full text-center border-t-8 border-indigo-600">
                        <div className="p-6 bg-amber-50 rounded-full w-28 h-28 flex items-center justify-center mx-auto mb-6 shadow-inner border border-amber-100"><Trophy className="w-16 h-16 text-amber-600" /></div>
                        <h2 className="text-3xl font-black text-slate-800 mb-2 uppercase tracking-tighter">¡Entrenamiento Finalizado!</h2>
                        <div className="bg-slate-50 rounded-[2rem] p-8 mb-8 border border-slate-100">
                            <p className="text-[10px] text-slate-400 uppercase font-black tracking-[0.3em] mb-3">Tu Nivel de Competencia</p>
                            <div className="text-7xl font-black text-slate-900 mb-2 tracking-tighter">{( (score / (isSBS ? 15 : 5)) * 10 ).toFixed(1)} <span className="text-2xl text-slate-300">/ 10</span></div>
                        </div>
                        <button onClick={resetModes} className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black uppercase tracking-[0.2em] hover:bg-indigo-700 active:scale-95 transition-all shadow-2xl shadow-indigo-500/40">Volver al Panel Principal</button>
                    </div>
                </div>
            )}
        </div>
      </main>
    </div>
  );
}
