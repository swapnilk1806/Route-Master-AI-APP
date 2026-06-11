import React, { useState, useEffect, useRef, useCallback, useMemo, createContext, useContext } from 'react';
import {
  View,
  Text,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  Animated,
  TextInput,
  StatusBar,
  Platform,
  Switch,
  ActivityIndicator,
  Easing,
  StyleSheet,
  Modal,
  Alert,
} from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ================================ THEME =======================================

const DARK_THEME = {
  bg: '#0A0A0F',
  bgCard: '#12121A',
  bgElevated: '#1A1A26',
  bgGlass: 'rgba(26,26,38,0.85)',
  border: 'rgba(255,255,255,0.08)',
  borderAccent: 'rgba(108,99,255,0.4)',
  text: '#F0F0FF',
  textSecondary: '#8888AA',
  textMuted: '#44445A',
  accent: '#6C63FF',
  accentLight: '#8B85FF',
  accentDim: 'rgba(108,99,255,0.15)',
  cyan: '#00E5FF',
  cyanDim: 'rgba(0,229,255,0.15)',
  purple: '#9B59B6',
  green: '#00E676',
  greenDim: 'rgba(0,230,118,0.15)',
  orange: '#FF9800',
  orangeDim: 'rgba(255,152,0,0.15)',
  red: '#FF5252',
  redDim: 'rgba(255,82,82,0.15)',
  shadow: 'rgba(0,0,0,0.6)',
  isDark: true,
};

const LIGHT_THEME = {
  bg: '#F2F2FA',
  bgCard: '#FFFFFF',
  bgElevated: '#EAEAF6',
  bgGlass: 'rgba(255,255,255,0.88)',
  border: 'rgba(0,0,0,0.07)',
  borderAccent: 'rgba(108,99,255,0.3)',
  text: '#0D0D1A',
  textSecondary: '#5A5A7A',
  textMuted: '#AAAACC',
  accent: '#6C63FF',
  accentLight: '#8B85FF',
  accentDim: 'rgba(108,99,255,0.1)',
  cyan: '#0099CC',
  cyanDim: 'rgba(0,153,204,0.1)',
  purple: '#7B2FBE',
  green: '#00B060',
  greenDim: 'rgba(0,176,96,0.1)',
  orange: '#E07000',
  orangeDim: 'rgba(224,112,0,0.1)',
  red: '#DD3333',
  redDim: 'rgba(221,51,51,0.1)',
  shadow: 'rgba(100,100,160,0.18)',
  isDark: false,
};

type Theme = typeof DARK_THEME;

// ================================ GRAPH & ALGORITHMS ===========================
// (kept internally for route finding, never shown to user)

interface GraphNode { id: string; label: string; x: number; y: number; type: 'city' | 'hub' | 'waypoint'; }
interface GraphEdge { from: string; to: string; weight: number; distance: number; time: number; }
interface AlgorithmStep {
  visited: Set<string>;
  current: string | null;
  distances: Record<string, number>;
  path: string[];
  queue: string[];
  description: string;
}

const GRAPH_NODES: GraphNode[] = [
  { id: 'A', label: 'Mumbai', x: 60, y: 260, type: 'hub' },
  { id: 'B', label: 'Pune', x: 130, y: 310, type: 'city' },
  { id: 'C', label: 'Nashik', x: 100, y: 170, type: 'city' },
  { id: 'D', label: 'Surat', x: 55, y: 160, type: 'city' },
  { id: 'E', label: 'Ahmedabad', x: 55, y: 80, type: 'hub' },
  { id: 'F', label: 'Vadodara', x: 100, y: 120, type: 'city' },
  { id: 'G', label: 'Aurangabad', x: 195, y: 230, type: 'city' },
  { id: 'H', label: 'Solapur', x: 200, y: 330, type: 'city' },
  { id: 'I', label: 'Hyderabad', x: 255, y: 310, type: 'hub' },
  { id: 'J', label: 'Nagpur', x: 280, y: 200, type: 'city' },
  { id: 'K', label: 'Nanded', x: 245, y: 265, type: 'waypoint' },
  { id: 'L', label: 'Bengaluru', x: 220, y: 420, type: 'hub' },
  { id: 'M', label: 'Chennai', x: 310, y: 390, type: 'hub' },
  { id: 'N', label: 'Vijayawada', x: 310, y: 330, type: 'city' },
  { id: 'O', label: 'Kolkata', x: 370, y: 175, type: 'hub' },
  { id: 'P', label: 'Bhubaneswar', x: 360, y: 245, type: 'city' },
  { id: 'Q', label: 'Delhi', x: 205, y: 60, type: 'hub' },
  { id: 'R', label: 'Jaipur', x: 155, y: 95, type: 'city' },
  { id: 'S', label: 'Indore', x: 170, y: 155, type: 'city' },
  { id: 'T', label: 'Bhopal', x: 220, y: 145, type: 'city' },
  { id: 'U', label: 'Raipur', x: 305, y: 245, type: 'city' },
  { id: 'V', label: 'Goa', x: 125, y: 375, type: 'city' },
];

const GRAPH_EDGES: GraphEdge[] = [
  { from: 'A', to: 'B', weight: 3, distance: 148, time: 170 },
  { from: 'A', to: 'C', weight: 4, distance: 167, time: 200 },
  { from: 'A', to: 'D', weight: 5, distance: 280, time: 310 },
  { from: 'A', to: 'V', weight: 6, distance: 590, time: 660 },
  { from: 'B', to: 'G', weight: 5, distance: 232, time: 270 },
  { from: 'B', to: 'H', weight: 4, distance: 215, time: 255 },
  { from: 'B', to: 'V', weight: 7, distance: 470, time: 530 },
  { from: 'C', to: 'G', weight: 4, distance: 190, time: 220 },
  { from: 'C', to: 'S', weight: 5, distance: 310, time: 360 },
  { from: 'D', to: 'F', weight: 3, distance: 128, time: 140 },
  { from: 'E', to: 'F', weight: 2, distance: 112, time: 125 },
  { from: 'E', to: 'Q', weight: 8, distance: 920, time: 1020 },
  { from: 'F', to: 'S', weight: 4, distance: 210, time: 240 },
  { from: 'G', to: 'J', weight: 6, distance: 488, time: 560 },
  { from: 'G', to: 'K', weight: 4, distance: 220, time: 250 },
  { from: 'H', to: 'I', weight: 4, distance: 242, time: 280 },
  { from: 'H', to: 'L', weight: 8, distance: 556, time: 620 },
  { from: 'I', to: 'K', weight: 3, distance: 189, time: 215 },
  { from: 'I', to: 'N', weight: 3, distance: 274, time: 305 },
  { from: 'I', to: 'M', weight: 6, distance: 626, time: 700 },
  { from: 'J', to: 'T', weight: 4, distance: 350, time: 400 },
  { from: 'J', to: 'U', weight: 3, distance: 256, time: 290 },
  { from: 'J', to: 'O', weight: 9, distance: 1072, time: 1190 },
  { from: 'K', to: 'J', weight: 5, distance: 300, time: 340 },
  { from: 'L', to: 'M', weight: 5, distance: 347, time: 390 },
  { from: 'L', to: 'V', weight: 9, distance: 640, time: 710 },
  { from: 'M', to: 'N', weight: 4, distance: 432, time: 480 },
  { from: 'N', to: 'O', weight: 8, distance: 985, time: 1100 },
  { from: 'N', to: 'P', weight: 6, distance: 520, time: 590 },
  { from: 'O', to: 'P', weight: 3, distance: 442, time: 500 },
  { from: 'P', to: 'U', weight: 5, distance: 480, time: 540 },
  { from: 'Q', to: 'R', weight: 3, distance: 272, time: 310 },
  { from: 'Q', to: 'T', weight: 6, distance: 765, time: 855 },
  { from: 'R', to: 'S', weight: 4, distance: 490, time: 555 },
  { from: 'S', to: 'T', weight: 2, distance: 188, time: 215 },
  { from: 'T', to: 'U', weight: 5, distance: 420, time: 475 },
  { from: 'U', to: 'O', weight: 6, distance: 815, time: 915 },
];

function buildAdjacency() {
  const adj: Record<string, Array<{ node: string; weight: number; distance: number; time: number }>> = {};
  GRAPH_NODES.forEach(n => { adj[n.id] = []; });
  GRAPH_EDGES.forEach(e => {
    adj[e.from].push({ node: e.to, weight: e.weight, distance: e.distance, time: e.time });
    adj[e.to].push({ node: e.from, weight: e.weight, distance: e.distance, time: e.time });
  });
  return adj;
}

class MinHeap {
  private heap: Array<{ node: string; dist: number }> = [];
  push(item: { node: string; dist: number }) { this.heap.push(item); this._bubbleUp(this.heap.length - 1); }
  pop(): { node: string; dist: number } | undefined {
    if (this.heap.length === 0) return undefined;
    const top = this.heap[0];
    const last = this.heap.pop()!;
    if (this.heap.length > 0) { this.heap[0] = last; this._sinkDown(0); }
    return top;
  }
  get size() { return this.heap.length; }
  private _bubbleUp(i: number) {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.heap[parent].dist > this.heap[i].dist) {
        [this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]];
        i = parent;
      } else break;
    }
  }
  private _sinkDown(i: number) {
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const l = 2 * i + 1, r = 2 * i + 2;
      if (l < n && this.heap[l].dist < this.heap[smallest].dist) smallest = l;
      if (r < n && this.heap[r].dist < this.heap[smallest].dist) smallest = r;
      if (smallest !== i) {
        [this.heap[smallest], this.heap[i]] = [this.heap[i], this.heap[smallest]];
        i = smallest;
      } else break;
    }
  }
}

function dijkstra(start: string, end: string) {
  const adj = buildAdjacency();
  const dist: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  const visited = new Set<string>();
  const steps: AlgorithmStep[] = [];
  GRAPH_NODES.forEach(n => { dist[n.id] = Infinity; prev[n.id] = null; });
  dist[start] = 0;
  const pq = new MinHeap();
  pq.push({ node: start, dist: 0 });
  while (pq.size > 0) {
    const { node: u } = pq.pop()!;
    if (visited.has(u)) continue;
    visited.add(u);
    const partialPath: string[] = [];
    let cur: string | null = u;
    while (cur) { partialPath.unshift(cur); cur = prev[cur]; }
    steps.push({
      visited: new Set(visited), current: u, distances: { ...dist }, path: partialPath, queue: [],
      description: `Processing ${GRAPH_NODES.find(n => n.id === u)?.label} (dist: ${dist[u] === Infinity ? '∞' : dist[u]})`,
    });
    if (u === end) break;
    for (const neighbor of adj[u]) {
      if (!visited.has(neighbor.node)) {
        const newDist = dist[u] + neighbor.weight;
        if (newDist < dist[neighbor.node]) {
          dist[neighbor.node] = newDist;
          prev[neighbor.node] = u;
          pq.push({ node: neighbor.node, dist: newDist });
        }
      }
    }
  }
  const path: string[] = [];
  let cur: string | null = end;
  while (cur) { path.unshift(cur); cur = prev[cur]; }
  let totalDistance = 0, totalTime = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const edge = GRAPH_EDGES.find(e => (e.from === path[i] && e.to === path[i+1]) || (e.to === path[i] && e.from === path[i+1]));
    if (edge) { totalDistance += edge.distance; totalTime += edge.time; }
  }
  return { steps, path: path.length > 1 ? path : [], totalWeight: dist[end], totalDistance, totalTime };
}

