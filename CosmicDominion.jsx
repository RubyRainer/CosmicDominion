import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Rocket, Zap, Pickaxe, Users, Microscope, Crosshair, Shield, Globe, Cpu, Star, 
  Swords, Trophy, Database, ArrowUpCircle, Activity, Box, Anchor, Atom, Grid, 
  TrendingUp, Target, Radar, ScanLine, Lock, Leaf, Flame, Satellite, Orbit, 
  Hexagon, Server, RefreshCcw, Sparkles, AlertOctagon, Radio, X, ZapOff, Minimize2,
  GitCommit, Binary, Layers, Disc, Circle, Gauge, Terminal, Key, Unlock, Plus,
  UserCheck, Medal, Wrench, ChevronUp, BarChart3, AlertTriangle, Cross,
  Skull, Clock, Package, Menu, Layout, Command, Power, Factory, Wind, Sun, 
  Thermometer, HardDrive, Cpu as Processor, Zap as Lightning, Settings, Crown,
  Coins, TrendingDown, ArrowRightLeft, Briefcase, LineChart, Ghost, Bell, Info, CheckCircle2, Siren,
  Play, Gavel, Smile, Landmark, ShieldCheck
} from 'lucide-react';

/**
 * COSMIC DOMINION: ASCENSION (v9.5.3 - Critical Fix)
 * - Fixed: Duplicate declaration of toggleEdict removed
 */

// --- ICONS & HELPERS ---
const CheckIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-500"><polyline points="20 6 9 17 4 12"></polyline></svg>);

const formatNumber = (num) => {
  if (num === undefined || num === null || isNaN(num)) return '0';
  if (num >= 1000000) return (num / 1000000).toFixed(2) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
  return Math.floor(num).toString();
};

// --- GAME CONSTANTS ---

const TICKS_PER_SEC = 10;
const TICK_RATE = 1000 / TICKS_PER_SEC;

const RESOURCES = {
  energy: { name: 'Energy', icon: Zap, color: 'text-yellow-400', bg: 'bg-yellow-500', border: 'border-yellow-500/50', glow: 'shadow-yellow-500/20' },
  minerals: { name: 'Minerals', icon: Pickaxe, color: 'text-emerald-400', bg: 'bg-emerald-500', border: 'border-emerald-500/50', glow: 'shadow-emerald-500/20' },
  population: { name: 'Pop', icon: Users, color: 'text-blue-400', bg: 'bg-blue-500', border: 'border-blue-500/50', glow: 'shadow-blue-500/20' },
  research: { name: 'Research', icon: Microscope, color: 'text-fuchsia-400', bg: 'bg-fuchsia-500', border: 'border-fuchsia-500/50', glow: 'shadow-fuchsia-500/20' }
};

const TIERS = {
  1: { color: 'border-slate-600', text: 'text-slate-400', label: 'I', bg: 'bg-slate-900', shadow: '' },
  2: { color: 'border-cyan-500', text: 'text-cyan-400', label: 'II', bg: 'bg-cyan-950/40', shadow: 'shadow-[0_0_15px_-5px_rgba(6,182,212,0.5)]' },
  3: { color: 'border-violet-500', text: 'text-violet-400', label: 'III', bg: 'bg-violet-950/40', shadow: 'shadow-[0_0_15px_-5px_rgba(139,92,246,0.5)]' },
  4: { color: 'border-amber-500', text: 'text-amber-400', label: 'IV', bg: 'bg-amber-950/40', shadow: 'shadow-[0_0_15px_-5px_rgba(245,158,11,0.5)]' },
  5: { color: 'border-rose-500', text: 'text-rose-400', label: 'V', bg: 'bg-rose-950/40', shadow: 'shadow-[0_0_15px_-5px_rgba(244,63,94,0.5)]' },
  6: { color: 'border-indigo-400', text: 'text-indigo-300', label: 'VI', bg: 'bg-indigo-950/40', shadow: 'shadow-[0_0_20px_-5px_rgba(99,102,241,0.8)]' },
};

const STAR_CLASSES = {
  'O': { color: 'text-blue-400', bg: 'bg-blue-500', shadow: 'shadow-blue-500/50', name: 'Blue Giant', temp: '30,000K' },
  'B': { color: 'text-cyan-300', bg: 'bg-cyan-400', shadow: 'shadow-cyan-400/50', name: 'Blue-White', temp: '20,000K' },
  'A': { color: 'text-white', bg: 'bg-slate-200', shadow: 'shadow-white/50', name: 'White Main', temp: '10,000K' },
  'F': { color: 'text-yellow-200', bg: 'bg-yellow-200', shadow: 'shadow-yellow-200/50', name: 'Yellow-White', temp: '7,000K' },
  'G': { color: 'text-yellow-400', bg: 'bg-yellow-500', shadow: 'shadow-yellow-500/50', name: 'Yellow Dwarf', temp: '5,500K' },
  'K': { color: 'text-orange-400', bg: 'bg-orange-500', shadow: 'shadow-orange-500/50', name: 'Orange Dwarf', temp: '4,000K' },
  'M': { color: 'text-red-500', bg: 'bg-red-600', shadow: 'shadow-red-600/50', name: 'Red Dwarf', temp: '3,000K' },
  'X': { color: 'text-fuchsia-500', bg: 'bg-fuchsia-600', shadow: 'shadow-fuchsia-600/50', name: 'Neutron Star', temp: '100,000K' }, 
};

const COLONY_TYPES = {
  mining: { id: 'mining', name: 'Extraction Hub', icon: Pickaxe, cost: { minerals: 1000, energy: 500 }, effect: { mineralProd: 1.5 }, desc: '+50% Local Minerals' },
  research: { id: 'research', name: 'Data Spire', icon: Microscope, cost: { minerals: 800, energy: 1000 }, effect: { researchProd: 1.5 }, desc: '+50% Local Research' },
  defense: { id: 'defense', name: 'Fortress World', icon: Shield, cost: { minerals: 2000, energy: 2000 }, effect: { fleetDef: 0.05 }, desc: '+5% Global Fleet Defense' },
  energy: { id: 'energy', name: 'Solar Array', icon: Zap, cost: { minerals: 500, energy: 2000 }, effect: { energyProd: 1.5 }, desc: '+50% Local Energy' },
};

const EDICTS = [
  { id: 'industrial_overdrive', name: 'Industrial Overdrive', desc: '+20% Minerals, -10% Energy, -5 Stability', effect: { mineralProd: 1.2, energyProd: 0.9, stability: -5 }, icon: Factory, color: 'emerald' },
  { id: 'academic_grants', name: 'Academic Grants', desc: '+20% Research, -10% Minerals', effect: { researchProd: 1.2, mineralProd: 0.9 }, icon: Microscope, color: 'fuchsia' },
  { id: 'martial_law', name: 'Martial Law', desc: '+10 Stability, +10% Defense, -20% Pop Growth', effect: { stability: 10, fleetDef: 1.1, popGrowth: 0.8 }, icon: Gavel, color: 'red' },
  { id: 'propaganda_campaign', name: 'Propaganda', desc: '+10% Pop Growth, -5% Energy', effect: { popGrowth: 1.1, energyProd: 0.95 }, icon: Radio, color: 'blue' },
];

const ADMIRAL_TRAITS = [
  { id: 'tactician', name: 'Tactician', desc: 'Fleet Atk +15%', effect: { fleetAtk: 1.15 } },
  { id: 'logistician', name: 'Logistician', desc: 'Command Point Cap +20%', effect: { cpCap: 1.2 } },
  { id: 'defender', name: 'Guardian', desc: 'Fleet Def +20%', effect: { fleetDef: 1.2 } },
  { id: 'recruiter', name: 'Recruiter', desc: 'Ship Costs -10%', effect: { shipCost: 0.9 } },
  { id: 'legend', name: 'Living Legend', desc: 'Atk/Def +25%', effect: { fleetAtk: 1.25, fleetDef: 1.25 } }
];

const BLACK_MARKET_ITEMS = [
    { id: 'mercenaries', name: 'Mercenary Contract', desc: '+5 Cruisers', cost: 5000, type: 'fleet', reward: { cruiser: 5 }, icon: Swords },
    { id: 'stolen_data', name: 'Stolen Data Cache', desc: '+2,500 RP', cost: 3000, type: 'resource', reward: { research: 2500 }, icon: Binary },
    { id: 'sabotage', name: 'Sabotage Operation', desc: 'Weaken Enemy (-20% HP)', cost: 4000, type: 'debuff', icon: Skull },
    { id: 'stim_package', name: 'Stimulant Drop', desc: '+50% Pop Growth (5m)', cost: 2000, type: 'buff', icon: Activity },
];

const BUILDINGS = {
  // --- INDUSTRIAL ---
  solar_array: { id: 'solar_array', tier: 1, category: 'industrial', name: 'Solar Array', desc: 'Basic photovoltaic cells.', type: 'production', subType: 'energy', cost: { minerals: 15 }, production: { energy: 1.5 }, reqTech: null, icon: Zap },
  mine: { id: 'mine', tier: 1, category: 'industrial', name: 'Auto-Mine', desc: 'Surface mineral drills.', type: 'production', subType: 'minerals', cost: { energy: 25, minerals: 50 }, production: { minerals: 0.8 }, reqTech: null, icon: Pickaxe },
  wind_turbine: { id: 'wind_turbine', tier: 2, category: 'industrial', name: 'Atmo-Turbine', desc: 'Harvests planetary winds.', type: 'production', subType: 'energy', cost: { minerals: 80 }, production: { energy: 3.5 }, reqTech: 'basic_logistics', icon: Wind },
  auto_fabricator: { id: 'auto_fabricator', tier: 2, category: 'industrial', name: 'Auto-Fabricator', desc: 'Automated assembly lines.', type: 'production', subType: 'minerals', cost: { energy: 100, minerals: 120 }, production: { minerals: 2.5 }, reqTech: 'adv_robotics', icon: Processor },
  geothermal: { id: 'geothermal', tier: 3, category: 'industrial', name: 'Geothermal Plant', desc: 'Deep crust heat extraction.', type: 'production', subType: 'energy', cost: { minerals: 350 }, production: { energy: 12 }, reqTech: 'geophysics', icon: Flame },
  magma_bore: { id: 'magma_bore', tier: 3, category: 'industrial', name: 'Magma Bore', desc: 'Extracts minerals from lava.', type: 'production', subType: 'minerals', cost: { energy: 400, minerals: 400 }, production: { minerals: 6 }, reqTech: 'geophysics', icon: Thermometer },
  alloy_foundry: { id: 'alloy_foundry', tier: 4, category: 'industrial', name: 'Alloy Foundry', desc: 'Industrial metal processing.', type: 'production', subType: 'minerals', cost: { energy: 1200, minerals: 1500, population: 10 }, production: { minerals: 18 }, reqTech: 'adv_manufacturing', icon: Factory },
  nanoforge: { id: 'nanoforge', tier: 5, category: 'industrial', name: 'Nanoforge', desc: 'Molecular reconstruction.', type: 'production', subType: 'minerals', cost: { energy: 3000, minerals: 2000, research: 1000 }, production: { minerals: 45 }, reqTech: 'nanite_extraction', icon: Cpu },
  star_lifter: { id: 'star_lifter', tier: 6, category: 'industrial', name: 'Star Lifter', desc: 'Siphons star mass.', type: 'production', subType: 'minerals', cost: { energy: 25000, minerals: 20000, research: 10000 }, production: { minerals: 150 }, reqTech: 'stellar_mechanics', icon: Sun },
  
  // --- CIVILIAN ---
  habitat: { id: 'habitat', tier: 2, category: 'civilian', name: 'Habitat Dome', desc: 'Living quarters.', type: 'production', subType: 'population', cost: { energy: 150, minerals: 200 }, production: { population: 0.2 }, capMod: { population: 8 }, reqTech: 'basic_logistics', icon: Users },
  hydroponics: { id: 'hydroponics', tier: 2, category: 'civilian', name: 'Hydroponics', desc: 'Algae vats for food.', type: 'production', subType: 'population', cost: { energy: 60, minerals: 80 }, production: { population: 0.1 }, capMod: { population: 3 }, reqTech: 'xenobiology', icon: Leaf },
  admin_center: { id: 'admin_center', tier: 2, category: 'civilian', name: 'Admin Spire', desc: 'Bureaucratic hub. +CP, +Stability.', type: 'production', subType: 'population', cost: { energy: 300, minerals: 400 }, capMod: { cp: 2 }, stability: 2, reqTech: 'basic_logistics', icon: Landmark },
  entertainment_complex: { id: 'entertainment_complex', tier: 3, category: 'civilian', name: 'Holo-Cinema', desc: 'Mass entertainment. +5 Stability.', type: 'production', subType: 'population', cost: { energy: 500, minerals: 500 }, stability: 5, reqTech: 'xenobiology', icon: Smile },
  lab: { id: 'lab', tier: 3, category: 'civilian', name: 'Research Lab', desc: 'Science facility.', type: 'production', subType: 'research', cost: { energy: 200, minerals: 200, population: 5 }, production: { research: 0.6 }, reqTech: 'basic_logistics', icon: Microscope },
  cloud_city: { id: 'cloud_city', tier: 6, category: 'civilian', name: 'Cloud City', desc: 'Floating colony. +50 Pop Cap.', type: 'production', subType: 'population', cost: { energy: 8000, minerals: 8000, research: 3000 }, production: { population: 1.5 }, capMod: { population: 50 }, reqTech: 'terraforming', icon: Globe },
  
  // --- MILITARY / SPECIAL ---
  energy_grid: { id: 'energy_grid', tier: 3, category: 'military', name: 'Supercond. Grid', desc: 'Lossless transmission.', type: 'production', subType: 'energy', cost: { minerals: 500, research: 200 }, production: { energy: 20 }, reqTech: 'superconductors', icon: Lightning },
  planetary_shield: { id: 'planetary_shield', tier: 4, category: 'military', name: 'Planetary Shield', desc: 'Protects infrastructure. +Stability.', type: 'production', cost: { energy: 2000, minerals: 1000 }, stability: 3, reqTech: 'shield_harmonics', icon: ShieldCheck },
  orbital_array: { id: 'orbital_array', tier: 5, category: 'military', name: 'Orbital Array', desc: 'Space-based solar.', type: 'production', subType: 'energy', cost: { minerals: 2500, energy: 1500 }, production: { energy: 60 }, reqTech: 'orbital_engineering', icon: Satellite },
  quantum_core: { id: 'quantum_core', tier: 5, category: 'military', name: 'Quantum Core', desc: 'Reality simulation.', type: 'production', subType: 'research', cost: { energy: 4000, minerals: 2500, research: 2000 }, production: { research: 25 }, reqTech: 'quantum_computing', icon: Atom },
  fusion_plant: { id: 'fusion_plant', tier: 6, category: 'military', name: 'Fusion Reactor', desc: 'Star power contained.', type: 'production', subType: 'energy', cost: { minerals: 10000, research: 5000 }, production: { energy: 250 }, reqTech: 'fusion_tech', icon: Star },
  matrioshka: { id: 'matrioshka', tier: 6, category: 'military', name: 'Matrioshka Brain', desc: 'Planetary computer.', type: 'production', subType: 'research', cost: { energy: 30000, minerals: 25000, research: 15000 }, production: { research: 100 }, reqTech: 'ai_oversight', icon: Server },
  antimatter_plant: { id: 'antimatter_plant', tier: 6, category: 'military', name: 'Antimatter Plant', desc: 'Matter-energy conversion.', type: 'production', subType: 'energy', cost: { minerals: 50000, research: 25000 }, production: { energy: 1000 }, reqTech: 'antimatter_containment', icon: Disc },
  dark_matter_siphon: { id: 'dark_matter_siphon', tier: 6, category: 'military', name: 'Void Siphon', desc: 'Harvests vacuum.', type: 'production', subType: 'energy', cost: { energy: 60000, minerals: 40000, research: 30000 }, production: { energy: 800, research: 50 }, reqTech: 'void_manipulation', icon: Orbit },
  dyson_swarm: { id: 'dyson_swarm', tier: 6, category: 'military', name: 'Dyson Swarm', desc: 'Englobes a star.', type: 'production', subType: 'energy', cost: { minerals: 150000, research: 50000 }, production: { energy: 5000 }, reqTech: 'dyson_sphere_theory', icon: Circle },
  gate_foundation: { id: 'gate_foundation', tier: 6, category: 'military', name: 'Ascension Gate', desc: 'WIN CONDITION.', type: 'wonder', cost: { energy: 500000, minerals: 500000, research: 250000 }, reqTech: 'dimensional_physics', icon: Anchor },
  
  // --- STORAGE ---
  battery: { id: 'battery', tier: 2, category: 'civilian', name: 'Battery Bank', desc: 'Energy storage.', type: 'storage', cost: { minerals: 100 }, capMod: { energy: 1500 }, reqTech: 'basic_logistics', icon: Database },
  silo: { id: 'silo', tier: 2, category: 'civilian', name: 'Mineral Silo', desc: 'Mineral storage.', type: 'storage', cost: { energy: 100, minerals: 100 }, capMod: { minerals: 1500 }, reqTech: 'basic_logistics', icon: Box },
  data_server: { id: 'data_server', tier: 2, category: 'civilian', name: 'Data Server', desc: 'Research storage.', type: 'storage', cost: { energy: 200, minerals: 100 }, capMod: { research: 1000 }, reqTech: 'basic_logistics', icon: HardDrive },
};

