
import { ComponentData, Wire } from '../types';

/**
 * Robust circuit solver using Forward/Backward Reachability.
 * A component is active if and only if it lies on a valid path from 
 * a Battery terminal to its other terminal.
 */
export const solveCircuit = (
  components: ComponentData[],
  wires: Wire[]
): ComponentData[] => {
  // 1. Helper to get unique key for a port
  const getPortKey = (compId: string, port: 'start' | 'end') => `${compId}_${port}`;

  // 2. Build Adjacency List (The Circuit Graph)
  const adj = new Map<string, string[]>();

  const addEdge = (u: string, v: string) => {
    if (!adj.has(u)) adj.set(u, []);
    if (!adj.has(v)) adj.set(v, []);
    adj.get(u)?.push(v);
    adj.get(v)?.push(u);
  };

  // 2a. Wire Connections
  wires.forEach(wire => {
    const u = getPortKey(wire.start.componentId, wire.start.position);
    const v = getPortKey(wire.end.componentId, wire.end.position);
    addEdge(u, v);
  });

  // 2b. Internal Component Connections (Conductivity)
  components.forEach(comp => {
    // Open switches do not conduct
    if (comp.type === 'switch' && !comp.isClosed) return;
    
    // Batteries, resistors, bulbs, and closed switches conduct internally
    const startNode = getPortKey(comp.id, 'start');
    const endNode = getPortKey(comp.id, 'end');
    addEdge(startNode, endNode);
  });

  // 3. Identification of Active Components
  const activeComponentIds = new Set<string>();
  const batteries = components.filter(c => c.type === 'battery');

  batteries.forEach(battery => {
    const startNode = getPortKey(battery.id, 'start'); 
    const endNode = getPortKey(battery.id, 'end');     

    // BFS from one terminal
    const canReachFromStart = new Set<string>();
    const queueStart = [startNode];
    canReachFromStart.add(startNode);

    while(queueStart.length > 0) {
        const u = queueStart.shift()!;
        const neighbors = adj.get(u) || [];
        for(const v of neighbors) {
             // Avoid short-circuiting through the source battery itself to find the loop
             const isInternalSourceEdge = 
                (u === startNode && v === endNode) || 
                (u === endNode && v === startNode);
             
             if (!isInternalSourceEdge && !canReachFromStart.has(v)) {
                 canReachFromStart.add(v);
                 queueStart.push(v);
             }
        }
    }

    // If the other terminal is not reachable, there's no closed loop
    if (!canReachFromStart.has(endNode)) return;

    // Reachable from the target terminal
    const canReachTarget = new Set<string>();
    const queueEnd = [endNode];
    canReachTarget.add(endNode);

    while(queueEnd.length > 0) {
        const u = queueEnd.shift()!;
        const neighbors = adj.get(u) || [];
        for(const v of neighbors) {
             const isInternalSourceEdge = 
                (u === startNode && v === endNode) || 
                (u === endNode && v === startNode);
             
             if (!isInternalSourceEdge && !canReachTarget.has(v)) {
                 canReachTarget.add(v);
                 queueEnd.push(v);
             }
        }
    }

    // Nodes in the intersection are part of the active loop
    const validNodes = new Set<string>();
    canReachFromStart.forEach(node => {
        if (canReachTarget.has(node)) {
            validNodes.add(node);
        }
    });
    
    // Also the terminals of the battery itself are valid
    validNodes.add(startNode);
    validNodes.add(endNode);

    // Mark ALL components active if their ports are part of the loop
    components.forEach(comp => {
        const p1 = getPortKey(comp.id, 'start');
        const p2 = getPortKey(comp.id, 'end');
        
        if (validNodes.has(p1) && validNodes.has(p2)) {
            activeComponentIds.add(comp.id);
        }
    });
  });

  return components.map(comp => ({
    ...comp,
    isActive: activeComponentIds.has(comp.id)
  }));
};