function bfs(start: string, end: string) {
  const adj = buildAdjacency();
  const visited = new Set<string>([start]);
  const prev: Record<string, string | null> = { [start]: null };
  const queue: string[] = [start];
  const steps: AlgorithmStep[] = [];
  while (queue.length > 0) {
    const u = queue.shift()!;
    const partialPath: string[] = [];
    let cur: string | null = u;
    while (cur !== null) { partialPath.unshift(cur); cur = prev[cur] ?? null; }
    steps.push({
      visited: new Set(visited), current: u, distances: {}, path: partialPath, queue: [...queue],
      description: `BFS visiting ${GRAPH_NODES.find(n => n.id === u)?.label}`,
    });
    if (u === end) break;
    for (const nb of adj[u]) {
      if (!visited.has(nb.node)) {
        visited.add(nb.node);
        prev[nb.node] = u;
        queue.push(nb.node);
      }
    }
  }
  const path: string[] = [];
  let cur: string | null = end;
  while (cur !== null) { path.unshift(cur); cur = prev[cur] ?? null; }
  return { steps, path: path.length > 1 ? path : [] };
}

function dfs(start: string, end: string) {
  const adj = buildAdjacency();
  const visited = new Set<string>();
  const prev: Record<string, string | null> = { [start]: null };
  const stack: string[] = [start];
  const steps: AlgorithmStep[] = [];
  let found = false;
  while (stack.length > 0 && !found) {
    const u = stack.pop()!;
    if (visited.has(u)) continue;
    visited.add(u);
    const partialPath: string[] = [];
    let cur: string | null = u;
    while (cur !== null) { partialPath.unshift(cur); cur = prev[cur] ?? null; }
    steps.push({
      visited: new Set(visited), current: u, distances: {}, path: partialPath, queue: [...stack],
      description: `DFS visiting ${GRAPH_NODES.find(n => n.id === u)?.label}`,
    });
    if (u === end) { found = true; break; }
    for (const nb of adj[u]) {
      if (!visited.has(nb.node)) {
        prev[nb.node] = u;
        stack.push(nb.node);
      }
    }
  }
  const path: string[] = [];
  let cur: string | null = end;
  while (cur !== null && prev[cur] !== undefined) { path.unshift(cur); cur = prev[cur] ?? null; }
  if (cur === start) path.unshift(start);
  return { steps, path: found ? path : [] };
}

// ================================ DATA & UTILS =================================

type Screen = 'dashboard' | 'route' | 'tickets' | 'analytics' | 'saved' | 'profile' | 'booking' | 'ticketDetail';
type AlgoType = 'dijkstra' | 'bfs' | 'dfs';

// Ticket interface
interface Ticket {
  id: string;
  from: string;
  to: string;
  date: string;
  time: string;
  passengerName: string;
  passengerEmail: string;
  passengerPhone: string;
  seats: number;
  busName: string;
  busType: string;
  totalCost: number;
  status: 'confirmed' | 'cancelled';
  bookingDate: string;
  routeDistance: number;
  routeTime: number;
  stops: number;
}

interface SavedRoute { id: string; from: string; to: string; distance: number; time: number; cost: number; favorite: boolean; date: string; }

const SAVED_ROUTES: SavedRoute[] = [
  { id: '1', from: 'Mumbai', to: 'Hyderabad', distance: 711, time: 810, cost: 2800, favorite: true, date: 'Jun 8' },
  { id: '2', from: 'Delhi', to: 'Bengaluru', distance: 2150, time: 2400, cost: 6500, favorite: true, date: 'Jun 6' },
  { id: '3', from: 'Pune', to: 'Goa', distance: 470, time: 530, cost: 1800, favorite: false, date: 'Jun 4' },
  { id: '4', from: 'Ahmedabad', to: 'Nagpur', distance: 890, time: 1020, cost: 3200, favorite: false, date: 'Jun 1' },
  { id: '5', from: 'Chennai', to: 'Kolkata', distance: 1650, time: 1890, cost: 5100, favorite: true, date: 'May 29' },
  { id: '6', from: 'Mumbai', to: 'Delhi', distance: 1400, time: 1560, cost: 5200, favorite: true, date: 'May 25' },
  { id: '7', from: 'Bengaluru', to: 'Hyderabad', distance: 570, time: 660, cost: 2200, favorite: false, date: 'May 22' },
  { id: '8', from: 'Kolkata', to: 'Chennai', distance: 1650, time: 1890, cost: 5100, favorite: false, date: 'May 20' },
  { id: '9', from: 'Jaipur', to: 'Mumbai', distance: 1150, time: 1320, cost: 4100, favorite: true, date: 'May 18' },
  { id: '10', from: 'Lucknow', to: 'Delhi', distance: 550, time: 630, cost: 2100, favorite: false, date: 'May 15' },
  { id: '11', from: 'Hyderabad', to: 'Bengaluru', distance: 570, time: 660, cost: 2200, favorite: true, date: 'May 12' },
  { id: '12', from: 'Pune', to: 'Mumbai', distance: 148, time: 170, cost: 600, favorite: false, date: 'May 10' },
  { id: '13', from: 'Goa', to: 'Bengaluru', distance: 640, time: 710, cost: 2400, favorite: true, date: 'May 8' },
  { id: '14', from: 'Nagpur', to: 'Pune', distance: 700, time: 800, cost: 2600, favorite: false, date: 'May 5' },
  { id: '15', from: 'Chennai', to: 'Bengaluru', distance: 347, time: 390, cost: 1400, favorite: true, date: 'May 3' },
  { id: '16', from: 'Kolkata', to: 'Bhubaneswar', distance: 442, time: 500, cost: 1700, favorite: false, date: 'Apr 30' },
  { id: '17', from: 'Ahmedabad', to: 'Mumbai', distance: 520, time: 600, cost: 2000, favorite: true, date: 'Apr 28' },
  { id: '18', from: 'Delhi', to: 'Jaipur', distance: 272, time: 310, cost: 1100, favorite: false, date: 'Apr 25' },
  { id: '19', from: 'Hyderabad', to: 'Chennai', distance: 626, time: 700, cost: 2400, favorite: true, date: 'Apr 22' },
  { id: '20', from: 'Indore', to: 'Bhopal', distance: 188, time: 215, cost: 750, favorite: false, date: 'Apr 20' },
  { id: '21', from: 'Surat', to: 'Ahmedabad', distance: 230, time: 260, cost: 900, favorite: true, date: 'Apr 18' },
  { id: '22', from: 'Vadodara', to: 'Surat', distance: 128, time: 140, cost: 500, favorite: false, date: 'Apr 15' },
  { id: '23', from: 'Nashik', to: 'Mumbai', distance: 167, time: 200, cost: 650, favorite: true, date: 'Apr 12' },
  { id: '24', from: 'Aurangabad', to: 'Mumbai', distance: 350, time: 400, cost: 1350, favorite: false, date: 'Apr 10' },
  { id: '25', from: 'Solapur', to: 'Hyderabad', distance: 242, time: 280, cost: 950, favorite: true, date: 'Apr 8' },
];
const CITY_LIST = GRAPH_NODES.map(n => n.label);
function formatTime(minutes: number): string { const h = Math.floor(minutes / 60); const m = minutes % 60; return h > 0 ? `${h}h ${m}m` : `${m}m`; }
function formatDistance(km: number): string { return km >= 1000 ? `${(km / 1000).toFixed(1)}k km` : `${km} km`; }

// ================================ STYLE HELPER =================================

const useStyles = <T extends StyleSheet.NamedStyles<T>>(
  factory: (theme: Theme) => T,
  theme: Theme
): T => {
  return useMemo(() => StyleSheet.create(factory(theme)), [factory, theme]);
};

// ================================ REUSABLE COMPONENTS ===========================

const Badge: React.FC<{ label: string; color: string; bg: string }> = ({ label, color, bg }) => {
  const styles = useMemo(() => StyleSheet.create({
    container: { backgroundColor: bg, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 },
    text: { color, fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  }), [bg, color]);
  return <View style={styles.container}><Text style={styles.text}>{label}</Text></View>;
};

const Divider: React.FC<{ theme: Theme }> = ({ theme }) => {
  const styles = useMemo(() => StyleSheet.create({ line: { height: 1, backgroundColor: theme.border, marginVertical: 12 } }), [theme.border]);
  return <View style={styles.line} />;
};

const GlassCard: React.FC<{ theme: Theme; children: React.ReactNode; style?: any; onPress?: () => void }> = ({
  theme, children, style, onPress,
}) => {
  const scale = useRef(new Animated.Value(1)).current;
  const onPressIn = () => Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 50 }).start();
  const onPressOut = () => Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50 }).start();
  const baseStyles = useMemo(() => StyleSheet.create({
    card: {
      backgroundColor: theme.bgCard,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: theme.border,
      padding: 16,
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 1,
      shadowRadius: 20,
      elevation: 10,
    },
  }), [theme]);
  return (
    <TouchableOpacity activeOpacity={1} onPress={onPress} onPressIn={onPressIn} onPressOut={onPressOut} disabled={!onPress}>
      <Animated.View style={[baseStyles.card, { transform: [{ scale }] }, style]}>
        {children}
      </Animated.View>
    </TouchableOpacity>
  );
};

const PulseRing: React.FC<{ color: string; size: number }> = ({ color, size }) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(anim, { toValue: 1, duration: 1600, easing: Easing.out(Easing.ease), useNativeDriver: true }),
      Animated.timing(anim, { toValue: 0, duration: 0, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [anim]);
  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [1, 2.2] });
  const opacity = anim.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0.6, 0.2, 0] });
  const ringStyle = useMemo(() => StyleSheet.create({
    ring: { position: 'absolute', width: size, height: size, borderRadius: size / 2, borderWidth: 1.5, borderColor: color },
  }), [size, color]);
  return <Animated.View style={[ringStyle.ring, { transform: [{ scale }], opacity }]} />;
};

// ================================ TICKET CONTEXT ===============================

interface TicketContextType {
  tickets: Ticket[];
  addTicket: (ticket: Ticket) => void;
}
const TicketContext = createContext<TicketContextType>({ tickets: [], addTicket: () => {} });
export const useTickets = () => useContext(TicketContext);

// ================================ SPLASH SCREEN ================================