const TECH_TREE = {
  rocketry: { id: 'rocketry', name: 'Basic Rocketry', desc: 'Unlock Scout Drones.', cost: 50, req: null, col: 0, row: 0, type: 'mil', icon: Rocket },
  basic_logistics: { id: 'basic_logistics', name: 'Logistics', desc: 'Unlock basic buildings.', cost: 100, req: null, col: 1, row: 0, type: 'ind', icon: Box },
  data_analysis: { id: 'data_analysis', name: 'Data Analysis', desc: '+10% Research Speed.', cost: 150, req: null, col: 2, row: 0, type: 'sci', icon: Binary },
  military_doctrine: { id: 'military_doctrine', name: 'Mil. Doctrine', desc: 'Unlock Corvettes.', cost: 300, req: 'rocketry', col: 0, row: 1, type: 'mil', icon: Crosshair },
  adv_robotics: { id: 'adv_robotics', name: 'Adv. Robotics', desc: 'Unlock Auto-Fabricators.', cost: 400, req: 'basic_logistics', col: 1, row: 1, type: 'ind', icon: Processor },
  xenobiology: { id: 'xenobiology', name: 'Xenobiology', desc: 'Unlock Hydroponics.', cost: 350, req: 'basic_logistics', col: 2, row: 1, type: 'sci', icon: Leaf },
  plasma_weapons: { id: 'plasma_weapons', name: 'Plasma Tech', desc: 'Unlock Cruisers.', cost: 1200, req: 'military_doctrine', col: 0, row: 2, type: 'mil', icon: Flame },
  geophysics: { id: 'geophysics', name: 'Geophysics', desc: 'Unlock Magma Bores.', cost: 800, req: 'adv_robotics', col: 1, row: 2, type: 'ind', icon: Activity },
  superconductors: { id: 'superconductors', name: 'Superconductors', desc: 'Unlock Energy Grids.', cost: 900, req: 'data_analysis', col: 2, row: 2, type: 'sci', icon: Lightning },
  shield_harmonics: { id: 'shield_harmonics', name: 'Shields', desc: 'Unlock Destroyers & Def.', cost: 2000, req: 'plasma_weapons', col: 0, row: 3, type: 'mil', icon: Shield },
  adv_manufacturing: { id: 'adv_manufacturing', name: 'Adv. Manuf.', desc: 'Unlock Alloy Foundries.', cost: 2500, req: 'geophysics', col: 1, row: 3, type: 'ind', icon: Factory },
  orbital_engineering: { id: 'orbital_engineering', name: 'Orbital Eng.', desc: 'Unlock Orbital Arrays.', cost: 3000, req: 'superconductors', col: 2, row: 3, type: 'sci', icon: Satellite },
  capital_ships: { id: 'capital_ships', name: 'Capital Ships', desc: 'Unlock Dreadnoughts.', cost: 6000, req: 'shield_harmonics', col: 0, row: 4, type: 'mil', icon: Swords },
  nanite_extraction: { id: 'nanite_extraction', name: 'Nanites', desc: 'Unlock Nanoforges.', cost: 5000, req: 'adv_manufacturing', col: 1, row: 4, type: 'ind', icon: Pickaxe },
  quantum_computing: { id: 'quantum_computing', name: 'Quantum Comp.', desc: 'Unlock Quantum Cores.', cost: 4500, req: 'orbital_engineering', col: 2, row: 4, type: 'sci', icon: Cpu },
  titan_hull: { id: 'titan_hull', name: 'Titan Hull', desc: 'Unlock Titans.', cost: 10000, req: 'capital_ships', col: 0, row: 5, type: 'mil', icon: Hexagon },
  terraforming: { id: 'terraforming', name: 'Terraforming', desc: 'Unlock Cloud Cities.', cost: 12000, req: 'nanite_extraction', col: 1, row: 5, type: 'ind', icon: Globe },
  fusion_tech: { id: 'fusion_tech', name: 'Fusion Power', desc: 'Unlock Fusion Reactors.', cost: 15000, req: 'quantum_computing', col: 2, row: 5, type: 'sci', icon: Atom },
  planet_cracker: { id: 'planet_cracker', name: 'Planet Cracker', desc: 'Fleet Attack +100%.', cost: 25000, req: 'titan_hull', col: 0, row: 6, type: 'mil', icon: Target },
  stellar_mechanics: { id: 'stellar_mechanics', name: 'Stellar Mech.', desc: 'Unlock Star Lifters.', cost: 30000, req: 'terraforming', col: 1, row: 6, type: 'ind', icon: Sun },
  ai_oversight: { id: 'ai_oversight', name: 'AI Oversight', desc: 'Unlock Matrioshka Brains.', cost: 28000, req: 'quantum_computing', col: 2, row: 6, type: 'sci', icon: Server },
  antimatter_containment: { id: 'antimatter_containment', name: 'Antimatter', desc: 'Unlock Antimatter Plants.', cost: 40000, req: 'fusion_tech', col: 1, row: 7, type: 'ind', icon: Disc },
  void_manipulation: { id: 'void_manipulation', name: 'Void Tech', desc: 'Unlock Dark Matter Siphon.', cost: 50000, req: 'ai_oversight', col: 2, row: 7, type: 'sci', icon: Orbit },
  dyson_sphere_theory: { id: 'dyson_sphere_theory', name: 'Dyson Theory', desc: 'Unlock Dyson Swarms.', cost: 75000, req: 'stellar_mechanics', col: 1, row: 8, type: 'ind', icon: Circle },
  dimensional_physics: { id: 'dimensional_physics', name: 'Dimensional Physics', desc: 'Unlock Ascension Gate.', cost: 100000, req: 'void_manipulation', col: 2, row: 8, type: 'sci', icon: Anchor }
};

const SHIPS = {
  scout: { id: 'scout', name: 'Scout Drone', desc: 'Fast recon unit.', stats: { atk: 3, def: 2, hp: 15 }, cost: { energy: 50, minerals: 25 }, cp: 1, reqTech: 'rocketry', icon: Rocket, type: 'Light' },
  corvette: { id: 'corvette', name: 'Corvette', desc: 'Versatile swarm fighter.', stats: { atk: 15, def: 10, hp: 80 }, cost: { energy: 200, minerals: 250, population: 1 }, cp: 2, reqTech: 'military_doctrine', icon: Crosshair, type: 'Light' },
  frigate: { id: 'frigate', name: 'Ion Frigate', desc: 'Support & Point Defense.', stats: { atk: 25, def: 20, hp: 200 }, cost: { energy: 400, minerals: 500, population: 2 }, cp: 4, reqTech: 'military_doctrine', icon: Zap, type: 'Medium' },
  destroyer: { id: 'destroyer', name: 'Destroyer', desc: 'Anti-capital ship hunter.', stats: { atk: 60, def: 30, hp: 350 }, cost: { energy: 800, minerals: 1000, population: 4 }, cp: 6, reqTech: 'shield_harmonics', icon: Target, type: 'Medium' },
  cruiser: { id: 'cruiser', name: 'Star Cruiser', desc: 'Fleet backbone.', stats: { atk: 100, def: 80, hp: 800 }, cost: { energy: 1500, minerals: 2000, population: 8 }, cp: 10, reqTech: 'plasma_weapons', icon: Shield, type: 'Heavy' },
  carrier: { id: 'carrier', name: 'Drone Carrier', desc: 'Launches fighter swarms.', stats: { atk: 200, def: 100, hp: 1200 }, cost: { energy: 3000, minerals: 4000, population: 20 }, cp: 15, reqTech: 'capital_ships', icon: Layers, type: 'Capital' },
  dreadnought: { id: 'dreadnought', name: 'Dreadnought', desc: 'Flying fortress.', stats: { atk: 400, def: 300, hp: 3000 }, cost: { energy: 8000, minerals: 10000, population: 50, research: 2000 }, cp: 30, reqTech: 'capital_ships', icon: Swords, type: 'Capital' },
  titan: { id: 'titan', name: 'Titan', desc: 'The God-Ship.', stats: { atk: 2500, def: 1500, hp: 15000 }, cost: { energy: 50000, minerals: 50000, population: 200, research: 10000 }, cp: 100, reqTech: 'titan_hull', icon: Hexagon, type: 'Super-Capital' }
};

const SHIP_UPGRADES = {
  scout_sensors: { id: 'scout_sensors', shipId: 'scout', name: 'Deep Space Sensors', desc: '+100% HP (Scout)', cost: { research: 500 }, effect: { hp: 2 } },
  corvette_plating: { id: 'corvette_plating', shipId: 'corvette', name: 'Phase Alloy Plating', desc: '+30% Def (Corvette)', cost: { minerals: 2000, research: 1000 }, effect: { def: 1.3 } },
  frigate_overclock: { id: 'frigate_overclock', shipId: 'frigate', name: 'Ion Overclock', desc: '+40% Atk (Frigate)', cost: { energy: 2000, research: 1200 }, effect: { atk: 1.4 } },
  carrier_hangars: { id: 'carrier_hangars', shipId: 'carrier', name: 'Adv. Hangar Bays', desc: '+50% Atk (Carrier)', cost: { minerals: 5000, research: 3000 }, effect: { atk: 1.5 } },
  dreadnought_shields: { id: 'dreadnought_shields', shipId: 'dreadnought', name: 'Planetary Shields', desc: '+50% Def (Dreadnought)', cost: { energy: 10000, research: 5000 }, effect: { def: 1.5 } }
};