const SplashScreen: React.FC<{ onDone: () => void; theme: Theme }> = ({ onDone, theme }) => {
  const logoScale = useRef(new Animated.Value(0)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const ringAnim = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const loopRefs = useRef<Animated.CompositeAnimation[]>([]);
  
  const particles = useMemo(() => Array.from({ length: 28 }, (_, i) => ({
    x: Math.random() * SCREEN_WIDTH, y: Math.random() * SCREEN_HEIGHT,
    size: Math.random() * 3 + 1, anim: new Animated.Value(0),
    color: i % 3 === 0 ? theme.accent : i % 3 === 1 ? theme.cyan : theme.purple,
  })), [theme.accent, theme.cyan, theme.purple]);

  const particleStyles = useMemo(() => {
    return particles.map(p => StyleSheet.create({
      particle: {
        position: 'absolute', left: p.x, top: p.y,
        width: p.size, height: p.size, borderRadius: p.size / 2,
        backgroundColor: p.color,
      },
    }));
  }, [particles]);

  useEffect(() => {
    const loops: Animated.CompositeAnimation[] = [];
    particles.forEach((p, i) => {
      const loop = Animated.loop(Animated.sequence([
        Animated.delay(i * 120),
        Animated.timing(p.anim, { toValue: 1, duration: 2800 + i * 100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(p.anim, { toValue: 0, duration: 2800 + i * 100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]));
      loop.start();
      loops.push(loop);
    });
    loopRefs.current = loops;
    const sequence = Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
        Animated.timing(logoOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
      ]),
      Animated.timing(ringAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(textOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.delay(1400),
      Animated.parallel([
        Animated.timing(logoOpacity, { toValue: 0, duration: 400, useNativeDriver: true }),
        Animated.timing(textOpacity, { toValue: 0, duration: 400, useNativeDriver: true }),
      ]),
    ]);
    sequence.start(() => onDone());
    return () => { sequence.stop(); loopRefs.current.forEach(loop => loop.stop()); };
  }, [logoScale, logoOpacity, ringAnim, textOpacity, onDone, particles]);

  const ringScale = ringAnim.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] });
  const styles = useMemo(() => StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.bg, alignItems: 'center', justifyContent: 'center' },
    ringWrapper: { width: 100, height: 100, borderRadius: 50, borderWidth: 2, borderColor: theme.accent, alignItems: 'center', justifyContent: 'center' },
    logoBox: { width: 84, height: 84, borderRadius: 42, backgroundColor: theme.accent, alignItems: 'center', justifyContent: 'center', shadowColor: theme.accent, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 24, elevation: 20 },
    title: { color: theme.text, fontSize: 28, fontWeight: '800', letterSpacing: 0.5 },
    subtitle: { color: theme.textSecondary, fontSize: 13, marginTop: 6, letterSpacing: 1 },
  }), [theme]);

  return (
    <View style={styles.container}>
      {particles.map((p, i) => (
        <Animated.View key={i} style={[particleStyles[i].particle, {
          opacity: p.anim.interpolate({ inputRange: [0, 1], outputRange: [0.1, 0.6] }),
          transform: [{ translateY: p.anim.interpolate({ inputRange: [0, 1], outputRange: [0, -24] }) }],
        }]} />
      ))}
      <Animated.View style={{ transform: [{ scale: ringScale }], opacity: ringAnim, alignItems: 'center', justifyContent: 'center' }}>
        <View style={styles.ringWrapper}><PulseRing color={theme.accent} size={100} /></View>
      </Animated.View>
      <Animated.View style={{ transform: [{ scale: logoScale }], opacity: logoOpacity, alignItems: 'center', position: 'absolute' }}>
        <View style={styles.logoBox}><Text style={{ fontSize: 36 }}>🗺️</Text></View>
      </Animated.View>
      <Animated.View style={{ opacity: textOpacity, alignItems: 'center', marginTop: 130, position: 'absolute', bottom: SCREEN_HEIGHT * 0.2 }}>
        <Text style={styles.title}>RouteMaster AI</Text>
        <Text style={styles.subtitle}>INTELLIGENT ROUTE OPTIMIZATION</Text>
        <ActivityIndicator color={theme.accent} style={{ marginTop: 28 }} />
      </Animated.View>
    </View>
  );
};

// ================================ MINI BAR CHART ===============================

const MiniBarChart: React.FC<{ theme: Theme; data: number[]; labels: string[]; color: string }> = ({ theme, data, labels, color }) => {
  const max = Math.max(...data);
  const anims = useMemo(() => data.map(() => new Animated.Value(0)), [data]);
  useEffect(() => {
    const animations = anims.map(a => Animated.timing(a, { toValue: 1, duration: 600, easing: Easing.out(Easing.back(1.2)), useNativeDriver: true }));
    Animated.stagger(80, animations).start();
    return () => animations.forEach(a => a.stop());
  }, [anims]);
  const styles = useMemo(() => StyleSheet.create({
    container: { flexDirection: 'row', alignItems: 'flex-end', height: 70, gap: 6 },
    barWrapper: { flex: 1, alignItems: 'center' },
    bar: { width: '100%', borderRadius: 5, backgroundColor: color },
    label: { color: theme.textMuted, fontSize: 9, marginTop: 4 },
  }), [theme.textMuted, color]);
  return (
    <View style={styles.container}>
      {data.map((v, i) => {
        const h = (v / max) * 60;
        return (
          <View key={i} style={styles.barWrapper}>
            <Animated.View style={[styles.bar, { height: h, opacity: anims[i], transform: [{ scaleY: anims[i] }] }]} />
            <Text style={styles.label}>{labels[i]}</Text>
          </View>
        );
      })}
    </View>
  );
};

// ================================ DASHBOARD SCREEN =============================

const DashboardScreen: React.FC<{ theme: Theme; onNavigate: (s: Screen, params?: any) => void }> = ({ theme, onNavigate }) => {
  const scrollY = useRef(new Animated.Value(0)).current;
  const [refreshing, setRefreshing] = useState(false);
  const headerOpacity = scrollY.interpolate({ inputRange: [0, 80], outputRange: [1, 0.6], extrapolate: 'clamp' });
  const onRefresh = useCallback(() => { setRefreshing(true); setTimeout(() => setRefreshing(false), 1500); }, []);
  const weeklyData = [24, 38, 29, 52, 47, 61, 44];
  const weekLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const quickActions = [
    { icon: '🔍', label: 'Find Route', screen: 'route' as Screen, dim: theme.accentDim },
    { icon: '📊', label: 'Analytics', screen: 'analytics' as Screen, dim: theme.cyanDim },
    { icon: '🎫', label: 'My Tickets', screen: 'tickets' as Screen, dim: 'rgba(155,89,182,0.15)' },
    { icon: '📍', label: 'Saved', screen: 'saved' as Screen, dim: theme.greenDim },
  ];
  const travelInsights = [
    { icon: '🚀', title: 'Fastest Route Today', desc: 'Mumbai → Pune via NH48: 2h 10m avg', badge: 'LIVE' },
    { icon: '💡', title: 'Cost-Save Opportunity', desc: 'Alternate route saves ₹340 on Delhi-Jaipur', badge: 'AI' },
    { icon: '⚠️', title: 'Traffic Alert', desc: 'Congestion on Bengaluru-Chennai corridor', badge: 'ALERT' },
  ];
  const styles = useStyles((t) => ({
    container: { flex: 1, backgroundColor: t.bg },
    hero: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 24, backgroundColor: t.bgElevated, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, borderWidth: 1, borderColor: t.border },
    heroRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    greeting: { color: t.textSecondary, fontSize: 13, letterSpacing: 0.5 },
    name: { color: t.text, fontSize: 26, fontWeight: '800', marginTop: 2 },
    levelContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 6 },
    levelDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: t.green },
    levelText: { color: t.textSecondary, fontSize: 12 },
    avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center', shadowColor: t.accent, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 12, elevation: 10 },
    searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: t.bg, borderRadius: 14, padding: 14, marginTop: 18, borderWidth: 1, borderColor: t.borderAccent },
    searchIcon: { fontSize: 16, marginRight: 10 },
    searchText: { color: t.textMuted, fontSize: 14, flex: 1 },
    aiBadge: { backgroundColor: t.accentDim, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
    aiText: { color: t.accent, fontSize: 11, fontWeight: '700' },
    sectionHeader: { color: t.textSecondary, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 12, marginTop: 24 },
    quickActionsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
    quickAction: { flex: 1, alignItems: 'center', backgroundColor: t.bgCard, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: t.border },
    quickIconBg: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
    quickLabel: { color: t.textSecondary, fontSize: 10, textAlign: 'center', fontWeight: '600' },
    insightCard: { marginBottom: 10, flexDirection: 'row', alignItems: 'flex-start' },
    insightIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: t.accentDim, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    insightTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 3 },
    insightTitle: { color: t.text, fontSize: 14, fontWeight: '700', flex: 1 },
    insightDesc: { color: t.textSecondary, fontSize: 12, lineHeight: 18 },
    recentRoute: { marginBottom: 10 },
    recentRouteRow: { flexDirection: 'row', alignItems: 'center' },
    recentIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: t.accentDim, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    recentInfo: { flex: 1 },
    recentTitle: { color: t.text, fontSize: 14, fontWeight: '600' },
    recentSub: { color: t.textSecondary, fontSize: 12, marginTop: 2 },
    recentCost: { color: t.accent, fontWeight: '700', fontSize: 13 },
  }), theme);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false} onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })} scrollEventThrottle={16} refreshing={refreshing} onRefresh={onRefresh}>
      <Animated.View style={{ opacity: headerOpacity }}>
        <View style={styles.hero}>
          <View style={styles.heroRow}>
            <View>
              <Text style={styles.greeting}>Good morning 👋</Text>
              <Text style={styles.name}>Arjun Sharma</Text>
              <View style={styles.levelContainer}>
                <View style={styles.levelDot} />
                <Text style={styles.levelText}>Route Master · Level 7</Text>
              </View>
            </View>
            <TouchableOpacity onPress={() => onNavigate('profile')} style={styles.avatar}>
              <Text style={{ fontSize: 22 }}>👤</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity onPress={() => onNavigate('route')} style={styles.searchBar}>
            <Text style={styles.searchIcon}>🔍</Text>
            <Text style={styles.searchText}>Search routes, cities...</Text>
            <View style={styles.aiBadge}><Text style={styles.aiText}>AI</Text></View>
          </TouchableOpacity>
        </View>
      </Animated.View>
      <View style={{ paddingHorizontal: 16, paddingTop: 20 }}>
        <Text style={styles.sectionHeader}>OVERVIEW</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 }}>
          {[
            { icon: '🗺️', label: 'Routes Planned', value: '1,284', delta: '+12%', positive: true, dim: theme.accentDim, color: theme.accent },
            { icon: '⏱️', label: 'Hours Saved', value: '347h', delta: '+8%', positive: true, dim: theme.cyanDim, color: theme.cyan },
            { icon: '💰', label: 'Cost Saved', value: '₹82K', delta: '+24%', positive: true, dim: theme.greenDim, color: theme.green },
            { icon: '🏆', label: 'Efficiency', value: '96.4%', delta: '-0.2%', positive: false, dim: theme.orangeDim, color: theme.orange },
          ].map((k, idx) => (
            <GlassCard key={idx} theme={theme} style={{ flex: 1, minWidth: (SCREEN_WIDTH - 52) / 2, margin: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: k.dim, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 18 }}>{k.icon}</Text>
                </View>
                <Badge label={k.delta} color={k.positive ? theme.green : theme.red} bg={k.positive ? theme.greenDim : theme.redDim} />
              </View>
              <Text style={{ color: theme.text, fontSize: 24, fontWeight: '800' }}>{k.value}</Text>
              <Text style={{ color: theme.textSecondary, fontSize: 12, marginTop: 4 }}>{k.label}</Text>
            </GlassCard>
          ))}
        </View>
        <Text style={styles.sectionHeader}>QUICK ACTIONS</Text>
        <View style={styles.quickActionsRow}>
          {quickActions.map((a, i) => (
            <TouchableOpacity key={i} onPress={() => onNavigate(a.screen)} style={styles.quickAction}>
              <View style={[styles.quickIconBg, { backgroundColor: a.dim }]}>
                <Text style={{ fontSize: 20 }}>{a.icon}</Text>
              </View>
              <Text style={styles.quickLabel}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <GlassCard theme={theme} style={{ marginTop: 20 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <View><Text style={{ color: theme.text, fontSize: 16, fontWeight: '700' }}>Weekly Routes</Text><Text style={{ color: theme.textSecondary, fontSize: 12 }}>295 routes this week</Text></View>
            <Badge label="+18% vs last wk" color={theme.green} bg={theme.greenDim} />
          </View>
          <MiniBarChart theme={theme} data={weeklyData} labels={weekLabels} color={theme.accent} />
        </GlassCard>
        <Text style={styles.sectionHeader}>TRAVEL INSIGHTS</Text>
        {travelInsights.map((insight, i) => (
          <GlassCard key={i} theme={theme} style={styles.insightCard}>
            <View style={styles.insightIcon}><Text style={{ fontSize: 18 }}>{insight.icon}</Text></View>
            <View style={{ flex: 1 }}>
              <View style={styles.insightTitleRow}>
                <Text style={styles.insightTitle}>{insight.title}</Text>
                <Badge label={insight.badge} color={insight.badge === 'ALERT' ? theme.orange : insight.badge === 'LIVE' ? theme.green : theme.accent} bg={insight.badge === 'ALERT' ? theme.orangeDim : insight.badge === 'LIVE' ? theme.greenDim : theme.accentDim} />
              </View>
              <Text style={styles.insightDesc}>{insight.desc}</Text>
            </View>
          </GlassCard>
        ))}
        <Text style={styles.sectionHeader}>RECENT ROUTES</Text>
        {SAVED_ROUTES.slice(0, 5).map((r, i) => (
          <GlassCard key={i} theme={theme} style={styles.recentRoute} onPress={() => onNavigate('saved')}>
            <View style={styles.recentRouteRow}>
              <View style={styles.recentIcon}><Text style={{ fontSize: 18 }}>📍</Text></View>
              <View style={styles.recentInfo}>
                <Text style={styles.recentTitle}>{r.from} → {r.to}</Text>
                <Text style={styles.recentSub}>{formatDistance(r.distance)} · {formatTime(r.time)} · {r.date}</Text>
              </View>
              <Text style={styles.recentCost}>₹{r.cost.toLocaleString()}</Text>
            </View>
          </GlassCard>
        ))}
        <View style={{ height: 100 }} />
      </View>
    </ScrollView>
  );
};

// ================================ ROUTE FINDER SCREEN ==========================

interface RouteResult { path: string[]; distance: number; time: number; cost: number; label: string; color: string; }

const RouteFinderScreen: React.FC<{ theme: Theme; onNavigate: (s: Screen, params?: any) => void }> = ({ theme, onNavigate }) => {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [fromSuggestions, setFromSuggestions] = useState<string[]>([]);
  const [toSuggestions, setToSuggestions] = useState<string[]>([]);
  const [routes, setRoutes] = useState<RouteResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeField, setActiveField] = useState<'from' | 'to' | null>(null);
  const listAnim = useRef(new Animated.Value(0)).current;
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const getSuggestions = useCallback((text: string) => CITY_LIST.filter(c => c.toLowerCase().includes(text.toLowerCase()) && text.length > 0), []);

  const findRoutes = useCallback(() => {
    const fromNode = GRAPH_NODES.find(n => n.label === from);
    const toNode = GRAPH_NODES.find(n => n.label === to);
    if (!fromNode || !toNode) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setLoading(true);
    setRoutes([]);
    timeoutRef.current = setTimeout(() => {
      const dijk = dijkstra(fromNode.id, toNode.id);
      const b = bfs(fromNode.id, toNode.id);
      const d = dfs(fromNode.id, toNode.id);
      const toLabels = (path: string[]) => path.map(id => GRAPH_NODES.find(n => n.id === id)?.label || id);
      const results: RouteResult[] = [];
      if (dijk.path.length > 0) {
        results.push({ path: toLabels(dijk.path), distance: dijk.totalDistance, time: dijk.totalTime, cost: Math.round(dijk.totalDistance * 2.8 + dijk.totalTime * 1.2), label: 'Recommended Route', color: theme.green });
      }
      if (b.path.length > 0 && b.path.join() !== dijk.path.join()) {
        let dist = 0, time = 0;
        for (let i = 0; i < b.path.length - 1; i++) {
          const e = GRAPH_EDGES.find(e2 => (e2.from === b.path[i] && e2.to === b.path[i+1]) || (e2.to === b.path[i] && e2.from === b.path[i+1]));
          if (e) { dist += e.distance; time += e.time; }
        }
        results.push({ path: toLabels(b.path), distance: dist, time, cost: Math.round(dist * 2.5 + time * 1.1), label: 'Fastest Path', color: theme.cyan });
      }
      if (d.path.length > 0 && d.path.join() !== dijk.path.join() && d.path.join() !== b.path.join()) {
        let dist = 0, time = 0;
        for (let i = 0; i < d.path.length - 1; i++) {
          const e = GRAPH_EDGES.find(e2 => (e2.from === d.path[i] && e2.to === d.path[i+1]) || (e2.to === d.path[i] && e2.from === d.path[i+1]));
          if (e) { dist += e.distance; time += e.time; }
        }
        results.push({ path: toLabels(d.path), distance: dist, time, cost: Math.round(dist * 2.2 + time * 0.9), label: 'Scenic Route', color: theme.orange });
      }
      setRoutes(results);
      setLoading(false);
      Animated.timing(listAnim, { toValue: 1, duration: 500, easing: Easing.out(Easing.exp), useNativeDriver: true }).start();
    }, 1200);
  }, [from, to, theme.green, theme.cyan, theme.orange]);

  const swap = useCallback(() => { const tmp = from; setFrom(to); setTo(tmp); }, [from, to]);
  useEffect(() => { return () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); }; }, []);

  const styles = useStyles((t) => ({
    container: { flex: 1, backgroundColor: t.bg },
    header: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
    title: { color: t.text, fontSize: 28, fontWeight: '800' },
    subtitle: { color: t.textSecondary, fontSize: 14, marginTop: 2 },
    inputCard: { marginBottom: 16 },
    fromRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    iconBox: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    inputLabel: { color: t.textMuted, fontSize: 10, fontWeight: '700', marginBottom: 2 },
    textInput: { color: t.text, fontSize: 16, fontWeight: '600', padding: 0, flex: 1 },
    suggestionsContainer: { backgroundColor: t.bgElevated, borderRadius: 12, marginBottom: 8, overflow: 'hidden' },
    suggestionItem: { paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: t.border },
    suggestionText: { color: t.text, fontSize: 14 },
    swapButton: { width: 36, height: 36, borderRadius: 18, backgroundColor: t.accentDim, alignItems: 'center', justifyContent: 'center' },
    findButton: { borderRadius: 16, padding: 16, alignItems: 'center', marginBottom: 24, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.45, shadowRadius: 16, elevation: 10 },
    findButtonText: { fontSize: 16, fontWeight: '700', letterSpacing: 0.5 },
    skeleton: { backgroundColor: t.bgCard, borderRadius: 20, height: 140, marginBottom: 12, borderWidth: 1, borderColor: t.border, overflow: 'hidden' },
    routeCard: { marginBottom: 14, borderLeftWidth: 3 },
    routeHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    routeBadge: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5, marginBottom: 3 },
    routeLabel: { fontSize: 16, fontWeight: '700' },
    costContainer: { alignItems: 'flex-end' },
    costValue: { fontSize: 20, fontWeight: '800' },
    costEstimate: { color: t.textMuted, fontSize: 10 },
    statsRow: { flexDirection: 'row', gap: 16, marginBottom: 14 },
    statItem: { flex: 1, backgroundColor: t.bgElevated, borderRadius: 10, padding: 10, alignItems: 'center' },
    statIcon: { fontSize: 14 },
    statValue: { color: t.text, fontSize: 13, fontWeight: '700', marginTop: 3 },
    statSub: { color: t.textMuted, fontSize: 9, marginTop: 1 },
    pathContainer: { flexDirection: 'row', alignItems: 'center' },
    pathCity: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1 },
    pathCityText: { fontSize: 11, fontWeight: '600' },
    arrow: { color: t.textMuted, marginHorizontal: 3, fontSize: 12 },
    bookButton: { marginTop: 12, backgroundColor: t.accent, borderRadius: 12, padding: 10, alignItems: 'center' },
    bookButtonText: { color: '#fff', fontSize: 14, fontWeight: '700' },
    emptyState: { alignItems: 'center', paddingVertical: 48 },
    emptyIcon: { fontSize: 52 },
    emptyTitle: { color: t.text, fontSize: 18, fontWeight: '700', marginTop: 16 },
    emptySub: { color: t.textSecondary, fontSize: 14, marginTop: 6, textAlign: 'center' },
  }), theme);

  const handleBookTrip = (route: RouteResult) => {
    onNavigate('booking', { route });
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={styles.title}>Smart Route</Text>
        <Text style={styles.subtitle}>AI-powered route optimization</Text>
      </View>
      <View style={{ paddingHorizontal: 16 }}>
        <GlassCard theme={theme} style={styles.inputCard}>
          <View style={styles.fromRow}>
            <View style={[styles.iconBox, { backgroundColor: theme.greenDim }]}><Text style={{ fontSize: 14 }}>🟢</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.inputLabel}>FROM</Text>
              <TextInput value={from} onChangeText={t => { setFrom(t); setFromSuggestions(getSuggestions(t)); }} onFocus={() => setActiveField('from')} placeholder="Origin city" placeholderTextColor={theme.textMuted} style={styles.textInput} />
            </View>
          </View>
          {fromSuggestions.length > 0 && activeField === 'from' && (
            <View style={styles.suggestionsContainer}>
              {fromSuggestions.slice(0, 4).map((s, i) => (
                <TouchableOpacity key={i} onPress={() => { setFrom(s); setFromSuggestions([]); setActiveField(null); }} style={[styles.suggestionItem, i === 3 && { borderBottomWidth: 0 }]}>
                  <Text style={styles.suggestionText}>📍 {s}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
          <Divider theme={theme} />
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={[styles.iconBox, { backgroundColor: theme.redDim }]}><Text style={{ fontSize: 14 }}>🔴</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.inputLabel}>TO</Text>
              <TextInput value={to} onChangeText={t => { setTo(t); setToSuggestions(getSuggestions(t)); }} onFocus={() => setActiveField('to')} placeholder="Destination city" placeholderTextColor={theme.textMuted} style={styles.textInput} />
            </View>
            <TouchableOpacity onPress={swap} style={styles.swapButton}><Text style={{ fontSize: 16 }}>⇅</Text></TouchableOpacity>
          </View>
          {toSuggestions.length > 0 && activeField === 'to' && (
            <View style={[styles.suggestionsContainer, { marginTop: 8 }]}>
              {toSuggestions.slice(0, 4).map((s, i) => (
                <TouchableOpacity key={i} onPress={() => { setTo(s); setToSuggestions([]); setActiveField(null); }} style={[styles.suggestionItem, i === 3 && { borderBottomWidth: 0 }]}>
                  <Text style={styles.suggestionText}>📍 {s}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </GlassCard>
        <TouchableOpacity onPress={findRoutes} disabled={!from || !to || loading} style={[styles.findButton, { backgroundColor: from && to ? theme.accent : theme.bgElevated, shadowColor: from && to ? theme.accent : 'transparent' }]}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={[styles.findButtonText, { color: from && to ? '#fff' : theme.textMuted }]}>🔍  Find Best Routes</Text>}
        </TouchableOpacity>
        {loading && [0, 1, 2].map(i => <View key={i} style={styles.skeleton}><View style={{ flex: 1, backgroundColor: theme.bgElevated, opacity: 0.3 }} /></View>)}
        {routes.map((r, i) => (
          <Animated.View key={i} style={{ opacity: listAnim, transform: [{ translateY: listAnim.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }] }}>
            <GlassCard theme={theme} style={[styles.routeCard, { borderLeftColor: r.color }]}>
              <View style={styles.routeHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.routeBadge, { color: r.color }]}>{i === 0 ? '⭐ RECOMMENDED' : i === 1 ? '🔵 FASTEST' : '🟠 SCENIC'}</Text>
                  <Text style={[styles.routeLabel, { color: theme.text }]}>{r.label}</Text>
                </View>
                <View style={styles.costContainer}>
                  <Text style={[styles.costValue, { color: theme.text }]}>₹{r.cost.toLocaleString()}</Text>
                  <Text style={styles.costEstimate}>estimated</Text>
                </View>
              </View>
              <View style={styles.statsRow}>
                {[
                  { icon: '📏', label: formatDistance(r.distance), sub: 'distance' },
                  { icon: '⏱️', label: formatTime(r.time), sub: 'travel time' },
                  { icon: '🛑', label: `${r.path.length - 1}`, sub: 'stops' },
                ].map((stat, si) => (
                  <View key={si} style={styles.statItem}>
                    <Text style={styles.statIcon}>{stat.icon}</Text>
                    <Text style={styles.statValue}>{stat.label}</Text>
                    <Text style={styles.statSub}>{stat.sub}</Text>
                  </View>
                ))}
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.pathContainer}>
                  {r.path.map((city, ci) => (
                    <View key={ci} style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <View style={[styles.pathCity, { backgroundColor: ci === 0 || ci === r.path.length - 1 ? r.color : theme.bgElevated, borderColor: ci === 0 || ci === r.path.length - 1 ? r.color : theme.border }]}>
                        <Text style={[styles.pathCityText, { color: ci === 0 || ci === r.path.length - 1 ? '#fff' : theme.textSecondary }]}>{city}</Text>
                      </View>
                      {ci < r.path.length - 1 && <Text style={styles.arrow}>→</Text>}
                    </View>
                  ))}
                </View>
              </ScrollView>
              <TouchableOpacity style={styles.bookButton} onPress={() => handleBookTrip(r)}>
                <Text style={styles.bookButtonText}>📖 Book This Trip</Text>
              </TouchableOpacity>
            </GlassCard>
          </Animated.View>
        ))}
        {routes.length === 0 && !loading && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🗺️</Text>
            <Text style={styles.emptyTitle}>Plan your journey</Text>
            <Text style={styles.emptySub}>Enter origin and destination{'\n'}to get AI-optimized routes</Text>
          </View>
        )}
        <View style={{ height: 100 }} />
      </View>
    </ScrollView>
  );
};

// ================================ BOOKING FORM SCREEN ===========================

const BookingFormScreen: React.FC<{ theme: Theme; route: RouteResult; onNavigate: (s: Screen, params?: any) => void; addTicket: (ticket: Ticket) => void }> = ({ theme, route, onNavigate, addTicket }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [passengers, setPassengers] = useState('1');
  const [paying, setPaying] = useState(false);
  const styles = useStyles((t) => ({
    container: { flex: 1, backgroundColor: t.bg },
    header: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
    title: { color: t.text, fontSize: 28, fontWeight: '800' },
    subtitle: { color: t.textSecondary, fontSize: 14, marginTop: 2 },
    formCard: { marginBottom: 16 },
    label: { color: t.textSecondary, fontSize: 12, fontWeight: '600', marginBottom: 4 },
    input: { backgroundColor: t.bgElevated, borderRadius: 12, padding: 12, color: t.text, fontSize: 16, marginBottom: 16, borderWidth: 1, borderColor: t.border },
    busInfoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    busInfoLabel: { color: t.textSecondary, fontSize: 13 },
    busInfoValue: { color: t.text, fontSize: 13, fontWeight: '600' },
    payButton: { backgroundColor: t.accent, borderRadius: 16, padding: 16, alignItems: 'center', marginTop: 16 },
    payButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
    loadingOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
    loadingText: { color: '#fff', marginTop: 12, fontSize: 16 },
  }), theme);

  // Simulate bus details based on route
  const busNames = ['Volvo A/C Sleeper', 'Scania Multi-Axle', 'Mercedes Benz Luxury', 'Tata Electric', 'Ashok Leyland Smart'];
  const busTypes = ['AC Sleeper', 'AC Seater', 'Non-AC Sleeper', 'Luxury Volvo'];
  const randomBus = busNames[Math.floor(Math.random() * busNames.length)];
  const randomBusType = busTypes[Math.floor(Math.random() * busTypes.length)];
  const travelDate = new Date();
  travelDate.setDate(travelDate.getDate() + 1);
  const formattedDate = travelDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const departureTime = `${Math.floor(Math.random() * 12 + 6)}:${Math.random() > 0.5 ? '30' : '00'} ${Math.random() > 0.5 ? 'AM' : 'PM'}`;

  const handlePayment = () => {
    if (!name || !email || !phone) {
      Alert.alert('Missing Info', 'Please fill all fields');
      return;
    }
    setPaying(true);
    setTimeout(() => {
      const newTicket: Ticket = {
        id: Date.now().toString(),
        from: route.path[0],
        to: route.path[route.path.length - 1],
        date: formattedDate,
        time: departureTime,
        passengerName: name,
        passengerEmail: email,
        passengerPhone: phone,
        seats: parseInt(passengers),
        busName: randomBus,
        busType: randomBusType,
        totalCost: route.cost * parseInt(passengers),
        status: 'confirmed',
        bookingDate: new Date().toLocaleDateString('en-IN'),
        routeDistance: route.distance,
        routeTime: route.time,
        stops: route.path.length - 1,
      };
      addTicket(newTicket);
      setPaying(false);
      onNavigate('ticketDetail', { ticket: newTicket });
    }, 5000);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Book Your Trip</Text>
        <Text style={styles.subtitle}>Provide traveller details</Text>
      </View>
      <View style={{ paddingHorizontal: 16 }}>
        <GlassCard theme={theme} style={styles.formCard}>
          <Text style={[styles.label, { marginBottom: 8 }]}>🚍 Bus Information</Text>
          <View style={styles.busInfoRow}><Text style={styles.busInfoLabel}>Bus:</Text><Text style={styles.busInfoValue}>{randomBus}</Text></View>
          <View style={styles.busInfoRow}><Text style={styles.busInfoLabel}>Type:</Text><Text style={styles.busInfoValue}>{randomBusType}</Text></View>
          <View style={styles.busInfoRow}><Text style={styles.busInfoLabel}>Departure:</Text><Text style={styles.busInfoValue}>{formattedDate} at {departureTime}</Text></View>
          <View style={styles.busInfoRow}><Text style={styles.busInfoLabel}>Route:</Text><Text style={styles.busInfoValue}>{route.path[0]} → {route.path[route.path.length - 1]}</Text></View>
          <View style={styles.busInfoRow}><Text style={styles.busInfoLabel}>Distance:</Text><Text style={styles.busInfoValue}>{formatDistance(route.distance)}</Text></View>
          <View style={styles.busInfoRow}><Text style={styles.busInfoLabel}>Travel Time:</Text><Text style={styles.busInfoValue}>{formatTime(route.time)}</Text></View>
          <Divider theme={theme} />
          <Text style={[styles.label, { marginTop: 8 }]}>👤 Traveller Details</Text>
          <TextInput style={styles.input} placeholder="Full Name" placeholderTextColor={theme.textMuted} value={name} onChangeText={setName} />
          <TextInput style={styles.input} placeholder="Email Address" placeholderTextColor={theme.textMuted} value={email} onChangeText={setEmail} keyboardType="email-address" />
          <TextInput style={styles.input} placeholder="Phone Number" placeholderTextColor={theme.textMuted} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          <TextInput style={styles.input} placeholder="Number of Passengers" placeholderTextColor={theme.textMuted} value={passengers} onChangeText={setPassengers} keyboardType="numeric" />
          <Text style={[styles.label, { marginTop: 8 }]}>💰 Total Amount: ₹{(route.cost * parseInt(passengers || '1')).toLocaleString()}</Text>
          <TouchableOpacity style={styles.payButton} onPress={handlePayment}>
            <Text style={styles.payButtonText}>💳 Pay Now (5 sec wait)</Text>
          </TouchableOpacity>
        </GlassCard>
        <View style={{ height: 100 }} />
      </View>
      {paying && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={theme.accent} />
          <Text style={styles.loadingText}>Processing Payment...</Text>
          <Text style={[styles.loadingText, { fontSize: 12 }]}>Please wait 5 seconds</Text>
        </View>
      )}
    </ScrollView>
  );
};

// ================================ TICKET DETAIL SCREEN ==========================

const TicketDetailScreen: React.FC<{ theme: Theme; ticket: Ticket; onNavigate: (s: Screen) => void }> = ({ theme, ticket, onNavigate }) => {
  const styles = useStyles((t) => ({
    container: { flex: 1, backgroundColor: t.bg },
    header: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
    title: { color: t.text, fontSize: 28, fontWeight: '800' },
    subtitle: { color: t.textSecondary, fontSize: 14, marginTop: 2 },
    ticketCard: { marginBottom: 16, overflow: 'hidden' },
    ticketHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    ticketId: { color: t.accent, fontSize: 12, fontWeight: '700' },
    statusBadge: { backgroundColor: t.greenDim, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
    statusText: { color: t.green, fontSize: 12, fontWeight: '700' },
    routeRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
    cityLabel: { textAlign: 'center', fontSize: 24, fontWeight: '800', color: t.text },
    arrow: { fontSize: 24, marginHorizontal: 20, color: t.accent },
    infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
    infoLabel: { color: t.textSecondary, fontSize: 14 },
    infoValue: { color: t.text, fontSize: 14, fontWeight: '600' },
    divider: { height: 1, backgroundColor: t.border, marginVertical: 16 },
    doneButton: { backgroundColor: t.accent, borderRadius: 16, padding: 16, alignItems: 'center', marginTop: 16 },
    doneText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  }), theme);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Booking Confirmed! 🎉</Text>
        <Text style={styles.subtitle}>Your ticket is ready</Text>
      </View>
      <View style={{ paddingHorizontal: 16 }}>
        <GlassCard theme={theme} style={styles.ticketCard}>
          <View style={styles.ticketHeader}>
            <Text style={styles.ticketId}>Ticket #{ticket.id.slice(-6)}</Text>
            <View style={styles.statusBadge}><Text style={styles.statusText}>{ticket.status.toUpperCase()}</Text></View>
          </View>
          <View style={styles.routeRow}>
            <Text style={styles.cityLabel}>{ticket.from}</Text>
            <Text style={styles.arrow}>→</Text>
            <Text style={styles.cityLabel}>{ticket.to}</Text>
          </View>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>Date & Time</Text><Text style={styles.infoValue}>{ticket.date} at {ticket.time}</Text></View>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>Passenger</Text><Text style={styles.infoValue}>{ticket.passengerName}</Text></View>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>Seats</Text><Text style={styles.infoValue}>{ticket.seats}</Text></View>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>Bus</Text><Text style={styles.infoValue}>{ticket.busName} ({ticket.busType})</Text></View>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>Route</Text><Text style={styles.infoValue}>{ticket.from} → {ticket.to} ({formatDistance(ticket.routeDistance)}, {formatTime(ticket.routeTime)})</Text></View>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>Total Paid</Text><Text style={[styles.infoValue, { color: theme.green }]}>₹{ticket.totalCost.toLocaleString()}</Text></View>
          <View style={styles.divider} />
          <Text style={[styles.infoLabel, { textAlign: 'center' }]}>Booking Date: {ticket.bookingDate}</Text>
        </GlassCard>
        <TouchableOpacity style={styles.doneButton} onPress={() => onNavigate('tickets')}>
          <Text style={styles.doneText}>View My Tickets</Text>
        </TouchableOpacity>
        <View style={{ height: 100 }} />
      </View>
    </ScrollView>
  );
};

// ================================ MY TICKETS SCREEN ============================

const MyTicketsScreen: React.FC<{ theme: Theme; tickets: Ticket[]; onNavigate: (s: Screen, params?: any) => void }> = ({ theme, tickets, onNavigate }) => {
  const styles = useStyles((t) => ({
    container: { flex: 1, backgroundColor: t.bg },
    header: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
    title: { color: t.text, fontSize: 28, fontWeight: '800' },
    subtitle: { color: t.textSecondary, fontSize: 14, marginTop: 2 },
    emptyState: { alignItems: 'center', paddingVertical: 48, marginTop: 40 },
    emptyIcon: { fontSize: 64, marginBottom: 16 },
    emptyText: { color: t.textSecondary, fontSize: 16, textAlign: 'center' },
    ticketCard: { marginBottom: 12 },
    ticketRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    ticketCities: { fontSize: 16, fontWeight: '700', color: t.text },
    ticketDate: { fontSize: 12, color: t.textMuted, marginTop: 4 },
    ticketPrice: { fontSize: 16, fontWeight: '800', color: t.accent },
    viewButton: { backgroundColor: t.accentDim, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6, marginTop: 8 },
    viewText: { color: t.accent, fontSize: 12, fontWeight: '600' },
  }), theme);

  if (tickets.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>My Tickets</Text>
          <Text style={styles.subtitle}>Your booked journeys</Text>
        </View>
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🎫</Text>
          <Text style={styles.emptyText}>No tickets yet.\nBook a trip from the Route screen!</Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Tickets</Text>
        <Text style={styles.subtitle}>Your booked journeys</Text>
      </View>
      <View style={{ paddingHorizontal: 16 }}>
        {tickets.map(ticket => (
          <GlassCard key={ticket.id} theme={theme} style={styles.ticketCard}>
            <View>
              <View style={styles.ticketRow}>
                <Text style={styles.ticketCities}>{ticket.from} → {ticket.to}</Text>
                <Text style={styles.ticketPrice}>₹{ticket.totalCost.toLocaleString()}</Text>
              </View>
              <Text style={styles.ticketDate}>{ticket.date} at {ticket.time} · {ticket.passengerName}</Text>
              <TouchableOpacity style={styles.viewButton} onPress={() => onNavigate('ticketDetail', { ticket })}>
                <Text style={styles.viewText}>View Ticket →</Text>
              </TouchableOpacity>
            </View>
          </GlassCard>
        ))}
        <View style={{ height: 100 }} />
      </View>
    </ScrollView>
  );
};

// ================================ ANALYTICS SCREEN ==============================

const AnalyticsScreen: React.FC<{ theme: Theme }> = ({ theme }) => {
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month');
  const chartData = {
    week: { routes: [12,19,8,22,17,28,15], cost: [3400,5200,2800,6100,4700,7800,4200], labels: ['M','T','W','T','F','S','S'] },
    month: { routes: [88,115,97,132], cost: [28000,36000,31000,42000], labels: ['Wk1','Wk2','Wk3','Wk4'] },
    year: { routes: [320,410,380,520,490,610,550,680,620,710,690,780], cost: [95000,122000,113000,155000,148000,183000,165000,205000,187000,213000,207000,234000], labels: ['J','F','M','A','M','J','J','A','S','O','N','D'] },
  };
  const current = chartData[period];
  const maxRoutes = Math.max(...current.routes);
  const maxCost = Math.max(...current.cost);
  const routeAnims = useRef(current.routes.map(() => new Animated.Value(0))).current;
  const costAnims = useRef(current.routes.map(() => new Animated.Value(0))).current;
  useEffect(() => {
    routeAnims.forEach(a => a.setValue(0)); costAnims.forEach(a => a.setValue(0));
    const animations = [...routeAnims.map(a => Animated.timing(a, { toValue: 1, duration: 700, easing: Easing.out(Easing.back(1.1)), useNativeDriver: true })),
                        ...costAnims.map(a => Animated.timing(a, { toValue: 1, duration: 700, easing: Easing.out(Easing.back(1.1)), useNativeDriver: true }))];
    Animated.stagger(60, animations).start();
    return () => animations.forEach(a => a.stop());
  }, [period, routeAnims, costAnims]);
  const topCities = [{ city: 'Mumbai', routes: 284, pct: 0.85 }, { city: 'Delhi', routes: 231, pct: 0.69 }, { city: 'Bengaluru', routes: 196, pct: 0.59 }, { city: 'Hyderabad', routes: 167, pct: 0.50 }, { city: 'Chennai', routes: 142, pct: 0.43 }];
  const styles = useStyles((t) => ({
    container: { flex: 1, backgroundColor: t.bg },
    header: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
    title: { color: t.text, fontSize: 28, fontWeight: '800' },
    subtitle: { color: t.textSecondary, fontSize: 14, marginTop: 2 },
    periodSelector: { flexDirection: 'row', backgroundColor: t.bgCard, borderRadius: 12, padding: 4, marginBottom: 20, borderWidth: 1, borderColor: t.border },
    periodButton: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 10 },
    periodText: { fontWeight: '700', fontSize: 13, textTransform: 'capitalize' },
    kpiRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
    kpiCard: { flex: 1, alignItems: 'center', paddingVertical: 14 },
    kpiIcon: { fontSize: 20 },
    kpiValue: { fontSize: 18, fontWeight: '800', marginTop: 6 },
    kpiLabel: { fontSize: 10, textAlign: 'center', marginTop: 2 },
    chartCard: { marginBottom: 16 },
    chartTitle: { fontWeight: '700', fontSize: 15, marginBottom: 4 },
    chartTotal: { fontSize: 12, marginBottom: 16 },
    chartRow: { flexDirection: 'row', alignItems: 'flex-end', height: 110, gap: 6 },
    barWrapper: { flex: 1, alignItems: 'center' },
    barValue: { fontSize: 8, marginBottom: 2 },
    bar: { width: '80%', borderRadius: 6 },
    barLabel: { fontSize: 9, marginTop: 5 },
    cityRow: { marginBottom: 14 },
    cityHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
    cityRank: { fontSize: 12, fontWeight: '700', width: 14 },
    cityName: { fontSize: 13, fontWeight: '600' },
    cityRoutes: { fontSize: 12 },
    cityBarBg: { height: 5, backgroundColor: t.bgElevated, borderRadius: 3, overflow: 'hidden' },
    cityBarFill: { height: 5, backgroundColor: t.accent, borderRadius: 3 },
    breakdownItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    breakdownColor: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
    breakdownLabel: { fontSize: 13, flex: 1 },
    breakdownPercent: { fontSize: 13, fontWeight: '700', marginRight: 10 },
    breakdownMiniBar: { width: 80, height: 6, backgroundColor: t.bgElevated, borderRadius: 3, overflow: 'hidden' },
    breakdownFill: { height: 6, borderRadius: 3 },
  }), theme);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}><Text style={styles.title}>Analytics</Text><Text style={styles.subtitle}>Deep route & cost insights</Text></View>
      <View style={{ paddingHorizontal: 16 }}>
        <View style={styles.periodSelector}>{(['week','month','year'] as const).map(p => (
          <TouchableOpacity key={p} onPress={() => setPeriod(p)} style={[styles.periodButton, { backgroundColor: period === p ? theme.accent : 'transparent' }]}>
            <Text style={[styles.periodText, { color: period === p ? '#fff' : theme.textSecondary }]}>{p}</Text>
          </TouchableOpacity>
        ))}</View>
        <View style={styles.kpiRow}>
          <GlassCard theme={theme} style={styles.kpiCard}><Text style={styles.kpiIcon}>🗺️</Text><Text style={[styles.kpiValue, { color: theme.text }]}>{current.routes.reduce((a,b)=>a+b,0)}</Text><Text style={[styles.kpiLabel, { color: theme.textMuted }]}>Total Routes</Text></GlassCard>
          <GlassCard theme={theme} style={styles.kpiCard}><Text style={styles.kpiIcon}>💰</Text><Text style={[styles.kpiValue, { color: theme.text }]}>₹{(current.cost.reduce((a,b)=>a+b,0)/1000).toFixed(0)}K</Text><Text style={[styles.kpiLabel, { color: theme.textMuted }]}>Total Spent</Text></GlassCard>
          <GlassCard theme={theme} style={styles.kpiCard}><Text style={styles.kpiIcon}>📊</Text><Text style={[styles.kpiValue, { color: theme.text }]}>₹{Math.round(current.cost.reduce((a,b)=>a+b,0) / current.routes.reduce((a,b)=>a+b,0))}</Text><Text style={[styles.kpiLabel, { color: theme.textMuted }]}>Avg per Route</Text></GlassCard>
        </View>
        <GlassCard theme={theme} style={styles.chartCard}>
          <Text style={[styles.chartTitle, { color: theme.text }]}>Routes Planned</Text><Text style={[styles.chartTotal, { color: theme.textMuted }]}>Total: {current.routes.reduce((a,b)=>a+b,0)} routes</Text>
          <View style={styles.chartRow}>{current.routes.map((v,i)=>{ const h=(v/maxRoutes)*90; const isMax=v===maxRoutes; return (
            <View key={i} style={styles.barWrapper}><Text style={[styles.barValue, { color: isMax ? theme.accent : 'transparent' }]}>{v}</Text><Animated.View style={[styles.bar, { height: h, backgroundColor: isMax ? theme.accent : theme.accentDim, borderWidth: isMax ? 1 : 0, borderColor: theme.accent, transform: [{ scaleY: routeAnims[i] }] }]} /><Text style={[styles.barLabel, { color: theme.textMuted }]}>{current.labels[i]}</Text></View>
          );})}</View>
        </GlassCard>
        <GlassCard theme={theme} style={styles.chartCard}>
          <Text style={[styles.chartTitle, { color: theme.text }]}>Travel Cost (₹)</Text><Text style={[styles.chartTotal, { color: theme.textMuted }]}>Total: ₹{(current.cost.reduce((a,b)=>a+b,0)/1000).toFixed(0)}K</Text>
          <View style={styles.chartRow}>{current.cost.map((v,i)=>{ const h=(v/maxCost)*90; const isMax=v===maxCost; return (
            <View key={i} style={styles.barWrapper}><Text style={[styles.barValue, { color: isMax ? theme.green : 'transparent' }]}>{(v/1000).toFixed(0)}K</Text><Animated.View style={[styles.bar, { height: h, backgroundColor: isMax ? theme.green : theme.greenDim, transform: [{ scaleY: costAnims[i] }] }]} /><Text style={[styles.barLabel, { color: theme.textMuted }]}>{current.labels[i]}</Text></View>
          );})}</View>
        </GlassCard>
        <GlassCard theme={theme} style={{ marginBottom: 16 }}>
          <Text style={[styles.chartTitle, { color: theme.text, marginBottom: 16 }]}>Top Origin Cities</Text>
          {topCities.map((c,i)=>(
            <View key={i} style={styles.cityRow}>
              <View style={styles.cityHeader}><View style={{ flexDirection:'row', alignItems:'center', gap:6 }}><Text style={[styles.cityRank, { color: theme.textMuted }]}>{i+1}</Text><Text style={[styles.cityName, { color: theme.text }]}>{c.city}</Text></View><Text style={[styles.cityRoutes, { color: theme.textSecondary }]}>{c.routes} routes</Text></View>
              <View style={styles.cityBarBg}><View style={[styles.cityBarFill, { width: `${c.pct*100}%` }]} /></View>
            </View>
          ))}
        </GlassCard>
        <GlassCard theme={theme} style={{ marginBottom: 16 }}>
          <Text style={[styles.chartTitle, { color: theme.text, marginBottom: 14 }]}>Cost Breakdown</Text>
          {[{ label:'Fuel', pct:0.45, color:theme.accent },{ label:'Toll', pct:0.22, color:theme.cyan },{ label:'Parking', pct:0.18, color:theme.orange },{ label:'Other', pct:0.15, color:theme.purple }].map((item,i)=>(
            <View key={i} style={styles.breakdownItem}><View style={[styles.breakdownColor, { backgroundColor: item.color }]} /><Text style={[styles.breakdownLabel, { color: theme.textSecondary }]}>{item.label}</Text><Text style={[styles.breakdownPercent, { color: theme.text }]}>{Math.round(item.pct*100)}%</Text><View style={styles.breakdownMiniBar}><View style={[styles.breakdownFill, { width: `${item.pct*100}%`, backgroundColor: item.color }]} /></View></View>
          ))}
        </GlassCard>
        <View style={{ height: 100 }} />
      </View>
    </ScrollView>
  );
};