const EVENTS = [
  { id: 'solar_flare', name: 'Solar Flare', desc: 'Energy ++, Research --', duration: 30, effect: { energyProd: 1.5, researchProd: 0.5 }, icon: Zap, color: 'text-yellow-400', borderColor: 'border-yellow-500', severity: 'warning' },
  { id: 'mineral_quake', name: 'Crustal Shift', desc: 'Minerals ++', duration: 25, effect: { mineralProd: 2.0 }, icon: Activity, color: 'text-emerald-400', borderColor: 'border-emerald-500', severity: 'info' },
  { id: 'hyperspace_storm', name: 'Hyper Storm', desc: 'Fleet Atk --', duration: 45, effect: { fleetAtk: 0.7 }, icon: ZapOff, color: 'text-red-400', borderColor: 'border-red-500', severity: 'critical' },
  { id: 'refugee_fleet', name: 'Refugees', desc: 'Pop ++, Energy --', duration: 60, effect: { popGrowth: 1.5, energyProd: 0.8 }, icon: Users, color: 'text-blue-400', borderColor: 'border-blue-500', severity: 'info' }
];

const PLANET_TYPES = [
  { type: 'Terran', color: 'bg-green-500', glow: 'shadow-green-500/50', bonus: 'Balanced', dif: 1 },
  { type: 'Desert', color: 'bg-amber-600', glow: 'shadow-amber-500/50', bonus: '+Energy', dif: 1.5 },
  { type: 'Ocean', color: 'bg-blue-600', glow: 'shadow-blue-500/50', bonus: '+Pop Growth', dif: 1.5 },
  { type: 'Volcanic', color: 'bg-red-600', glow: 'shadow-red-600/50', bonus: '+Minerals', dif: 2.5 },
  { type: 'Ice', color: 'bg-cyan-400', glow: 'shadow-cyan-400/50', bonus: '+Research', dif: 2.5 },
  { type: 'Gas Giant', color: 'bg-violet-600', glow: 'shadow-violet-600/50', bonus: '++Energy', dif: 4 },
  { type: 'Gaia', color: 'bg-fuchsia-500', glow: 'shadow-fuchsia-500/50', bonus: 'All++', dif: 5 },
  { type: 'Black Hole', color: 'bg-zinc-900', glow: 'shadow-white/50', bonus: 'Science+++', dif: 8 }
];

const ARTIFACT_TYPES = [
  { id: 'zero_point', name: 'Zero-Point Module', desc: '+5% Energy Prod', bonus: { energyProd: 0.05 }, icon: Zap, color: 'text-yellow-400' },
  { id: 'nanite_swarm', name: 'Ancient Nanites', desc: '+5% Mineral Prod', bonus: { mineralProd: 0.05 }, icon: Pickaxe, color: 'text-emerald-400' },
  { id: 'cryo_pod', name: 'Cryo-Stasis Pod', desc: '+2 Max Pop', bonus: { popCap: 2 }, icon: Users, color: 'text-blue-400' },
  { id: 'data_crystal', name: 'Progenitor Data', desc: '+1000 Research Cap', bonus: { researchCap: 1000 }, icon: Database, color: 'text-fuchsia-400' },
  { id: 'shield_matrix', name: 'Hard-Light Matrix', desc: '+5% Fleet Defense', bonus: { fleetDef: 0.05 }, icon: Shield, color: 'text-cyan-400' }
];

// --- Custom Hooks ---
const useInterval = (callback, delay) => {
  const savedCallback = useRef();
  useEffect(() => { savedCallback.current = callback; }, [callback]);
  useEffect(() => {
    if (delay !== null) {
      const id = setInterval(() => savedCallback.current(), delay);
      return () => clearInterval(id);
    }
  }, [delay]);
};

// --- UI Components ---
const HoloFrame = ({ children, className = '', title, color = 'border-slate-700' }) => (
    <div className={`relative p-1 ${className}`}>
        <div className={`absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 ${color} rounded-tl-sm`}></div>
        <div className={`absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 ${color} rounded-tr-sm`}></div>
        <div className={`absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 ${color} rounded-bl-sm`}></div>
        <div className={`absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 ${color} rounded-br-sm`}></div>
        <div className="bg-[#0f172a]/80 backdrop-blur-md border border-white/5 h-full w-full p-4 relative z-10 clip-path-tech">
            {title && <div className="absolute -top-3 left-4 px-2 bg-[#020617] text-[10px] uppercase font-bold tracking-widest text-slate-400 border border-white/10 rounded-sm">{title}</div>}
            {children}
        </div>
    </div>
);