// ================================ SAVED ROUTES SCREEN ===========================

const SavedRoutesScreen: React.FC<{ theme: Theme; onNavigate: (s: Screen, params?: any) => void }> = ({ theme, onNavigate }) => {
  const [tab, setTab] = useState<'favorites' | 'recent' | 'suggested'>('favorites');
  const [routes, setRoutes] = useState(SAVED_ROUTES);
  const toggleFav = useCallback((id: string) => setRoutes(r => r.map(rt => rt.id === id ? { ...rt, favorite: !rt.favorite } : rt)), []);
  const displayed = tab === 'favorites' ? routes.filter(r => r.favorite) : tab === 'recent' ? routes : routes.slice().reverse();
  const suggestions = [{ from:'Mumbai', to:'Delhi', reason:'Popular route · 1,400 km', icon:'🔥' },{ from:'Pune', to:'Hyderabad', reason:'Trending this week', icon:'📈' },{ from:'Bengaluru', to:'Goa', reason:'Weekend getaway', icon:'🌴' }];
  const styles = useStyles((t) => ({
    container: { flex: 1, backgroundColor: t.bg },
    header: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
    title: { color: t.text, fontSize: 28, fontWeight: '800' },
    subtitle: { color: t.textSecondary, fontSize: 14, marginTop: 2 },
    tabRow: { flexDirection: 'row', backgroundColor: t.bgCard, borderRadius: 12, padding: 4, marginBottom: 20, borderWidth: 1, borderColor: t.border },
    tabButton: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 10 },
    tabText: { fontWeight: '700', fontSize: 12, textTransform: 'capitalize' },
    suggestionHeader: { color: t.textSecondary, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 12 },
    suggestionCard: { marginBottom: 10, flexDirection: 'row', alignItems: 'center' },
    suggestionIconBox: { width: 44, height: 44, borderRadius: 14, backgroundColor: t.accentDim, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    suggestionInfo: { flex: 1 },
    suggestionTitle: { color: t.text, fontSize: 15, fontWeight: '700' },
    suggestionReason: { color: t.textSecondary, fontSize: 12, marginTop: 3 },
    exploreButton: { backgroundColor: t.accentDim, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 },
    exploreText: { color: t.accent, fontWeight: '700', fontSize: 12 },
    routeCard: { marginBottom: 12 },
    routeRow: { flexDirection: 'row', alignItems: 'flex-start' },
    routeHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
    routeTitle: { fontSize: 16, fontWeight: '700', flex: 1 },
    favoriteIcon: { fontSize: 18 },
    routeDate: { color: t.textSecondary, fontSize: 12, marginBottom: 12 },
    statsRow: { flexDirection: 'row', gap: 8 },
    statPill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: t.bgElevated, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
    statIconSmall: { fontSize: 11 },
    statValueSmall: { fontSize: 11, fontWeight: '600' },
    emptyState: { alignItems: 'center', paddingVertical: 48 },
    emptyIconBig: { fontSize: 48 },
    emptyTitle: { fontSize: 18, fontWeight: '700', marginTop: 16 },
    emptySub: { fontSize: 14, marginTop: 6 },
  }), theme);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}><Text style={styles.title}>Saved Routes</Text><Text style={styles.subtitle}>Your route library</Text></View>
      <View style={{ paddingHorizontal: 16 }}>
        <View style={styles.tabRow}>{(['favorites','recent','suggested'] as const).map(t => (
          <TouchableOpacity key={t} onPress={() => setTab(t)} style={[styles.tabButton, { backgroundColor: tab === t ? theme.accent : 'transparent' }]}><Text style={[styles.tabText, { color: tab === t ? '#fff' : theme.textSecondary }]}>{t}</Text></TouchableOpacity>
        ))}</View>
        {tab === 'suggested' ? (
          <><Text style={styles.suggestionHeader}>AI RECOMMENDATIONS</Text>{suggestions.map((s,i)=>(
            <GlassCard key={i} theme={theme} style={styles.suggestionCard}><View style={styles.suggestionIconBox}><Text style={{ fontSize: 22 }}>{s.icon}</Text></View><View style={styles.suggestionInfo}><Text style={styles.suggestionTitle}>{s.from} → {s.to}</Text><Text style={styles.suggestionReason}>{s.reason}</Text></View><TouchableOpacity style={styles.exploreButton}><Text style={styles.exploreText}>Explore</Text></TouchableOpacity></GlassCard>
          ))}</>
        ) : (
          displayed.map(r => (
            <GlassCard key={r.id} theme={theme} style={styles.routeCard}>
              <View style={styles.routeRow}><View style={{ flex:1 }}><View style={styles.routeHeader}><Text style={[styles.routeTitle, { color: theme.text }]}>{r.from} → {r.to}</Text><TouchableOpacity onPress={()=>toggleFav(r.id)}><Text style={styles.favoriteIcon}>{r.favorite ? '❤️' : '🤍'}</Text></TouchableOpacity></View><Text style={styles.routeDate}>{r.date}</Text><View style={styles.statsRow}><View style={styles.statPill}><Text style={styles.statIconSmall}>📏</Text><Text style={[styles.statValueSmall, { color: theme.textSecondary }]}>{formatDistance(r.distance)}</Text></View><View style={styles.statPill}><Text style={styles.statIconSmall}>⏱️</Text><Text style={[styles.statValueSmall, { color: theme.textSecondary }]}>{formatTime(r.time)}</Text></View><View style={styles.statPill}><Text style={styles.statIconSmall}>💰</Text><Text style={[styles.statValueSmall, { color: theme.textSecondary }]}>₹{r.cost.toLocaleString()}</Text></View></View></View></View>
            </GlassCard>
          ))
        )}
        {displayed.length === 0 && tab !== 'suggested' && (
          <View style={styles.emptyState}><Text style={styles.emptyIconBig}>{tab==='favorites'?'❤️':'🕐'}</Text><Text style={[styles.emptyTitle, { color: theme.text }]}>{tab==='favorites'?'No favorites yet':'No recent routes'}</Text><Text style={[styles.emptySub, { color: theme.textSecondary }]}>{tab==='favorites'?'Heart a route to save it here':'Plan a route to see it here'}</Text></View>
        )}
        <View style={{ height: 100 }} />
      </View>
    </ScrollView>
  );
};

// ================================ PROFILE SCREEN ================================

const ProfileScreen: React.FC<{ theme: Theme; onToggleTheme: () => void }> = ({ theme, onToggleTheme }) => {
  const [notifications, setNotifications] = useState(true);
  const [autoOptimize, setAutoOptimize] = useState(true);
  const [offlineMode, setOfflineMode] = useState(false);
  const badges = [{ icon:'🏆', label:'Route Master' },{ icon:'⚡', label:'Speed Demon' },{ icon:'💎', label:'Premium' },{ icon:'🌟', label:'1K Routes' },{ icon:'🔥', label:'30-Day Streak' },{ icon:'🧠', label:'AI Expert' }];
  const stats = [{ label:'Total Routes', value:'1,284' },{ label:'Cities Visited', value:'47' },{ label:'Hours Saved', value:'347' },{ label:'Streak', value:'30d' }];
  const styles = useStyles((t) => ({
    container: { flex: 1, backgroundColor: t.bg },
    hero: { backgroundColor: t.bgElevated, paddingTop: 60, paddingBottom: 30, paddingHorizontal: 20, alignItems: 'center', borderBottomLeftRadius: 28, borderBottomRightRadius: 28, borderWidth: 1, borderColor: t.border },
    avatar: { width: 90, height: 90, borderRadius: 45, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center', shadowColor: t.accent, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 20, elevation: 15, marginBottom: 14 },
    name: { color: t.text, fontSize: 24, fontWeight: '800' },
    email: { color: t.textSecondary, fontSize: 13, marginTop: 4 },
    levelBadge: { backgroundColor: t.accentDim, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4, flexDirection: 'row', alignItems: 'center', gap: 5 },
    levelText: { color: t.accent, fontWeight: '700', fontSize: 12 },
    statsRow: { flexDirection: 'row', marginTop: 20, gap: 2, width: '100%' },
    statItem: { flex: 1, alignItems: 'center' },
    statValue: { color: t.text, fontSize: 18, fontWeight: '800' },
    statLabel: { color: t.textMuted, fontSize: 10, marginTop: 2, textAlign: 'center' },
    sectionHeader: { color: t.textSecondary, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 12 },
    badgeContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    badgeItem: { alignItems: 'center', backgroundColor: t.bgElevated, borderRadius: 12, padding: 12, minWidth: (SCREEN_WIDTH - 80) / 3, borderWidth: 1, borderColor: `${t.accent}33` },
    badgeIcon: { fontSize: 24 },
    badgeLabel: { color: t.textSecondary, fontSize: 10, marginTop: 5, textAlign: 'center', fontWeight: '600' },
    settingsCard: { marginBottom: 20 },
    settingRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
    settingIconBox: { width: 38, height: 38, borderRadius: 12, backgroundColor: t.bgElevated, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    settingIcon: { fontSize: 18 },
    settingInfo: { flex: 1 },
    settingLabel: { color: t.text, fontSize: 14, fontWeight: '600' },
    settingSub: { color: t.textMuted, fontSize: 11, marginTop: 1 },
    signOutButton: { backgroundColor: t.redDim, borderRadius: 16, padding: 15, alignItems: 'center', marginBottom: 100, borderWidth: 1, borderColor: t.red + '44' },
    signOutText: { color: t.red, fontSize: 15, fontWeight: '700' },
  }), theme);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.hero}><View style={styles.avatar}><Text style={{ fontSize:40 }}>👤</Text></View><Text style={styles.name}>Arjun Sharma</Text><Text style={styles.email}>arjun.sharma@routemaster.ai</Text><View style={{ flexDirection:'row', alignItems:'center', marginTop:8, gap:6 }}><View style={styles.levelBadge}><Text style={{ fontSize:12 }}>⭐</Text><Text style={styles.levelText}>Level 7 · Route Master</Text></View></View><View style={styles.statsRow}>{stats.map((s,i)=><View key={i} style={styles.statItem}><Text style={styles.statValue}>{s.value}</Text><Text style={styles.statLabel}>{s.label}</Text></View>)}</View></View>
      <View style={{ paddingHorizontal:16, paddingTop:20 }}>
        <Text style={styles.sectionHeader}>ACHIEVEMENTS</Text>
        <GlassCard theme={theme} style={{ marginBottom:20 }}><View style={styles.badgeContainer}>{badges.map((b,i)=><View key={i} style={styles.badgeItem}><Text style={styles.badgeIcon}>{b.icon}</Text><Text style={styles.badgeLabel}>{b.label}</Text></View>)}</View></GlassCard>
        <Text style={styles.sectionHeader}>PREFERENCES</Text>
        <GlassCard theme={theme} style={styles.settingsCard}>
          {[{ label:'Dark Mode', sub:`Switch to ${theme.isDark?'light':'dark'} theme`, icon:theme.isDark?'🌙':'☀️', value:theme.isDark, onToggle:onToggleTheme },
            { label:'Push Notifications', sub:'Route alerts and updates', icon:'🔔', value:notifications, onToggle:()=>setNotifications(v=>!v) },
            { label:'Auto-Optimize', sub:'Suggest better routes automatically', icon:'🤖', value:autoOptimize, onToggle:()=>setAutoOptimize(v=>!v) },
            { label:'Offline Mode', sub:'Download routes for offline use', icon:'📥', value:offlineMode, onToggle:()=>setOfflineMode(v=>!v) },
          ].map((s,i,arr)=>(
            <View key={i}><View style={styles.settingRow}><View style={styles.settingIconBox}><Text style={styles.settingIcon}>{s.icon}</Text></View><View style={styles.settingInfo}><Text style={styles.settingLabel}>{s.label}</Text><Text style={styles.settingSub}>{s.sub}</Text></View><Switch value={s.value} onValueChange={s.onToggle} trackColor={{ false: theme.bgElevated, true: theme.accent }} thumbColor="#fff" /></View>{i<arr.length-1 && <Divider theme={theme} />}</View>
          ))}
        </GlassCard>
        <Text style={styles.sectionHeader}>ACCOUNT</Text>
        <GlassCard theme={theme} style={{ marginBottom:30 }}>
          {[{ icon:'👤', label:'Edit Profile', sub:'Update your information' },{ icon:'🔒', label:'Privacy & Security', sub:'Manage your data' },{ icon:'💳', label:'Subscription', sub:'Premium Plan · Active' },{ icon:'🌐', label:'Language', sub:'English (India)' },{ icon:'❓', label:'Help & Support', sub:'Get assistance' }].map((item,i,arr)=>(
            <View key={i}><TouchableOpacity style={styles.settingRow}><View style={styles.settingIconBox}><Text style={styles.settingIcon}>{item.icon}</Text></View><View style={styles.settingInfo}><Text style={styles.settingLabel}>{item.label}</Text><Text style={styles.settingSub}>{item.sub}</Text></View><Text style={{ color: theme.textMuted, fontSize:16 }}>›</Text></TouchableOpacity>{i<arr.length-1 && <Divider theme={theme} />}</View>
          ))}
        </GlassCard>
        <TouchableOpacity style={styles.signOutButton}><Text style={styles.signOutText}>Sign Out</Text></TouchableOpacity>
      </View>
    </ScrollView>
  );
};