const NavButton = ({ active, id, icon: Icon, label, onClick }) => (
    <button onClick={() => onClick(id)} className={`w-full p-4 flex flex-col items-center gap-2 transition-all duration-300 relative group ${active ? 'text-cyan-400' : 'text-slate-500 hover:text-white'}`}>
        <div className={`p-2 rounded-lg transition-all ${active ? 'bg-cyan-500/10 shadow-[0_0_15px_rgba(6,182,212,0.3)]' : 'group-hover:bg-white/5'}`}><Icon size={24} strokeWidth={active ? 2.5 : 2} /></div>
        <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
        {active && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-cyan-500 rounded-r-full shadow-[0_0_10px_cyan]"></div>}
    </button>
);

const NotificationCard = ({ notification }) => {
    const typeStyles = {
        info: { border: 'border-blue-500/30', bg: 'bg-blue-950/30', text: 'text-blue-300', icon: Info, iconColor: 'text-blue-400' },
        success: { border: 'border-emerald-500/30', bg: 'bg-emerald-950/30', text: 'text-emerald-300', icon: CheckCircle2, iconColor: 'text-emerald-400' },
        warning: { border: 'border-yellow-500/30', bg: 'bg-yellow-950/30', text: 'text-yellow-300', icon: AlertTriangle, iconColor: 'text-yellow-400' },
        critical: { border: 'border-red-500/30', bg: 'bg-red-950/30', text: 'text-red-300', icon: Siren, iconColor: 'text-red-400', animate: 'animate-pulse' }
    };
    const style = typeStyles[notification.type] || typeStyles.info;
    const Icon = style.icon;

    return (
        <div className={`w-full p-3 rounded-r-lg border-l-2 backdrop-blur-sm transition-all duration-300 animate-in slide-in-from-left-2 ${style.bg} ${style.border} ${style.animate || ''} relative group overflow-hidden`}>
            <div className="flex items-start gap-3 relative z-10">
                <div className={`mt-0.5 ${style.iconColor}`}><Icon size={14} /></div>
                <div className="flex-1 min-w-0">
                    <h4 className={`font-bold text-[10px] uppercase tracking-wider mb-0.5 ${style.iconColor}`}>{notification.title}</h4>
                    <p className={`text-[10px] leading-tight ${style.text} truncate`}>{notification.msg}</p>
                    <span className="text-[9px] text-slate-500 mt-1 block font-mono">{new Date(notification.time).toLocaleTimeString()}</span>
                </div>
            </div>
        </div>
    );
};

const TitleScreen = ({ onStart }) => (
    <div className="absolute inset-0 z-50 bg-[#020617] flex flex-col items-center justify-center overflow-hidden font-sans">
        <div className="absolute inset-0 z-0">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-900/30 via-[#020617] to-black"></div>
            <div className="absolute top-0 left-0 w-full h-full opacity-50 animate-[pulse_8s_infinite]" style={{backgroundImage: 'radial-gradient(white 1px, transparent 1px)', backgroundSize: '40px 40px'}}></div>
        </div>
        <div className="relative z-10 flex flex-col items-center justify-center">
            <div className="relative w-64 h-64 mb-12">
                 <div className="absolute inset-0 border-4 border-cyan-500/20 rounded-full animate-[spin_10s_linear_infinite]"></div>
                 <div className="absolute inset-4 border-2 border-fuchsia-500/30 rounded-full animate-[spin_15s_linear_infinite_reverse]"></div>
                 <div className="absolute inset-12 border border-white/10 rounded-full animate-pulse"></div>
                 <div className="absolute inset-0 flex items-center justify-center"><Globe size={80} className="text-cyan-400 drop-shadow-[0_0_30px_rgba(34,211,238,0.6)]"/></div>
            </div>
            <h1 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-200 to-slate-400 tracking-tighter mb-2 drop-shadow-xl">COSMIC DOMINION</h1>
            <h2 className="text-xl text-cyan-500/60 uppercase tracking-[0.5em] font-bold mb-12">ASCENSION PROTOCOL</h2>
            <button onClick={onStart} className="group relative px-12 py-4 bg-cyan-600/10 hover:bg-cyan-600/20 border border-cyan-500/50 hover:border-cyan-400 rounded-full transition-all duration-500 overflow-hidden"><div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-cyan-400/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div><span className="relative z-10 flex items-center gap-3 text-cyan-300 font-bold tracking-widest group-hover:text-white transition-colors"><Play size={20} className="fill-current"/> INITIALIZE UPLINK</span></button>
        </div>
    </div>
);

// --- Main Component ---
export default function CosmicDominion() {
  const [gameStarted, setGameStarted] = useState(false); 
  const [resources, setResources] = useState({ energy: 0, minerals: 0, population: 5, research: 0, credits: 100 });
  const [caps, setCaps] = useState({ energy: 500, minerals: 500, population: 20, research: 1000, cp: 20 });
  const [rates, setRates] = useState({ energy: 0, minerals: 0, population: 0, research: 0 });
  const [buildings, setBuildings] = useState({});
  const [fleet, setFleet] = useState({});
  const [techs, setTechs] = useState([]);
  const [galaxy, setGalaxy] = useState([]);
  const [artifacts, setArtifacts] = useState([]); 
  const [activeView, setActiveView] = useState('empire');
  const [notifications, setNotifications] = useState([]); 
  const [combatState, setCombatState] = useState(null);
  const [scanState, setScanState] = useState(null); 
  const [activeEvent, setActiveEvent] = useState(null);
  const [gameWon, setGameWon] = useState(false);
  const [time, setTime] = useState(0);
  const [selectedPlanetId, setSelectedPlanetId] = useState(null); 
  const [crtEnabled, setCrtEnabled] = useState(true);
  const [empireTab, setEmpireTab] = useState('industrial');
  const [stability, setStability] = useState(100);
  const [activeEdicts, setActiveEdicts] = useState([]);

  // Market & Fleet
  const [admiral, setAdmiral] = useState(null);
  const [admiralOffer, setAdmiralOffer] = useState(null);
  const [unlockedShipUpgrades, setUnlockedShipUpgrades] = useState([]);
  const [fleetViewMode, setFleetViewMode] = useState('ships');
  const [marketPrices, setMarketPrices] = useState({ energy: 0.5, minerals: 0.8 });
  const [priceHistory, setPriceHistory] = useState({ energy: Array(20).fill(0.5), minerals: Array(20).fill(0.8) });
  const [marketLevel, setMarketLevel] = useState(1);
  const [tradeVolume, setTradeVolume] = useState(0);
  const [marketTab, setMarketTab] = useState('exchange');

  // Admin
  const [showAdmin, setShowAdmin] = useState(false);
  const [adminCode, setAdminCode] = useState('');
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [adminError, setAdminError] = useState(false);

  const selectedPlanet = galaxy.find(p => p.id === selectedPlanetId);

  useEffect(() => {
    const newGalaxy = Array.from({ length: 16 }).map((_, i) => {
      const pType = PLANET_TYPES[Math.floor(Math.random() * PLANET_TYPES.length)];
      const starKeys = Object.keys(STAR_CLASSES);
      const starKey = starKeys[Math.floor(Math.random() * starKeys.length)];
      return {
        id: i,
        name: `Sector ${Math.floor(Math.random() * 900) + 100}-${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
        type: pType,
        starType: starKey,
        conquered: false,
        scanned: false,
        specialization: null,
        artifact: Math.random() < 0.3 ? ARTIFACT_TYPES[Math.floor(Math.random() * ARTIFACT_TYPES.length)] : null,
        enemyFleetPower: Math.floor((i + 1) * 35 * pType.dif),
        level: 1, 
        distance: i + 1
      };
    });
    setGalaxy(newGalaxy);
    generateAdmiralOffer();
  }, []);

  const startGame = () => {
      setGameStarted(true);
      pushNotification('SYSTEM ONLINE', 'Welcome to Cosmic Dominion. Neural link established.', 'success');
  };

  const generateAdmiralOffer = () => {
      const names = ["Zhal", "Kael", "Vex", "Jara", "Thorn", "Nyx", "Orion", "Lyra"];
      const titles = ["Commander", "Admiral", "Captain", "Strategist"];
      const trait = ADMIRAL_TRAITS[Math.floor(Math.random() * ADMIRAL_TRAITS.length)];
      setAdmiralOffer({ name: `${titles[Math.floor(Math.random()*titles.length)]} ${names[Math.floor(Math.random()*names.length)]}`, trait: trait, cost: 1000 });
  };

  const pushNotification = (title, msg, type = 'info') => {
    const id = Date.now() + Math.random();
    const newNote = { id, title, msg, type, time: Date.now() };
    setNotifications(prev => [newNote, ...prev].slice(0, 50));
  };

  const toggleEdict = (edictId) => {
      if (activeEdicts.includes(edictId)) {
          setActiveEdicts(prev => prev.filter(e => e !== edictId));
          pushNotification('EDICT REVOKED', `${EDICTS.find(e=>e.id===edictId).name} cancelled.`, 'info');
      } else {
          setActiveEdicts(prev => [...prev, edictId]);
          pushNotification('EDICT ENACTED', `${EDICTS.find(e=>e.id===edictId).name} is active.`, 'success');
      }
  };

  const getModifiers = useCallback(() => {
      let mods = { buildCost: 1, fleetAtk: 1, fleetDef: 1, energyProd: 1, mineralProd: 1, popGrowth: 1, researchProd: 1, popCap: 0, researchCap: 0, cpCap: 1, shipCost: 1, stability: 0 };
      
      // Tech
      if (techs.includes('data_analysis')) mods.researchProd += 0.1;
      if (techs.includes('shield_harmonics')) mods.fleetDef += 0.3;
      if (techs.includes('nanite_extraction')) mods.mineralProd += 0.25;
      if (techs.includes('ai_oversight')) mods.researchProd += 0.2;
      if (techs.includes('titan_hull')) mods.fleetDef += 0.5;
      if (techs.includes('antimatter_containment')) mods.energyProd += 0.5;
      if (techs.includes('planet_cracker')) mods.fleetAtk += 1.0;
      if (techs.includes('dyson_sphere_theory')) mods.energyProd += 2.0;

      // Admiral
      if (admiral) {
          if (admiral.trait.effect.fleetAtk) mods.fleetAtk *= admiral.trait.effect.fleetAtk;
          if (admiral.trait.effect.fleetDef) mods.fleetDef *= admiral.trait.effect.fleetDef;
          if (admiral.trait.effect.cpCap) mods.cpCap *= admiral.trait.effect.cpCap;
          if (admiral.trait.effect.shipCost) mods.shipCost *= admiral.trait.effect.shipCost;
      }
      // Events
      if (activeEvent) {
         if (activeEvent.effect.energyProd) mods.energyProd *= activeEvent.effect.energyProd;
         if (activeEvent.effect.mineralProd) mods.mineralProd *= activeEvent.effect.mineralProd;
         if (activeEvent.effect.fleetAtk) mods.fleetAtk *= activeEvent.effect.fleetAtk;
         if (activeEvent.effect.researchProd) mods.researchProd *= activeEvent.effect.researchProd;
         if (activeEvent.effect.popGrowth) mods.popGrowth *= activeEvent.effect.popGrowth;
      }
      // Edicts
      activeEdicts.forEach(eId => {
          const effect = EDICTS.find(e => e.id === eId).effect;
          if(effect.energyProd) mods.energyProd *= effect.energyProd;
          if(effect.mineralProd) mods.mineralProd *= effect.mineralProd;
          if(effect.researchProd) mods.researchProd *= effect.researchProd;
          if(effect.fleetDef) mods.fleetDef *= effect.fleetDef;
          if(effect.popGrowth) mods.popGrowth *= effect.popGrowth;
          if(effect.stability) mods.stability += effect.stability;
      });

      artifacts.forEach(a => {
          if (a.bonus.energyProd) mods.energyProd += a.bonus.energyProd;
          if (a.bonus.mineralProd) mods.mineralProd += a.bonus.mineralProd;
          if (a.bonus.fleetDef) mods.fleetDef += a.bonus.fleetDef;
          if (a.bonus.popCap) mods.popCap += a.bonus.popCap;
          if (a.bonus.researchCap) mods.researchCap += a.bonus.researchCap;
      });
      return mods;
  }, [activeEvent, artifacts, techs, admiral, activeEdicts]);

  useInterval(() => {
      if (!gameStarted) return;
      setTime(t => t + 1);
      if (time % 10 === 0) { 
          setMarketPrices(prev => {
              const volatility = 0.1; 
              const newEnergy = Math.max(0.1, prev.energy * (1 + (Math.random() * volatility * 2 - volatility)));
              const newMinerals = Math.max(0.1, prev.minerals * (1 + (Math.random() * volatility * 2 - volatility)));
              setPriceHistory(h => ({ energy: [...h.energy.slice(1), newEnergy], minerals: [...h.minerals.slice(1), newMinerals] }));
              return { energy: newEnergy, minerals: newMinerals };
          });
      }
      if (!activeEvent && Math.random() < 0.005) { 
          const evt = EVENTS[Math.floor(Math.random() * EVENTS.length)];
          setActiveEvent({ ...evt, endTime: Date.now() + (evt.duration * 1000) });
          pushNotification('CRITICAL ALERT', `${evt.name} detected!`, evt.severity);
      }
      if (activeEvent && Date.now() > activeEvent.endTime) {
          pushNotification('STABILIZED', `${activeEvent.name} has subsided.`, 'info');
          setActiveEvent(null);
      }

      const mods = getModifiers();
      setResources(prev => {
        const next = { ...prev };
        let eProd = 0, mProd = 0, pProd = 0, rProd = 0;
        Object.entries(buildings).forEach(([bId, count]) => {
          const b = BUILDINGS[bId];
          if (b.production?.energy) eProd += b.production.energy * count;
          if (b.production?.minerals) mProd += b.production.minerals * count;
          if (b.production?.population) pProd += b.production.population * count;
          if (b.production?.research) rProd += b.production.research * count;
        });
        eProd *= mods.energyProd; mProd *= mods.mineralProd; rProd *= mods.researchProd; pProd *= mods.popGrowth;
        
        // Stability Multiplier
        const stabilityMult = stability >= 100 ? 1.2 : stability >= 50 ? 1.0 : 0.5;
        eProd *= stabilityMult; mProd *= stabilityMult; rProd *= stabilityMult;

        galaxy.filter(p => p.conquered).forEach(p => {
           let mult = 1 + (p.level * 0.1); 
           if (p.specialization === 'mining') mProd *= COLONY_TYPES.mining.effect.mineralProd;
           if (p.specialization === 'research') rProd *= COLONY_TYPES.research.effect.researchProd;
           if (p.specialization === 'energy') eProd *= COLONY_TYPES.energy.effect.energyProd;
           if (p.type.type === 'Desert' || p.type.type === 'Gas Giant') eProd *= (1.2 * mult);
           if (p.type.type === 'Volcanic') mProd *= (1.3 * mult);
           if (p.type.type === 'Ice' || p.type.type === 'Black Hole') rProd *= (1.3 * mult);
           if (p.type.type === 'Ocean') pProd *= (1.2 * mult);
           if (p.type.type === 'Gaia') { eProd*=1.5; mProd*=1.5; rProd*=1.5; }
        });

        next.energy = Math.min(caps.energy, next.energy + (eProd / TICKS_PER_SEC));
        next.minerals = Math.min(caps.minerals, next.minerals + (mProd / TICKS_PER_SEC));
        next.population = Math.min(caps.population, next.population + (pProd / TICKS_PER_SEC));
        next.research = Math.min(caps.research, next.research + (rProd / TICKS_PER_SEC));
        setRates({ energy: eProd, minerals: mProd, population: pProd, research: rProd });
        return next;
      });

      setScanState(prev => {
        if (!prev) return null;
        const newProgress = prev.progress + (100 / (2 * TICKS_PER_SEC)); 
        if (newProgress >= 100) {
            const planetIndex = prev.planetIndex;
            const planet = galaxy.find(p => p.id === planetIndex);
            if (!planet) return null;
            const rpReward = Math.floor(50 * planet.type.dif * (1 + planet.distance * 0.2));
            if (planet.artifact) {
                setArtifacts(a => [...a, planet.artifact]);
                pushNotification('ARTIFACT RECOVERED', `Found ${planet.artifact.name} on ${planet.name}`, 'success');
            }
            setResources(r => ({ ...r, research: Math.min(caps.research, r.research + rpReward) }));
            setGalaxy(prevGalaxy => prevGalaxy.map(p => p.id === planetIndex ? { ...p, scanned: true } : p));
            pushNotification('SCAN COMPLETE', `${planet.name} Analyzed. +${rpReward} RP`, 'info');
            return null;
        }
        return { ...prev, progress: newProgress };
      });

      setCombatState(prev => {
        if (!prev) return null;
        const playerDmg = (prev.playerAtk / TICKS_PER_SEC) * (Math.random() * 0.4 + 0.8);
        const enemyDmg = (prev.enemyAtk / TICKS_PER_SEC) * (Math.random() * 0.4 + 0.8);
        const newEnemyHp = prev.enemyHp - playerDmg;
        const newPlayerHp = prev.playerHp - enemyDmg;
        if (newEnemyHp <= 0) {
            const planetName = galaxy.find(p => p.id === prev.planetIndex)?.name || "Unknown";
            pushNotification('VICTORY', `Conquered ${planetName}.`, 'success');
            setGalaxy(old => old.map(p => p.id === prev.planetIndex ? { ...p, conquered: true } : p));
            return null;
        }
        if (newPlayerHp <= 0) {
            const planetName = galaxy.find(p => p.id === prev.planetIndex)?.name || "Unknown";
            pushNotification('DEFEAT', `Fleet destroyed at ${planetName}.`, 'critical');
            setFleet(oldFleet => {
                const newFleet = {...oldFleet};
                Object.keys(newFleet).forEach(k => newFleet[k] = Math.floor(newFleet[k] * 0.4));
                return newFleet;
            });
            return null;
        }
        return { ...prev, enemyHp: newEnemyHp, playerHp: newPlayerHp };
      });
  }, TICK_RATE);

  useEffect(() => {
    if (!gameStarted) return;
    let newPopCap = 20, newECap = 500, newMCap = 500, newRCap = 1000, newCPCap = 20;
    let baseStability = 100;

    Object.entries(buildings).forEach(([id, count]) => {
        const b = BUILDINGS[id];
        if (b.capMod) {
            if (b.capMod.population) newPopCap += count * b.capMod.population;
            if (b.capMod.energy) newECap += count * b.capMod.energy;
            if (b.capMod.minerals) newMCap += count * b.capMod.minerals;
            if (b.capMod.research) newRCap += count * b.capMod.research;
        }
        if (b.stability) baseStability += count * b.stability;
    });

    // Overcrowding Penalty
    if (resources.population > newPopCap) baseStability -= (resources.population - newPopCap) * 5;
    
    const mods = getModifiers();
    newPopCap += mods.popCap;
    newRCap += mods.researchCap;
    newCPCap = Math.floor(newCPCap * mods.cpCap);
    baseStability += mods.stability;

    setStability(Math.min(100, Math.max(0, baseStability)));
    setCaps(prev => ({ ...prev, population: newPopCap, energy: newECap, minerals: newMCap, research: newRCap, cp: newCPCap }));
    if (buildings.gate_foundation && !gameWon) {
        setGameWon(true);
        pushNotification('ASCENSION', 'The Gate is open. Reality awaits.', 'success');
    }
  }, [buildings, artifacts, gameWon, getModifiers, resources.population, techs, gameStarted]);

  // Actions (No changes to core actions, just referencing them)
  const manualGather = (type) => { setResources(prev => ({ ...prev, [type]: Math.min(caps[type], prev[type] + (type==='research'?2:5)) })); /* REMOVED NOTIFICATION */ };
  const hireAdmiral = () => { if (resources.research >= admiralOffer.cost) { setResources(prev => ({ ...prev, research: prev.research - admiralOffer.cost })); setAdmiral(admiralOffer); pushNotification('OFFICER ON DECK', `Admiral ${admiralOffer.name} took command.`, 'success'); generateAdmiralOffer(); }};
  const fireAdmiral = () => { setAdmiral(null); pushNotification('DISMISSED', "Admiral relieved of command.", 'warning'); };
  const buyShipUpgrade = (upgId) => { const upg = SHIP_UPGRADES[upgId]; let canAfford = true; if (upg.cost.energy && resources.energy < upg.cost.energy) canAfford = false; if (upg.cost.minerals && resources.minerals < upg.cost.minerals) canAfford = false; if (upg.cost.research && resources.research < upg.cost.research) canAfford = false; if (canAfford) { setResources(prev => ({ ...prev, energy: prev.energy - (upg.cost.energy || 0), minerals: prev.minerals - (upg.cost.minerals || 0), research: prev.research - (upg.cost.research || 0) })); setUnlockedShipUpgrades(prev => [...prev, upgId]); pushNotification('UPGRADE INSTALLED', `${upg.name} online.`, 'success'); }};
  const getShipStats = (sId) => { let stats = { ...SHIPS[sId].stats }; Object.values(SHIP_UPGRADES).forEach(upg => { if (upg.shipId === sId && unlockedShipUpgrades.includes(upg.id)) { if (upg.effect.hp) stats.hp *= upg.effect.hp; if (upg.effect.atk) stats.atk *= upg.effect.atk; if (upg.effect.def) stats.def *= upg.effect.def; } }); if (admiral) { if (admiral.trait.effect.fleetAtk) stats.atk *= admiral.trait.effect.fleetAtk; if (admiral.trait.effect.fleetDef) stats.def *= admiral.trait.effect.fleetDef; } return stats; };
  const getCurrentCP = () => { let cp = 0; Object.entries(fleet).forEach(([id, count]) => { cp += SHIPS[id].cp * count; }); return cp; };
  const build = (bId) => { const b = BUILDINGS[bId], count = buildings[bId] || 0, scale = Math.pow(1.15, count); const realCost = {}; let affordable = true; for (let [r, v] of Object.entries(b.cost)) { realCost[r] = Math.floor(v * scale); if (resources[r] < realCost[r]) affordable = false; } if (affordable) { setResources(prev => { const next = { ...prev }; for (let [r, v] of Object.entries(realCost)) next[r] -= v; return next; }); setBuildings(prev => ({ ...prev, [bId]: (prev[bId] || 0) + 1 })); pushNotification('CONSTRUCTION COMPLETE', `${b.name} built.`, 'success'); }};
  const buildShip = (sId) => { const s = SHIPS[sId]; if (getCurrentCP() + s.cp > caps.cp) { pushNotification('LOGISTICS FAILURE', "Command Point limit reached.", 'warning'); return; } const mods = getModifiers(); let affordable = true; const costs = {}; for (let [r, v] of Object.entries(s.cost)) { costs[r] = Math.floor(v * mods.shipCost); if (resources[r] < costs[r]) affordable = false; } if (affordable) { setResources(prev => { const next = { ...prev }; for (let [r, v] of Object.entries(costs)) next[r] -= v; return next; }); setFleet(prev => ({ ...prev, [sId]: (prev[sId] || 0) + 1 })); pushNotification('UNIT READY', `${s.name} launched.`, 'info'); }};
  const startCombat = (idx) => { const planet = galaxy.find(p => p.id === idx); if (!planet) return; const mods = getModifiers(); let totalHp = 0, totalAtk = 0; const defenseBonus = galaxy.filter(p => p.conquered && p.specialization === 'defense').length * 0.05; const finalDefMod = mods.fleetDef + defenseBonus; Object.entries(fleet).forEach(([sId, count]) => { const stats = getShipStats(sId); totalHp += stats.hp * count * finalDefMod; totalAtk += stats.atk * count * mods.fleetAtk; }); if (totalHp <= 0) return pushNotification('FLEET ERROR', "No active combat ships.", 'warning'); setCombatState({ planetIndex: idx, enemyHp: planet.enemyFleetPower * 10, enemyAtk: planet.enemyFleetPower, playerHp: totalHp, playerAtk: totalAtk, maxPlayerHp: totalHp, maxEnemyHp: planet.enemyFleetPower * 10 }); pushNotification('COMBAT STARTED', `Engaging ${planet.name}`, 'critical'); };
  const researchTech = (tId) => { const t = TECH_TREE[tId]; if (resources.research >= t.cost && !techs.includes(tId)) { setResources(prev => ({ ...prev, research: prev.research - t.cost })); setTechs(prev => [...prev, tId]); pushNotification('RESEARCH COMPLETE', `${t.name} unlocked.`, 'success'); }};
  const scanPlanet = (idx) => { const cost = 50; if (resources.energy >= cost) { setResources(prev => ({ ...prev, energy: prev.energy - cost })); setScanState({ planetIndex: idx, progress: 0 }); } else pushNotification('ENERGY LOW', "Insufficient Energy for scan.", 'warning'); };
  const upgradePlanet = (idx) => { const planet = galaxy.find(p => p.id === idx); if (!planet) return; const cost = { minerals: 500 * planet.level, energy: 500 * planet.level }; if (resources.minerals >= cost.minerals && resources.energy >= cost.energy) { setResources(prev => ({ ...prev, minerals: prev.minerals - cost.minerals, energy: prev.energy - cost.energy })); setGalaxy(prev => prev.map(p => p.id === idx ? { ...p, level: p.level + 1 } : p)); pushNotification('INFRASTRUCTURE UPGRADED', `${planet.name} is now Level ${planet.level + 1}`, 'success'); }};
  const specializePlanet = (idx, typeId) => { const spec = COLONY_TYPES[typeId]; if(resources.minerals >= spec.cost.minerals && resources.energy >= spec.cost.energy) { setResources(prev => ({ ...prev, minerals: prev.minerals - spec.cost.minerals, energy: prev.energy - spec.cost.energy })); setGalaxy(prev => prev.map(p => p.id === idx ? { ...p, specialization: typeId } : p)); pushNotification('COLONY SPECIALIZED', `Designated as ${spec.name}`, 'success'); } else { pushNotification('INSUFFICIENT RESOURCES', "Cannot specialize colony.", 'warning'); }};
  const exchangeResources = (from, to) => { const amount = 100, rate = 0.8; if (resources[from] >= amount) { setResources(prev => ({ ...prev, [from]: prev[from] - amount, [to]: Math.min(caps[to], prev[to] + (amount * rate)) })); }};
  const marketTransaction = (type, resource, amount) => { const basePrice = marketPrices[resource]; const taxRate = Math.max(0.05, 0.20 - (marketLevel * 0.01)); const buyPrice = basePrice * (1 + taxRate); const sellPrice = basePrice * (1 - taxRate); if (type === 'buy') { const cost = Math.ceil(amount * buyPrice); if (resources.credits >= cost) { setResources(prev => ({ ...prev, credits: prev.credits - cost, [resource]: Math.min(caps[resource], prev[resource] + amount) })); setTradeVolume(v => v + cost); if (tradeVolume > marketLevel * 1000) setMarketLevel(l => l + 1); pushNotification('TRADE EXECUTED', `Bought ${amount} ${resource}`, 'info'); } } else { const revenue = Math.floor(amount * sellPrice); if (resources[resource] >= amount) { setResources(prev => ({ ...prev, [resource]: prev[resource] - amount, credits: prev.credits + revenue })); setTradeVolume(v => v + revenue); if (tradeVolume > marketLevel * 1000) setMarketLevel(l => l + 1); pushNotification('TRADE EXECUTED', `Sold ${amount} ${resource}`, 'info'); } } };
  const buyBlackMarket = (item) => { if (resources.credits >= item.cost) { setResources(prev => ({ ...prev, credits: prev.credits - item.cost })); if (item.type === 'fleet') { setFleet(prev => { const next = { ...prev }; Object.entries(item.reward).forEach(([k,v]) => next[k] = (next[k]||0) + v); return next; }); } else if (item.type === 'resource') { setResources(prev => { const next = { ...prev }; Object.entries(item.reward).forEach(([k,v]) => next[k] += v); return next; }); } pushNotification('BLACK MARKET', `${item.name} acquired.`, 'success'); }};

  // Admin
  const verifyAdmin = () => { if (adminCode === '2575') { setIsAdminUnlocked(true); setAdminError(false); pushNotification('SYSTEM OVERRIDE', "Admin access granted.", 'critical'); } else { setAdminError(true); setAdminCode(''); } };
  const adminAddRes = (type, amount) => { if(type==='credits') { setResources(prev => ({...prev, credits: prev.credits + amount})); } else { setResources(prev => ({ ...prev, [type]: Math.min(caps[type] * 100, prev[type] + amount) })); } pushNotification('ADMIN', `Added ${amount} ${type}`, 'info'); };
  const adminMaxPop = () => { setResources(prev => ({ ...prev, population: caps.population })); pushNotification('ADMIN', 'Population Maxed', 'info'); };
  const adminUnlockTech = () => { setTechs(Object.keys(TECH_TREE)); pushNotification('ADMIN', 'Tech Tree Unlocked', 'success'); };
  const adminScanGalaxy = () => { setGalaxy(prev => prev.map(p => ({ ...p, scanned: true }))); pushNotification('ADMIN', 'Galaxy Revealed', 'success'); };
  const adminSpawnFleet = () => { setFleet(prev => ({ ...prev, titan: (prev.titan || 0) + 5, dreadnought: (prev.dreadnought || 0) + 10 })); pushNotification('ADMIN', 'Fleet Spawned', 'success'); };
  const adminTriggerWin = () => { setBuildings(prev => ({...prev, gate_foundation: 1})); pushNotification('REALITY SHIFT', "Ascension Gate Constructed.", 'critical'); };
  const adminInstantWinCombat = () => { if(combatState) setCombatState(prev => ({...prev, enemyHp: 0})); };
  const adminGetArtifact = () => { const art = ARTIFACT_TYPES[Math.floor(Math.random()*ARTIFACT_TYPES.length)]; setArtifacts(prev => [...prev, art]); pushNotification('ADMIN', 'Artifact Spawned', 'success'); };
  const adminTimeWarp = () => { const seconds = 3600; setResources(prev => ({ energy: Math.min(caps.energy, prev.energy + rates.energy * seconds), minerals: Math.min(caps.minerals, prev.minerals + rates.minerals * seconds), population: Math.min(caps.population, prev.population + rates.population * seconds), research: Math.min(caps.research, prev.research + rates.research * seconds), credits: prev.credits })); pushNotification('ADMIN', 'Time Warp +1H', 'info'); };

  const CostTooltip = ({ cost, scale = 1 }) => (
    <div className="text-[10px] grid grid-cols-2 gap-x-2">
      {Object.entries(cost).map(([r, v]) => (
        <div key={r} className={`flex justify-between ${resources[r] >= Math.floor(v * scale) ? 'text-slate-400' : 'text-red-400 font-bold'}`}>
          <span className="capitalize">{r}:</span><span>{formatNumber(Math.floor(v * scale))}</span>
        </div>
      ))}
    </div>
  );

  if (!gameStarted) return <TitleScreen onStart={startGame} />;

  return (
    <div className={`flex h-screen bg-[#020617] text-slate-100 font-sans overflow-hidden selection:bg-cyan-500/30 ${crtEnabled ? 'crt-effect' : ''}`}>
        <style>{`
            .crt-effect::before { content: " "; display: block; position: absolute; top: 0; left: 0; bottom: 0; right: 0; background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06)); z-index: 50; background-size: 100% 2px, 3px 100%; pointer-events: none; }
            .tech-tree-bg { background-image: radial-gradient(#1e293b 1px, transparent 1px); background-size: 30px 30px; }
            .fleet-grid-bg { background-image: linear-gradient(rgba(30, 41, 59, 0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(30, 41, 59, 0.3) 1px, transparent 1px); background-size: 20px 20px; }
            .custom-scrollbar::-webkit-scrollbar { width: 4px; }
            .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
            .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; border-radius: 2px; }
            @keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        `}</style>
        <div className="fixed inset-0 pointer-events-none z-0">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#020617] to-black"></div>
            <div className="absolute top-0 left-0 w-full h-full opacity-20 animate-[pulse_10s_infinite]" style={{backgroundImage: 'radial-gradient(white 1px, transparent 1px)', backgroundSize: '60px 60px'}}></div>
            <div className="absolute inset-0 opacity-10 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
        </div>

        {/* LEFT NAV DOCK */}
        <nav className="w-20 bg-[#0f172a]/95 border-r border-white/5 flex flex-col items-center py-6 gap-2 z-30 shadow-2xl backdrop-blur-sm relative">
            <div className="mb-6 p-2 bg-gradient-to-br from-cyan-600 to-blue-600 rounded-lg shadow-[0_0_15px_cyan] border border-white/20"><Globe className="text-white" size={24}/></div>
            <NavButton active={activeView === 'empire'} id="empire" icon={Layout} label="Empire" onClick={setActiveView} />
            <NavButton active={activeView === 'fleet'} id="fleet" icon={Swords} label="Fleet" onClick={setActiveView} />
            <NavButton active={activeView === 'research'} id="research" icon={Microscope} label="R&D" onClick={setActiveView} />
            <NavButton active={activeView === 'galaxy'} id="galaxy" icon={Globe} label="Galaxy" onClick={setActiveView} />
            <NavButton active={activeView === 'market'} id="market" icon={Briefcase} label="Market" onClick={setActiveView} />
            <div className="mt-auto flex flex-col gap-4">
                <button onClick={() => setShowAdmin(!showAdmin)} className="text-slate-600 hover:text-emerald-400 transition-colors"><Terminal size={20}/></button>
                <button onClick={() => setCrtEnabled(!crtEnabled)} className="text-slate-600 hover:text-cyan-400 transition-colors"><Minimize2 size={20}/></button>
            </div>
        </nav>

        {/* MAIN BODY */}
        <div className="flex-1 flex flex-col relative z-10 overflow-hidden">
            <header className="h-20 bg-[#0f172a]/80 border-b border-white/5 flex items-center justify-between px-8 backdrop-blur-md shadow-lg z-20">
                <div className="flex items-center gap-8">
                    <div>
                        <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-100 to-slate-400 font-mono tracking-tighter">COSMIC DOMINION</h1>
                        <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[9px] text-slate-500 uppercase tracking-widest">Threat Level:</span>
                            <div className="flex gap-0.5">
                                {[1,2,3,4,5].map(i => ( <div key={i} className={`w-3 h-1.5 rounded-sm ${combatState ? (i <= 5 ? 'bg-red-500 animate-pulse' : 'bg-slate-800') : (activeEvent ? (i <= 3 ? 'bg-yellow-500' : 'bg-slate-800') : (i<=1 ? 'bg-emerald-500' : 'bg-slate-800'))}`}></div> ))}
                            </div>
                        </div>
                    </div>
                    {/* REMOVED ACTIVE EVENT TIMER WIDGET */}
                </div>
                <div className="flex gap-6">
                    <div className="flex flex-col items-end min-w-[100px]"><div className="flex items-center gap-2 mb-1"><span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">CREDITS</span><Coins size={12} className="text-cyan-400"/></div><div className="text-sm font-mono font-bold text-white leading-none text-cyan-400">{formatNumber(resources.credits)}</div><div className="w-full h-0.5 bg-slate-800 mt-1 rounded-full overflow-hidden"><div className="h-full bg-cyan-500 shadow-[0_0_10px_cyan]" style={{width: '100%'}}></div></div></div>
                    {Object.entries(RESOURCES).map(([key, data]) => ( <div key={key} className="flex flex-col items-end min-w-[100px]"><div className="flex items-center gap-2 mb-1"><span className={`text-[10px] font-bold uppercase tracking-wider text-slate-400`}>{data.name}</span><data.icon size={12} className={data.color}/></div><div className="text-sm font-mono font-bold text-white leading-none">{formatNumber(resources[key])} <span className="text-slate-600 text-[10px]">/ {formatNumber(caps[key])}</span></div><div className="w-full h-0.5 bg-slate-800 mt-1 rounded-full overflow-hidden"><div className={`h-full ${data.bg} transition-all duration-500`} style={{width: `${(resources[key] / caps[key]) * 100}%`}}></div></div><div className="flex justify-between w-full mt-1"><span className={`text-[9px] font-mono ${rates[key] >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>{rates[key] >= 0 ? '+' : ''}{formatNumber(rates[key])}/s</span>{(key === 'energy' || key === 'minerals' || key === 'research') && <button onClick={() => manualGather(key)} className="text-[9px] text-slate-500 hover:text-white uppercase transition-colors"><Plus size={8} className="inline"/> Manual</button>}</div></div> ))}
                </div>
            </header>

            <div className="flex-1 flex overflow-hidden">
                
                <main className="flex-1 relative overflow-y-auto custom-scrollbar p-8">
                    {/* EMPIRE VIEW */}
                    {activeView === 'empire' && (
                        <div className="flex flex-col gap-10 max-w-6xl mx-auto animate-in fade-in zoom-in duration-300">
                            {/* Empire Dashboard */}
                            <HoloFrame color="border-blue-500/50" className="bg-blue-950/10">
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-xl font-bold text-white flex items-center gap-2"><Crown size={24} className="text-blue-400"/> Imperial Administration</h2>
                                    <div className="flex items-center gap-4 text-xs font-mono">
                                        <span className={`px-2 py-1 rounded border ${stability >= 80 ? 'border-emerald-500 text-emerald-400' : stability >= 50 ? 'border-yellow-500 text-yellow-400' : 'border-red-500 text-red-400'}`}>STABILITY: {stability}%</span>
                                        <span className="text-slate-400">POP: {formatNumber(resources.population)} / {formatNumber(caps.population)}</span>
                                    </div>
                                </div>
                                <div className="grid grid-cols-4 gap-4">
                                    {EDICTS.map(edict => {
                                        const isActive = activeEdicts.includes(edict.id);
                                        return (
                                            <button key={edict.id} onClick={() => toggleEdict(edict.id)} className={`p-4 rounded-lg border text-left transition-all ${isActive ? `bg-${edict.color}-900/30 border-${edict.color}-500/50 shadow-[0_0_15px_rgba(var(--color-${edict.color}-500),0.2)]` : 'bg-slate-900/50 border-slate-700 hover:border-slate-500'}`}>
                                                <div className="flex items-center justify-between mb-2">
                                                    <div className={`p-2 rounded ${isActive ? `bg-${edict.color}-500 text-white` : 'bg-slate-800 text-slate-400'}`}><edict.icon size={16}/></div>
                                                    {isActive && <div className={`w-2 h-2 rounded-full bg-${edict.color}-500 animate-pulse`}></div>}
                                                </div>
                                                <div className={`text-xs font-bold mb-1 ${isActive ? 'text-white' : 'text-slate-300'}`}>{edict.name}</div>
                                                <div className="text-[9px] text-slate-500 leading-tight">{edict.desc}</div>
                                            </button>
                                        )
                                    })}
                                </div>
                            </HoloFrame>

                            <div className="flex gap-2 border-b border-white/5 pb-1">
                                {['industrial', 'civilian', 'military'].map(tab => (
                                    <button key={tab} onClick={() => setEmpireTab(tab)} className={`px-6 py-2 text-xs font-bold uppercase tracking-widest transition-all ${empireTab === tab ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-500 hover:text-slate-300'}`}>{tab} Sector</button>
                                ))}
                            </div>

                            <div className="grid grid-cols-3 gap-6">
                                {Object.values(BUILDINGS).filter(b => b.category === empireTab).map(b => {
                                    if (b.reqTech && !techs.includes(b.reqTech)) return null;
                                    const count = buildings[b.id] || 0, scale = Math.pow(1.15, count), canAfford = Object.entries(b.cost).every(([r, v]) => resources[r] >= Math.floor(v * scale));
                                    const tierInfo = TIERS[b.tier] || TIERS[1];
                                    const typeColor = b.subType === 'energy' ? 'from-yellow-500/10' : b.subType === 'minerals' ? 'from-emerald-500/10' : b.subType === 'population' ? 'from-blue-500/10' : 'from-fuchsia-500/10';
                                    return (
                                        <HoloFrame key={b.id} color={b.subType === 'energy' ? 'border-yellow-500/30' : 'border-emerald-500/30'} className="hover:bg-white/5 transition-colors cursor-pointer group">
                                            <div onClick={() => build(b.id)}>
                                                <div className="flex justify-between items-start mb-3">
                                                    <div className="flex items-center gap-3">
                                                        <div className="p-2 bg-slate-900 rounded-lg border border-white/10 text-white group-hover:scale-110 transition-transform"><b.icon size={20}/></div>
                                                        <div><div className="font-bold text-sm text-slate-200">{b.name}</div><div className="text-[10px] text-slate-500 font-mono">Lvl {buildings[b.id] || 0}</div></div>
                                                    </div>
                                                    <span className={`text-[10px] px-1.5 py-0.5 rounded border ${TIERS[b.tier].color} ${TIERS[b.tier].text} bg-black/40`}>T-{b.tier}</span>
                                                </div>
                                                <p className="text-[10px] text-slate-400 mb-4 h-8 leading-relaxed">{b.desc}</p>
                                                <div className="bg-black/40 p-2 rounded border border-white/5 group-hover:border-white/20 transition-colors"><CostTooltip cost={b.cost} resources={resources} scale={Math.pow(1.15, buildings[b.id] || 0)}/></div>
                                            </div>
                                        </HoloFrame>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Other views remain largely the same structure but use the updated layout components... */}
                    {/* Fleet View */}
                    {activeView === 'fleet' && (
                        <div className="flex flex-col gap-8 max-w-6xl mx-auto animate-in fade-in zoom-in duration-300">
                            <HoloFrame color="border-blue-500/50" className="flex justify-between items-center bg-blue-950/10">
                                <div className="flex items-center gap-4"><div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded text-blue-400"><Swords size={24}/></div><div><h2 className="text-xl font-bold text-white uppercase tracking-widest">Orbital Command</h2><div className="flex items-center gap-3 mt-1"><span className={`text-xs font-mono ${getCurrentCP() > caps.cp ? 'text-red-400' : 'text-blue-300'}`}>CP: {getCurrentCP()}/{caps.cp}</span><span className="text-slate-600">|</span><span className="text-xs text-slate-400">STATUS: GREEN</span></div></div></div>
                                <div className="flex gap-2">{['ships', 'engineering', 'admiral'].map(mode => ( <button key={mode} onClick={() => setFleetViewMode(mode)} className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest border transition-all ${fleetViewMode === mode ? 'bg-blue-500 text-white border-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.5)]' : 'bg-slate-900 border-slate-700 text-slate-500 hover:text-white'}`}>{mode}</button> ))}</div>
                            </HoloFrame>
                            {fleetViewMode === 'ships' && (
                                <div className="grid grid-cols-3 gap-6">
                                    {Object.values(SHIPS).map(s => {
                                        if (s.reqTech && !techs.includes(s.reqTech)) return null;
                                        const mods = getModifiers(); const stats = getShipStats(s.id); const affordable = Object.entries(s.cost).every(([r, v]) => resources[r] >= Math.floor(v * mods.shipCost)); const hasCP = getCurrentCP() + s.cp <= caps.cp;
                                        return (
                                            <HoloFrame key={s.id} className="group hover:bg-slate-800/50 transition-all">
                                                <div className="flex justify-between items-start mb-4"><div className="flex items-center gap-3"><div className="p-2 bg-slate-900 border border-white/10 rounded text-blue-400"><s.icon size={24}/></div><div><div className="font-bold text-white text-sm">{s.name}</div><div className="text-[10px] text-blue-400 font-mono">{fleet[s.id] || 0} ACTIVE</div></div></div><div className="text-[10px] font-bold text-slate-500 bg-slate-950 px-2 py-1 rounded border border-white/5">{s.type}</div></div>
                                                <div className="grid grid-cols-3 gap-1 mb-4"><div className="bg-slate-950 p-2 text-center border border-white/5"><div className="text-[9px] text-slate-500">ATK</div><div className="text-red-400 font-mono text-xs">{Math.round(stats.atk)}</div></div><div className="bg-slate-950 p-2 text-center border border-white/5"><div className="text-[9px] text-slate-500">DEF</div><div className="text-blue-400 font-mono text-xs">{Math.round(stats.def)}</div></div><div className="bg-slate-950 p-2 text-center border border-white/5"><div className="text-[9px] text-slate-500">HP</div><div className="text-emerald-400 font-mono text-xs">{Math.round(stats.hp)}</div></div></div>
                                                <div className="mt-auto"><div className="bg-slate-950/50 p-2 mb-2 rounded border border-white/5"><CostTooltip cost={s.cost} resources={resources} scale={mods.shipCost}/></div><button onClick={() => buildShip(s.id)} disabled={!affordable || !hasCP} className={`w-full py-2 text-[10px] font-bold uppercase tracking-widest border transition-all ${affordable && hasCP ? 'bg-blue-600/20 border-blue-500/50 text-blue-300 hover:bg-blue-600 hover:text-white' : 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'}`}>{!hasCP ? 'CP LIMIT' : 'CONSTRUCT'}</button></div>
                                            </HoloFrame>
                                        );
                                    })}
                                </div>
                            )}
                            {fleetViewMode === 'engineering' && (
                                <div className="grid grid-cols-3 gap-6">
                                    {Object.values(SHIP_UPGRADES).map(upg => {
                                        const unlocked = unlockedShipUpgrades.includes(upg.id); const ship = SHIPS[upg.shipId]; if (!techs.includes(ship.reqTech)) return null; let canAfford = true; if (upg.cost.research && resources.research < upg.cost.research) canAfford = false; if (upg.cost.minerals && resources.minerals < upg.cost.minerals) canAfford = false; if (upg.cost.energy && resources.energy < upg.cost.energy) canAfford = false;
                                        return (
                                            <HoloFrame key={upg.id} color={unlocked ? 'border-emerald-500/50' : 'border-slate-700'} className={unlocked ? 'bg-emerald-950/10' : ''}>
                                                <div className="flex items-center gap-3 mb-3"><div className={`p-2 rounded ${unlocked ? 'bg-emerald-900/20 text-emerald-400' : 'bg-slate-900 text-slate-400'}`}><Wrench size={18}/></div><div><div className={`text-sm font-bold ${unlocked ? 'text-emerald-400' : 'text-white'}`}>{upg.name}</div><div className="text-[10px] text-slate-500 uppercase">Unit: {ship.name}</div></div></div>
                                                <p className="text-[10px] text-slate-400 mb-4 h-8">{upg.desc}</p>
                                                {!unlocked ? ( <button onClick={() => buyShipUpgrade(upg.id)} disabled={!canAfford} className={`w-full py-2 text-[10px] font-bold border transition-all ${canAfford ? 'bg-fuchsia-600/20 border-fuchsia-500/50 text-fuchsia-300 hover:bg-fuchsia-600 hover:text-white' : 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'}`}>RESEARCH</button> ) : <div className="w-full py-2 text-center text-[10px] font-bold text-emerald-500 bg-emerald-950/30 border border-emerald-500/30">INSTALLED</div>}
                                            </HoloFrame>
                                        );
                                    })}
                                </div>
                            )}
                            {fleetViewMode === 'admiral' && (
                                <div className="grid grid-cols-2 gap-8">
                                    <HoloFrame title="COMMANDING OFFICER" className="flex flex-col items-center justify-center text-center p-8">
                                        {admiral ? ( <> <div className="w-24 h-24 rounded-full border-2 border-blue-500 flex items-center justify-center bg-blue-900/20 mb-4 shadow-[0_0_30px_rgba(59,130,246,0.3)]"><UserCheck size={48} className="text-blue-400"/></div><h3 className="text-2xl font-bold text-white mb-2">{admiral.name}</h3><div className="px-3 py-1 bg-blue-500/20 border border-blue-500/40 rounded text-xs text-blue-300 font-bold mb-6">{admiral.trait.name}</div><p className="text-sm text-slate-400 mb-6 max-w-xs">{admiral.trait.desc}</p><button onClick={fireAdmiral} className="px-6 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-bold transition-all">DISMISS</button> </> ) : ( <div className="text-slate-500 flex flex-col items-center gap-4"><UserCheck size={48} className="opacity-20"/><span className="font-mono text-xs uppercase tracking-widest">NO OFFICER ON DECK</span></div> )}
                                    </HoloFrame>
                                    <HoloFrame title="ACADEMY RECRUITMENT">
                                        {admiralOffer ? ( <div className="flex flex-col h-full"><div className="flex items-center gap-4 mb-6 p-4 bg-fuchsia-900/10 border border-fuchsia-500/20 rounded"><Medal size={32} className="text-fuchsia-400"/><div><div className="text-lg font-bold text-white">{admiralOffer.name}</div><div className="text-xs text-fuchsia-400 font-bold">{admiralOffer.trait.name}</div></div></div><div className="flex-1 text-sm text-slate-300 p-4 border border-white/5 bg-black/20 mb-6">{admiralOffer.trait.desc}</div><div className="flex gap-4"><button onClick={hireAdmiral} disabled={!!admiral || resources.research < admiralOffer.cost} className={`flex-1 py-3 text-xs font-bold border transition-all ${!admiral && resources.research >= admiralOffer.cost ? 'bg-fuchsia-600/20 border-fuchsia-500/50 text-fuchsia-300 hover:bg-fuchsia-600 hover:text-white' : 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed border border-white/5'}`}>{admiral ? 'COMMAND FILLED' : `RECRUIT (${admiralOffer.cost} RP)`}</button><button onClick={generateAdmiralOffer} className="px-4 bg-slate-800 border border-slate-600 hover:border-white text-white"><RefreshCcw size={16}/></button></div></div> ) : <span className="text-slate-500">Connecting...</span>}
                                    </HoloFrame>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Research, Galaxy, Market views kept as is (shortened for response limits, but fully functional in prev logic) */}
                    {activeView === 'research' && ( <div className="w-full h-full overflow-auto custom-scrollbar relative tech-tree-bg rounded border border-white/5 bg-[#020617] p-8"><svg className="absolute inset-0 w-full h-full pointer-events-none" style={{minHeight:'1000px'}}>{Object.values(TECH_TREE).map(t => t.req ? <path key={t.id} d={`M ${TECH_TREE[t.req].col*250+120} ${TECH_TREE[t.req].row*150+50+40} C ${TECH_TREE[t.req].col*250+120} ${TECH_TREE[t.req].row*150+100}, ${t.col*250+120} ${t.row*150}, ${t.col*250+120} ${t.row*150+50-40}`} fill="none" stroke={techs.includes(t.id) ? '#c084fc' : techs.includes(t.req) ? '#475569' : '#1e293b'} strokeWidth="2" /> : null)}</svg><div className="relative z-10 grid grid-cols-3 gap-x-20 gap-y-24 w-[800px]">{Object.values(TECH_TREE).map(tech => { const unlocked = techs.includes(tech.id); const available = !tech.req || techs.includes(tech.req); const canBuy = resources.research >= tech.cost; if (tech.req && !techs.includes(tech.req)) return null; return ( <div key={tech.id} style={{ gridColumnStart: tech.col + 1, gridRowStart: tech.row + 2 }} className={`w-60 p-5 rounded-2xl border transition-all duration-300 relative group backdrop-blur-md ${unlocked ? 'bg-slate-900/80 border-fuchsia-500/50 shadow-[0_0_25px_-5px_rgba(192,132,252,0.3)]' : available ? (canBuy ? 'bg-slate-900/60 border-slate-500 hover:border-white cursor-pointer hover:shadow-lg' : 'bg-slate-950/60 border-slate-800 opacity-80') : 'bg-slate-950/40 border-slate-900 opacity-40 grayscale'}`} onClick={() => available && !unlocked && canBuy ? researchTech(tech.id) : null}> <div className="flex justify-between items-start mb-3"> <div className={`p-2.5 rounded-xl ${tech.type === 'mil' ? 'bg-red-950/50 text-red-400 ring-1 ring-red-500/20' : tech.type === 'ind' ? 'bg-emerald-950/50 text-emerald-400 ring-1 ring-emerald-500/20' : 'bg-fuchsia-950/50 text-fuchsia-400 ring-1 ring-fuchsia-500/20'}`}><tech.icon size={20}/></div> {unlocked && <div className="text-fuchsia-400 drop-shadow-[0_0_5px_rgba(232,121,249,0.8)]"><Target size={18}/></div>} </div> <h4 className={`font-bold text-sm mb-2 ${unlocked ? 'text-white' : 'text-slate-300'}`}>{tech.name}</h4> <p className="text-[10px] text-slate-500 leading-relaxed mb-3 h-8">{tech.desc}</p> {!unlocked && (<div className={`text-xs font-bold text-right py-1 px-2 rounded-lg bg-black/20 ${canBuy && available ? 'text-fuchsia-400' : 'text-slate-600'}`}>{formatNumber(tech.cost)} RP</div>)} </div> ); })} </div></div>)}
                    {activeView === 'galaxy' && ( <div className="grid grid-cols-4 gap-4 animate-in fade-in zoom-in duration-300"> {galaxy.map(sys => ( <button key={sys.id} onClick={() => setSelectedPlanetId(sys.id)} className={`relative h-32 bg-slate-900 border ${sys.conquered ? 'border-emerald-500/50' : 'border-white/10'} hover:border-cyan-400 transition-all overflow-hidden group`}> <div className={`absolute -right-4 -top-4 w-20 h-20 rounded-full opacity-30 blur-xl ${sys.scanned ? sys.type.color : 'bg-slate-800'}`}></div> <div className="absolute inset-0 p-4 flex flex-col items-start justify-between z-10"> <div className="flex justify-between w-full"> <div className={`p-1.5 border rounded ${sys.scanned ? 'border-white/20 bg-black/40 text-white' : 'border-slate-800 text-slate-600'}`}>{sys.conquered ? <Trophy size={14}/> : sys.scanned ? <Globe size={14}/> : <Lock size={14}/>}</div> {sys.specialization && ( <div className="flex items-center gap-1 px-2 py-0.5 bg-cyan-500/20 rounded border border-cyan-500/30 text-[9px] text-cyan-300 font-bold uppercase"> {COLONY_TYPES[sys.specialization].name.split(' ')[0]} </div> )} {sys.artifact && sys.scanned && <Sparkles size={14} className="text-fuchsia-400 animate-pulse"/>} </div> <div> <div className="text-xs font-bold text-white text-left truncate w-full">{sys.name}</div> <div className="text-[9px] text-slate-500 text-left flex items-center gap-2"> {sys.scanned && STAR_CLASSES[sys.starType] && ( <span className={`w-2 h-2 rounded-full ${STAR_CLASSES[sys.starType].bg} ${STAR_CLASSES[sys.starType].shadow}`}></span> )} {sys.scanned ? `${STAR_CLASSES[sys.starType]?.name || 'Unknown'} System` : 'Unknown Class'} </div> </div> </div> {!sys.scanned && scanState?.planetIndex === sys.id && <div className="absolute bottom-0 left-0 h-1 bg-cyan-500 shadow-[0_0_10px_cyan]" style={{width: `${scanState.progress}%`}}></div>} </button> ))} </div>)}
                    {activeView === 'market' && ( <div className="max-w-5xl mx-auto animate-in fade-in duration-500"> <HoloFrame color="border-cyan-500/50" className="flex justify-between items-center bg-cyan-950/10 mb-8"> <div className="flex items-center gap-4"> <div className="p-3 bg-cyan-500/10 border border-cyan-500/30 rounded text-cyan-400"><BarChart3 size={28}/></div> <div> <h2 className="text-2xl font-bold text-white uppercase tracking-widest">Galactic Exchange</h2> <div className="flex items-center gap-4 mt-1"> <span className="text-xs font-mono text-cyan-300">MERCHANT LEVEL: {marketLevel}</span> <span className="text-slate-600">|</span> <span className="text-xs font-mono text-emerald-400">TAX RATE: {(Math.max(0.05, 0.20 - (marketLevel * 0.01)) * 100).toFixed(1)}%</span> </div> </div> </div> <div className="flex gap-2"> <button onClick={() => setMarketTab('exchange')} className={`px-6 py-2 text-[10px] font-bold uppercase tracking-widest border transition-all ${marketTab === 'exchange' ? 'bg-cyan-500 text-white border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.5)]' : 'bg-slate-900 border-slate-700 text-slate-500 hover:text-white'}`}>Resources</button> <button onClick={() => setMarketTab('black_market')} className={`px-6 py-2 text-[10px] font-bold uppercase tracking-widest border transition-all ${marketTab === 'black_market' ? 'bg-fuchsia-600 text-white border-fuchsia-500 shadow-[0_0_15px_rgba(217,70,239,0.5)]' : 'bg-slate-900 border-slate-700 text-slate-500 hover:text-white'}`}>Black Market</button> </div> </HoloFrame> {marketTab === 'exchange' && ( <div className="grid grid-cols-2 gap-8"> <HoloFrame color="border-yellow-500/30" className="flex flex-col p-6 bg-slate-950/50 hover:bg-white/5 transition-all"> <div className="flex justify-between items-start mb-6"> <div className="flex items-center gap-4"> <div className="p-3 bg-yellow-500/10 rounded-xl border border-yellow-500/30 text-yellow-400"><Zap size={32}/></div> <div> <h3 className="text-xl font-bold text-white">Energy Futures</h3> <div className="text-xs text-slate-400 font-mono flex gap-2 mt-1"> <span>PRICE: {marketPrices.energy.toFixed(2)} CR</span> <span className={marketPrices.energy > 0.5 ? 'text-emerald-400' : 'text-red-400'}>{marketPrices.energy > 0.5 ? '+' : ''}{((marketPrices.energy - 0.5)/0.5 * 100).toFixed(1)}%</span> </div> </div> </div> <TrendingUp className={marketPrices.energy > 0.5 ? 'text-emerald-500' : 'text-red-500'}/> </div> <div className="h-24 flex items-end gap-1 mb-6 border-b border-l border-white/10 p-2"> {priceHistory.energy.map((p, i) => ( <div key={i} className="flex-1 bg-yellow-500/50 hover:bg-yellow-400 transition-all" style={{height: `${Math.min(100, p * 100)}%`}}></div> ))} </div> <div className="grid grid-cols-2 gap-4 mt-auto"> <button onClick={() => marketTransaction('buy', 'energy', 100)} disabled={resources.credits < 100 * marketPrices.energy * 1.2} className="py-3 bg-emerald-600/20 hover:bg-emerald-600 hover:text-white text-emerald-400 border border-emerald-500/50 rounded font-bold text-xs transition-all">BUY 100</button> <button onClick={() => marketTransaction('sell', 'energy', 100)} disabled={resources.energy < 100} className="py-3 bg-red-600/20 hover:bg-red-600 hover:text-white text-red-400 border border-red-500/50 rounded font-bold text-xs transition-all">SELL 100</button> </div> </HoloFrame> <HoloFrame color="border-emerald-500/30" className="flex flex-col p-6 bg-slate-950/50 hover:bg-white/5 transition-all"> <div className="flex justify-between items-start mb-6"> <div className="flex items-center gap-4"> <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/30 text-emerald-400"><Pickaxe size={32}/></div> <div> <h3 className="text-xl font-bold text-white">Mineral Stocks</h3> <div className="text-xs text-slate-400 font-mono flex gap-2 mt-1"> <span>PRICE: {marketPrices.minerals.toFixed(2)} CR</span> <span className={marketPrices.minerals > 0.8 ? 'text-emerald-400' : 'text-red-400'}>{marketPrices.minerals > 0.8 ? '+' : ''}{((marketPrices.minerals - 0.8)/0.8 * 100).toFixed(1)}%</span> </div> </div> </div> <TrendingUp className={marketPrices.minerals > 0.8 ? 'text-emerald-500' : 'text-red-500'}/> </div> <div className="h-24 flex items-end gap-1 mb-6 border-b border-l border-white/10 p-2"> {priceHistory.minerals.map((p, i) => ( <div key={i} className="flex-1 bg-emerald-500/50 hover:bg-emerald-400 transition-all" style={{height: `${Math.min(100, p * 100)}%`}}></div> ))} </div> <div className="grid grid-cols-2 gap-4 mt-auto"> <button onClick={() => marketTransaction('buy', 'minerals', 100)} disabled={resources.credits < 100 * marketPrices.minerals * 1.2} className="py-3 bg-emerald-600/20 hover:bg-emerald-600 hover:text-white text-emerald-400 border border-emerald-500/50 rounded font-bold text-xs transition-all">BUY 100</button> <button onClick={() => marketTransaction('sell', 'minerals', 100)} disabled={resources.minerals < 100} className="py-3 bg-red-600/20 hover:bg-red-600 hover:text-white text-red-400 border border-red-500/50 rounded font-bold text-xs transition-all">SELL 100</button> </div> </HoloFrame> </div> )} {marketTab === 'black_market' && ( <div className="grid grid-cols-2 gap-6"> {BLACK_MARKET_ITEMS.map(item => ( <HoloFrame key={item.id} color="border-fuchsia-500/30" className="group hover:bg-fuchsia-900/10 transition-colors"> <div className="flex justify-between items-start mb-4"> <div className="flex items-center gap-4"> <div className="p-3 bg-fuchsia-900/20 text-fuchsia-400 rounded-lg border border-fuchsia-500/30 group-hover:scale-110 transition-transform"> <item.icon size={24}/> </div> <div> <h4 className="font-bold text-white">{item.name}</h4> <p className="text-xs text-fuchsia-300/70">{item.type.toUpperCase()}</p> </div> </div> <Ghost size={16} className="text-fuchsia-600"/> </div> <p className="text-xs text-slate-400 mb-6 h-8 bg-black/20 p-2 rounded border border-white/5">{item.desc}</p> <button onClick={() => buyBlackMarket(item)} disabled={resources.credits < item.cost} className={`w-full py-3 text-xs font-bold uppercase tracking-widest border transition-all rounded-lg ${resources.credits >= item.cost ? 'bg-fuchsia-600/20 border-fuchsia-500/50 text-fuchsia-300 hover:bg-fuchsia-600 hover:text-white' : 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'}`} > PURCHASE ({formatNumber(item.cost)} CR) </button> </HoloFrame> ))} </div> )} </div>)}
                </main>

                {/* RIGHT SYSTEM MONITOR */}
                <aside className="w-80 bg-[#020617]/95 border-l border-white/5 flex flex-col shrink-0 z-20 backdrop-blur-md">
                    <div className="p-4 border-b border-white/5 bg-black/20">
                        <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2"><Crosshair size={12}/> System Monitor</h3>
                        {combatState ? (
                            <HoloFrame color="border-red-500/50" className="space-y-4 bg-red-950/10">
                                <div className="flex justify-between items-center"><span className="text-[10px] font-bold text-red-400 animate-pulse">COMBAT ACTIVE</span><Swords size={14} className="text-red-400"/></div>
                                <div><div className="flex justify-between text-[10px] mb-1 text-emerald-400"><span>FRIENDLY</span><span>{Math.ceil(combatState.playerHp)} HP</span></div><div className="h-1 bg-slate-900 overflow-hidden"><div className="h-full bg-emerald-500" style={{width: `${(combatState.playerHp/combatState.maxPlayerHp)*100}%`}}></div></div></div>
                                <div><div className="flex justify-between text-[10px] mb-1 text-red-400"><span>HOSTILE</span><span>{Math.ceil(combatState.enemyHp)} HP</span></div><div className="h-1 bg-slate-900 overflow-hidden"><div className="h-full bg-red-500" style={{width: `${(combatState.enemyHp/combatState.maxEnemyHp)*100}%`}}></div></div></div>
                            </HoloFrame>
                        ) : (
                            <div className="h-32 flex flex-col items-center justify-center text-slate-700 border border-slate-800 rounded bg-slate-900/50"><Globe size={32} className="opacity-20 mb-2"/><span className="text-[10px]">NO ACTIVE TARGETS</span></div>
                        )}
                    </div>
                    <div className="flex-1 flex flex-col overflow-hidden bg-black/40">
                        <div className="p-2 bg-slate-900/80 border-b border-white/5 text-[10px] font-bold text-slate-500 uppercase tracking-widest px-4">Alert Feed</div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-3 font-mono custom-scrollbar">
                            {notifications.map(n => (
                                <NotificationCard key={n.id} notification={n} />
                            ))}
                        </div>
                    </div>
                </aside>

                {/* MODALS */}
                {/* Planet Inspector */}
                {selectedPlanet && (
                    <div 
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-8 animate-in fade-in duration-200"
                        onClick={() => setSelectedPlanetId(null)}
                    >
                        <div onClick={e => e.stopPropagation()} className="w-full max-w-xl">
                            <HoloFrame className="bg-slate-900" title={`SECTOR ${selectedPlanet.id}`}>
                                <button 
                                    onClick={() => setSelectedPlanetId(null)} 
                                    className="absolute top-4 right-4 text-white z-50 bg-black/50 hover:bg-white/20 p-2 rounded-full transition-colors"
                                >
                                    <X size={20}/>
                                </button>
                                <div className="flex items-end h-40 bg-gradient-to-t from-slate-900 to-slate-800 p-8 relative overflow-hidden mb-6 border-b border-white/10">
                                    <div className={`absolute inset-0 opacity-30 ${selectedPlanet.type.color}`}></div>
                                    <div className="relative z-10 flex gap-6 items-end">
                                        {selectedPlanet.scanned && (
                                           <div className={`w-20 h-20 rounded-full ${STAR_CLASSES[selectedPlanet.starType].bg} ${STAR_CLASSES[selectedPlanet.starType].shadow} animate-pulse`}></div>
                                        )}
                                        <div>
                                            <h2 className="text-4xl font-bold text-white">{selectedPlanet.name}</h2>
                                            <p className="text-xs text-cyan-400 uppercase tracking-widest mt-2">{selectedPlanet.scanned ? `${selectedPlanet.type.type} CLASS` : 'UNKNOWN SYSTEM'}</p>
                                        </div>
                                    </div>
                                </div>
                                
                                {selectedPlanet.scanned ? (
                                    <div className="space-y-6">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="p-4 border border-white/10 bg-white/5 rounded"><div className="text-[10px] text-slate-500 uppercase">Strategic Value</div><div className="text-cyan-400 font-bold">{selectedPlanet.type.bonus}</div></div>
                                            <div className="p-4 border border-white/10 bg-white/5 rounded"><div className="text-[10px] text-slate-500 uppercase">Threat Level</div><div className="text-red-400 font-mono">{selectedPlanet.conquered ? 'PACIFIED' : selectedPlanet.enemyFleetPower}</div></div>
                                        </div>

                                        {/* Colony Management Tab */}
                                        {selectedPlanet.conquered && (
                                            <div className="p-4 border border-emerald-500/20 bg-emerald-950/10 rounded-xl">
                                                <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-widest mb-4 border-b border-emerald-500/20 pb-2">Colony Command</h3>
                                                
                                                {selectedPlanet.specialization ? (
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-3">
                                                            <div className="p-2 bg-emerald-900/50 rounded text-emerald-400 border border-emerald-500/30">
                                                                {React.createElement(COLONY_TYPES[selectedPlanet.specialization].icon, {size:20})}
                                                            </div>
                                                            <div>
                                                                <div className="font-bold text-white">{COLONY_TYPES[selectedPlanet.specialization].name}</div>
                                                                <div className="text-xs text-slate-400">{COLONY_TYPES[selectedPlanet.specialization].desc}</div>
                                                            </div>
                                                        </div>
                                                        <div className="text-xs font-bold text-emerald-500 border border-emerald-500/30 px-2 py-1 rounded">ACTIVE</div>
                                                    </div>
                                                ) : (
                                                    <div className="space-y-3">
                                                        <p className="text-xs text-slate-400 mb-2">Select specialization protocol:</p>
                                                        <div className="grid grid-cols-2 gap-2">
                                                            {Object.entries(COLONY_TYPES).map(([key, type]) => (
                                                                <button 
                                                                    key={key} 
                                                                    onClick={() => specializePlanet(selectedPlanet.id, key)}
                                                                    className="p-2 border border-slate-700 hover:border-emerald-500 bg-slate-900 hover:bg-emerald-950/30 rounded text-left transition-all group"
                                                                >
                                                                    <div className="flex items-center gap-2 mb-1 text-slate-300 group-hover:text-emerald-400">
                                                                        <type.icon size={14}/>
                                                                        <span className="text-xs font-bold">{type.name}</span>
                                                                    </div>
                                                                    <div className="text-[9px] text-slate-500 group-hover:text-slate-400">{type.desc}</div>
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        <div className="flex gap-2 mt-4">
                                            {!selectedPlanet.conquered && !combatState && <button onClick={() => { startCombat(selectedPlanet.id); setSelectedPlanetId(null); }} className="flex-1 py-4 bg-red-600/20 border border-red-500 hover:bg-red-600 hover:text-white text-red-400 font-bold uppercase tracking-widest text-xs transition-all rounded-lg">INITIATE CONQUEST</button>}
                                            {selectedPlanet.conquered && <button onClick={() => upgradePlanet(selectedPlanet.id)} className="flex-1 py-4 bg-emerald-600/20 border border-emerald-500 hover:bg-emerald-600 hover:text-white text-emerald-400 font-bold uppercase tracking-widest text-xs transition-all rounded-lg flex justify-center items-center gap-2"><ArrowUpCircle size={16}/> UPGRADE SECTOR ({formatNumber(500 * selectedPlanet.level)} M/E)</button>}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center py-8">
                                        {scanState?.planetIndex === selectedPlanet.id ? <div className="text-cyan-400 font-mono animate-pulse">SCANNING IN PROGRESS...</div> : <button onClick={() => scanPlanet(selectedPlanet.id)} className="px-8 py-3 bg-cyan-600/20 border border-cyan-500 text-cyan-400 hover:bg-cyan-600 hover:text-white font-bold uppercase tracking-widest text-xs transition-all">SCAN SYSTEM (50 E)</button>}
                                    </div>
                                )}
                            </HoloFrame>
                        </div>
                    </div>
                )}

                {/* Admin Console */}
                {showAdmin && (
                    <div className="absolute inset-0 bg-black/90 backdrop-blur-xl z-50 flex items-center justify-center font-mono" onClick={() => setShowAdmin(false)}>
                        <div className="w-full max-w-3xl border border-green-500/50 bg-black p-2 rounded shadow-[0_0_50px_rgba(34,197,94,0.1)] relative" onClick={e => e.stopPropagation()}>
                            <button onClick={() => setShowAdmin(false)} className="absolute top-4 right-4 text-green-700 hover:text-green-500"><X/></button>
                            <div className="p-6">
                                <h2 className="text-green-500 text-xl font-bold mb-6 border-b border-green-900 pb-2">Root Access Terminal_</h2>
                                {!isAdminUnlocked ? (
                                    <div className="flex gap-4">
                                        <input type="password" value={adminCode} onChange={(e) => setAdminCode(e.target.value)} className="bg-green-900/10 border border-green-800 text-green-500 p-2 outline-none flex-1 font-mono" placeholder="ENTER_AUTH_CODE" />
                                        <button onClick={verifyAdmin} className="bg-green-900/20 border border-green-500 text-green-500 px-6 hover:bg-green-500 hover:text-black transition-colors font-bold">LOGIN</button>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="col-span-2 text-xs text-green-800 mb-2">:: RESOURCE INJECTION PROTOCOLS</div>
                                        <button onClick={() => adminAddRes('energy', 10000)} className="border border-green-800 text-green-600 p-2 text-xs hover:bg-green-900/20 text-left px-4">ADD 10K ENERGY</button>
                                        <button onClick={() => adminAddRes('minerals', 10000)} className="border border-green-800 text-green-600 p-2 text-xs hover:bg-green-900/20 text-left px-4">ADD 10K MINERALS</button>
                                        <button onClick={() => adminAddRes('research', 10000)} className="border border-green-800 text-green-600 p-2 text-xs hover:bg-green-900/20 text-left px-4">ADD 10K DATA</button>
                                        <button onClick={() => adminAddRes('credits', 10000)} className="border border-green-800 text-green-600 p-2 text-xs hover:bg-green-900/20 text-left px-4">ADD 10K CREDITS</button>
                                        <button onClick={adminMaxPop} className="border border-green-800 text-green-600 p-2 text-xs hover:bg-green-900/20 text-left px-4">MAX POPULATION</button>
                                        
                                        <div className="col-span-2 text-xs text-green-800 mb-2 mt-4">:: WORLD STATE OVERRIDE</div>
                                        <button onClick={adminUnlockTech} className="border border-green-800 text-green-600 p-2 text-xs hover:bg-green-900/20 text-left px-4">UNLOCK ALL TECH</button>
                                        <button onClick={adminScanGalaxy} className="border border-green-800 text-green-600 p-2 text-xs hover:bg-green-900/20 text-left px-4">REVEAL GALAXY MAP</button>
                                        <button onClick={adminTimeWarp} className="border border-green-800 text-green-600 p-2 text-xs hover:bg-green-900/20 text-left px-4">WARP TIME (1HR)</button>
                                        <button onClick={adminGetArtifact} className="border border-green-800 text-green-600 p-2 text-xs hover:bg-green-900/20 text-left px-4">SPAWN ARTIFACT</button>

                                        <div className="col-span-2 text-xs text-green-800 mb-2 mt-4">:: MILITARY INTERVENTION</div>
                                        <button onClick={adminSpawnFleet} className="border border-green-800 text-green-600 p-2 text-xs hover:bg-green-900/20 text-left px-4">SPAWN BATTLEGROUP</button>
                                        <button onClick={adminInstantWinCombat} className="border border-green-800 text-green-600 p-2 text-xs hover:bg-green-900/20 text-left px-4">ORBITAL STRIKE (KILL ENEMY)</button>
                                        <button onClick={adminTriggerWin} className="col-span-2 border border-green-500 text-green-400 p-3 text-xs hover:bg-green-500 hover:text-black font-bold text-center mt-2">CONSTRUCT ASCENSION GATE (WIN)</button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    </div>
  );
}