// ================================ BOTTOM NAVIGATION =============================

const NAV_ITEMS: { icon: string; label: string; screen: Screen }[] = [
  { icon:'🏠', label:'Home', screen:'dashboard' },
  { icon:'🔍', label:'Route', screen:'route' },
  { icon:'🎫', label:'Tickets', screen:'tickets' },
  { icon:'📊', label:'Stats', screen:'analytics' },
  { icon:'👤', label:'Profile', screen:'profile' },
];

const BottomNav: React.FC<{ active: Screen; onNavigate: (s: Screen) => void; theme: Theme }> = ({ active, onNavigate, theme }) => {
  const anims = useRef(NAV_ITEMS.map(() => new Animated.Value(0))).current;
  const handlePress = useCallback((screen: Screen, index: number) => {
    Animated.sequence([Animated.timing(anims[index], { toValue:1, duration:120, useNativeDriver:true }), Animated.timing(anims[index], { toValue:0, duration:120, useNativeDriver:true })]).start();
    onNavigate(screen);
  }, [anims, onNavigate]);
  const styles = useMemo(() => StyleSheet.create({
    container: { position:'absolute', bottom:0, left:0, right:0, backgroundColor: theme.bgGlass, borderTopWidth:1, borderTopColor: theme.border, paddingBottom: Platform.OS === 'ios' ? 28 : 12, paddingTop:10, flexDirection:'row', paddingHorizontal:8 },
    navItem: { flex:1, alignItems:'center' },
    activeBg: { position:'absolute', top:-8, width:36, height:36, borderRadius:18, backgroundColor: theme.accentDim },
    icon: { fontSize:20 },
    label: { fontSize:10, marginTop:3 },
  }), [theme]);
  return (
    <View style={styles.container}>
      {NAV_ITEMS.map((item, i) => {
        const isActive = active === item.screen;
        const scale = anims[i].interpolate({ inputRange:[0,0.5,1], outputRange:[1,0.88,1] });
        return (
          <TouchableOpacity key={item.screen} onPress={() => handlePress(item.screen, i)} style={styles.navItem}>
            <Animated.View style={{ alignItems:'center', transform:[{ scale }] }}>{isActive && <View style={styles.activeBg} />}<Text style={styles.icon}>{item.icon}</Text><Text style={[styles.label, { color: isActive ? theme.accent : theme.textMuted, fontWeight: isActive ? '700' : '500' }]}>{item.label}</Text></Animated.View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

// ================================ SCREEN TRANSITION =============================

const ScreenTransition: React.FC<{ children: React.ReactNode; active: boolean }> = ({ children, active }) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;
  useEffect(() => {
    if (active) { opacity.setValue(0); translateY.setValue(12); Animated.parallel([Animated.timing(opacity, { toValue:1, duration:280, easing:Easing.out(Easing.cubic), useNativeDriver:true }), Animated.timing(translateY, { toValue:0, duration:280, easing:Easing.out(Easing.cubic), useNativeDriver:true })]).start(); }
  }, [active]);
  return <Animated.View style={{ flex:1, opacity, transform:[{ translateY }] }}>{children}</Animated.View>;
};

// ================================ APP ENTRY ====================================

export default function App() {
  const [splashDone, setSplashDone] = useState(false);
  const [screen, setScreen] = useState<Screen>('dashboard');
  const [screenParams, setScreenParams] = useState<any>(null);
  const [isDark, setIsDark] = useState(true);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const theme = isDark ? DARK_THEME : LIGHT_THEME;

  const navigate = useCallback((s: Screen, params?: any) => {
    setScreenParams(params || null);
    setScreen(s);
  }, []);

  const toggleTheme = useCallback(() => setIsDark(d => !d), []);
  const addTicket = useCallback((ticket: Ticket) => setTickets(prev => [...prev, ticket]), []);

  if (!splashDone) return <><StatusBar barStyle="light-content" backgroundColor="transparent" translucent /><SplashScreen onDone={()=>setSplashDone(true)} theme={DARK_THEME} /></>;

  const renderScreen = () => {
    switch (screen) {
      case 'dashboard': return <DashboardScreen theme={theme} onNavigate={navigate} />;
      case 'route': return <RouteFinderScreen theme={theme} onNavigate={navigate} />;
      case 'tickets': return <MyTicketsScreen theme={theme} tickets={tickets} onNavigate={navigate} />;
      case 'analytics': return <AnalyticsScreen theme={theme} />;
      case 'saved': return <SavedRoutesScreen theme={theme} onNavigate={navigate} />;
      case 'profile': return <ProfileScreen theme={theme} onToggleTheme={toggleTheme} />;
      case 'booking': return <BookingFormScreen theme={theme} route={screenParams?.route} onNavigate={navigate} addTicket={addTicket} />;
      case 'ticketDetail': return <TicketDetailScreen theme={theme} ticket={screenParams?.ticket} onNavigate={navigate} />;
      default: return <DashboardScreen theme={theme} onNavigate={navigate} />;
    }
  };

  return (
    <View style={{ flex:1, backgroundColor: theme.bg }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />
      <ScreenTransition active={true}>{renderScreen()}</ScreenTransition>
      {!['booking', 'ticketDetail'].includes(screen) && <BottomNav active={screen} onNavigate={navigate} theme={theme} />}
    </View>
  );
}
