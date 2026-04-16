import React, { useState, useEffect, useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, BarChart, Bar, ReferenceLine
} from 'recharts';
import {
  Dumbbell, Activity, TrendingUp, Calendar, User, Plus, Check, X,
  Trash2, ChevronRight, ChevronLeft, Heart, Bike, Timer, Target,
  Settings, Zap, Flame, LineChart as LineIcon, Scale, Edit3,
  ChevronDown, Footprints, Pause, Apple, Droplet, AlertTriangle,
  Info, Pill, Search
} from 'lucide-react';

// ============================================================
// CONFIG
// ============================================================

const ATHLETES = {
  diego: {
    id: 'diego',
    name: 'Diego',
    accent: 'cyan',
    color: '#22d3ee',
    colorSoft: 'rgba(34, 211, 238, 0.12)',
    colorBorder: 'rgba(34, 211, 238, 0.35)',
  },
  emanuele: {
    id: 'emanuele',
    name: 'Emanuele',
    accent: 'amber',
    color: '#fbbf24',
    colorSoft: 'rgba(251, 191, 36, 0.12)',
    colorBorder: 'rgba(251, 191, 36, 0.35)',
  },
};

const DAY_TYPES = {
  push:        { label: 'Push',      short: 'PSH', icon: Dumbbell,  hue: '#f472b6', kind: 'lift' },
  pull:        { label: 'Pull',      short: 'PUL', icon: Dumbbell,  hue: '#a78bfa', kind: 'lift' },
  legs:        { label: 'Legs',      short: 'LEG', icon: Dumbbell,  hue: '#34d399', kind: 'lift' },
  upper:       { label: 'Upper',     short: 'UPP', icon: Dumbbell,  hue: '#60a5fa', kind: 'lift' },
  'cardio-run':  { label: 'Easy Run',  short: 'RUN', icon: Footprints, hue: '#fb923c', kind: 'cardio' },
  'cardio-bike': { label: 'Cycling',   short: 'BIKE',icon: Bike,       hue: '#facc15', kind: 'cardio' },
  rest:        { label: 'Rest',      short: 'OFF', icon: Pause,     hue: '#71717a', kind: 'rest' },
};

const DEFAULT_SCHEDULE = [
  { day: 'Mon', type: 'push' },
  { day: 'Tue', type: 'cardio-run' },
  { day: 'Wed', type: 'pull' },
  { day: 'Thu', type: 'legs' },
  { day: 'Fri', type: 'cardio-bike' },
  { day: 'Sat', type: 'upper' },
  { day: 'Sun', type: 'rest' },
];

const DEFAULT_EXERCISES = {
  push: [
    { id: 'p1', name: 'Barbell Bench Press (15°)',      sets: 4, reps: '6–8'   },
    { id: 'p2', name: 'Incline Dumbbell Press',         sets: 3, reps: '8–10'  },
    { id: 'p3', name: 'Seated Dumbbell Shoulder Press', sets: 3, reps: '8–10'  },
    { id: 'p4', name: 'Machine Pec Fly',                sets: 3, reps: '10–12' },
    { id: 'p5', name: 'Dumbbell Lateral Raise',         sets: 4, reps: '12–15' },
    { id: 'p6', name: 'Cable Tricep Pushdown',          sets: 3, reps: '10–12' },
    { id: 'p7', name: 'Overhead Tricep Extension',      sets: 3, reps: '10–12' },
  ],
  pull: [
    { id: 'pl1', name: 'Pull-ups (or Lat Pulldown)',    sets: 4, reps: '6–10'  },
    { id: 'pl2', name: 'Barbell Row',                   sets: 4, reps: '8'     },
    { id: 'pl3', name: 'Chest-Supported Row',           sets: 3, reps: '10–12' },
    { id: 'pl4', name: 'Rear Delt Fly',                 sets: 4, reps: '15–20' },
    { id: 'pl5', name: 'Barbell Curl',                  sets: 3, reps: '8–10'  },
    { id: 'pl6', name: 'Incline Dumbbell Curl',         sets: 3, reps: '10–12' },
    { id: 'pl7', name: 'Hammer Curl (optional, 1 drop)',sets: 2, reps: '10–12' },
  ],
  legs: [
    { id: 'l1', name: 'Back Squat',                     sets: 4, reps: '6–8'   },
    { id: 'l2', name: 'Romanian Deadlift',              sets: 3, reps: '8–10'  },
    { id: 'l3', name: 'Leg Press',                      sets: 3, reps: '10–12' },
    { id: 'l4', name: 'Bulgarian Split Squat',          sets: 3, reps: '8–10 ea.' },
    { id: 'l5', name: 'Lying Leg Curl',                 sets: 3, reps: '10–12' },
    { id: 'l6', name: 'Leg Extension',                  sets: 3, reps: '12–15' },
    { id: 'l7', name: 'Standing Calf Raise',            sets: 4, reps: '10–15' },
    { id: 'l8', name: 'Hanging Leg Raise (abs)',        sets: 3, reps: '10–12' },
    { id: 'l9', name: 'Cable Crunch (abs)',             sets: 3, reps: '12–15' },
  ],
  upper: [
    { id: 'u1', name: 'Incline Dumbbell Bench Press',       sets: 3, reps: '8'     },
    { id: 'u2', name: 'Lat Pulldown',                       sets: 4, reps: '10'    },
    { id: 'u3', name: 'Seated Cable Row',                   sets: 3, reps: '8–10'  },
    { id: 'u4', name: 'Seated Shoulder Press',              sets: 3, reps: '8'     },
    { id: 'u5', name: 'Dumbbell Lateral Raise',             sets: 4, reps: '12'    },
    { id: 'u6', name: 'Face Pull',                          sets: 3, reps: '15'    },
    { id: 'u7', name: 'Tricep Pushdown (last set drop)',    sets: 3, reps: '10'    },
    { id: 'u8', name: 'Cable Bicep Curl (last set drop)',   sets: 3, reps: '10'    },
  ],
};

const PROGRAM_WEEKS = 13; // 3 months
const CONFIG_VERSION = 3;

// ============================================================
// ATHLETE PROFILES & MACRO TARGETS
// Scientific basis:
//  - Katch-McArdle BMR (uses lean mass, more accurate for trained individuals)
//  - Activity factor 1.55 (moderate: 4 lifts + 2 easy cardio + general daily movement)
//  - Protein 2.2–2.4 g/kg BW — preserves muscle in deficit (ISSN 2017, Helms 2014)
//  - Fat 0.8–0.9 g/kg BW — sufficient for endocrine function (>0.5 g/kg floor)
//  - Deficit calibrated so weekly loss ≤ 0.7% BW (Helms) to avoid muscle loss
//  - Conversion: 1 kg body fat ≈ 7700 kcal
// ============================================================

const DEFAULT_PROFILES = {
  diego: {
    heightCm: 182,
    startWeightKg: 82,
    startBF: 15,
    goalBF: 12,
    lbm: 69.7,          // 82 × (1 - 0.15)
    targetWeightKg: 79.2,// LBM / (1 - goalBF)
    targetLossKgPerWeek: 0.22, // ~0.27% BW/wk — conservative, muscle-first
    bmr: 1876,          // Katch-McArdle
    tdee: 2910,
    targets: { kcal: 2700, protein: 180, carbs: 328, fat: 74 },
    note: 'Soft cut. Priority: preserve & slightly build muscle. Can recomp given training age & 15% starting BF.',
  },
  emanuele: {
    heightCm: 179,
    startWeightKg: 83,
    startBF: 19,
    goalBF: 12,
    lbm: 67.2,
    targetWeightKg: 76.4,
    targetLossKgPerWeek: 0.51, // ~0.6% BW/wk — upper edge of safe, requires high protein
    bmr: 1821,
    tdee: 2823,
    targets: { kcal: 2300, protein: 199, carbs: 227, fat: 66 },
    note: 'Moderate cut. Higher protein (2.4 g/kg) to compensate larger deficit & preserve LBM.',
  },
};

// ============================================================
// FOOD DATABASE — per 100g raw/cooked as labeled
// Sourced from USDA FoodData Central + CREA Italian food tables
// ============================================================

const FOOD_DATABASE = [
  // Proteins
  { id: 'chicken_breast', name: 'Chicken Breast (cooked)', cat: 'protein', p: 31,  c: 0,    f: 3.6 },
  { id: 'turkey_breast',  name: 'Turkey Breast (cooked)',  cat: 'protein', p: 30,  c: 0,    f: 1.7 },
  { id: 'salmon',         name: 'Salmon (cooked)',          cat: 'protein', p: 25,  c: 0,    f: 13  },
  { id: 'tuna_can',       name: 'Tuna in Water (canned)',   cat: 'protein', p: 24,  c: 0,    f: 1   },
  { id: 'cod',            name: 'Cod (cooked)',             cat: 'protein', p: 23,  c: 0,    f: 0.9 },
  { id: 'beef_lean',      name: 'Lean Beef 5% (cooked)',    cat: 'protein', p: 26,  c: 0,    f: 6   },
  { id: 'pork_loin',      name: 'Pork Loin (cooked)',       cat: 'protein', p: 27,  c: 0,    f: 7   },
  { id: 'bresaola',       name: 'Bresaola',                 cat: 'protein', p: 32,  c: 0.5,  f: 2   },
  { id: 'eggs',           name: 'Whole Eggs',               cat: 'protein', p: 13,  c: 1.1,  f: 10  },
  { id: 'egg_whites',     name: 'Egg Whites',               cat: 'protein', p: 11,  c: 0.7,  f: 0.2 },
  { id: 'greek_yogurt_0', name: 'Greek Yogurt 0%',          cat: 'protein', p: 10,  c: 4,    f: 0.4 },
  { id: 'cottage_cheese', name: 'Cottage Cheese (light)',   cat: 'protein', p: 12,  c: 3,    f: 2   },
  { id: 'skyr',           name: 'Skyr',                     cat: 'protein', p: 11,  c: 4,    f: 0.2 },
  { id: 'mozzarella_lt',  name: 'Mozzarella (light)',       cat: 'protein', p: 20,  c: 2,    f: 12  },
  { id: 'parmigiano',     name: 'Parmigiano Reggiano',      cat: 'protein', p: 33,  c: 0,    f: 28  },
  { id: 'ricotta',        name: 'Ricotta (light)',          cat: 'protein', p: 11,  c: 3,    f: 8   },
  { id: 'whey',           name: 'Whey Protein (1 scoop=30g)',cat: 'protein',p: 75,  c: 8,    f: 5   },
  { id: 'tofu',           name: 'Tofu',                     cat: 'protein', p: 8,   c: 2,    f: 4.8 },
  // Carbs
  { id: 'rice_white',     name: 'White Rice (cooked)',      cat: 'carb',    p: 2.7, c: 28,   f: 0.3 },
  { id: 'rice_basmati',   name: 'Basmati (cooked)',         cat: 'carb',    p: 3.5, c: 25,   f: 0.5 },
  { id: 'pasta_cooked',   name: 'Pasta (cooked)',           cat: 'carb',    p: 5,   c: 30,   f: 1.1 },
  { id: 'bread_whole',    name: 'Whole Wheat Bread',        cat: 'carb',    p: 13,  c: 41,   f: 4.2 },
  { id: 'bread_white',    name: 'White Bread',              cat: 'carb',    p: 9,   c: 49,   f: 3.2 },
  { id: 'oats_dry',       name: 'Oats (dry)',               cat: 'carb',    p: 13,  c: 67,   f: 7   },
  { id: 'sweet_potato',   name: 'Sweet Potato (cooked)',    cat: 'carb',    p: 2,   c: 20,   f: 0.1 },
  { id: 'potato',         name: 'Potato (cooked)',          cat: 'carb',    p: 2,   c: 17,   f: 0.1 },
  { id: 'quinoa',         name: 'Quinoa (cooked)',          cat: 'carb',    p: 4.4, c: 21,   f: 1.9 },
  { id: 'banana',         name: 'Banana',                   cat: 'carb',    p: 1.1, c: 23,   f: 0.3 },
  { id: 'apple',          name: 'Apple',                    cat: 'carb',    p: 0.3, c: 14,   f: 0.2 },
  { id: 'berries',        name: 'Mixed Berries',            cat: 'carb',    p: 1,   c: 12,   f: 0.3 },
  { id: 'honey',          name: 'Honey',                    cat: 'carb',    p: 0.3, c: 82,   f: 0   },
  // Fats
  { id: 'olive_oil',      name: 'Olive Oil',                cat: 'fat',     p: 0,   c: 0,    f: 100 },
  { id: 'almonds',        name: 'Almonds',                  cat: 'fat',     p: 21,  c: 22,   f: 49  },
  { id: 'walnuts',        name: 'Walnuts',                  cat: 'fat',     p: 15,  c: 14,   f: 65  },
  { id: 'peanut_butter',  name: 'Peanut Butter',            cat: 'fat',     p: 25,  c: 20,   f: 50  },
  { id: 'avocado',        name: 'Avocado',                  cat: 'fat',     p: 2,   c: 9,    f: 15  },
  { id: 'dark_choc_85',   name: 'Dark Chocolate 85%',       cat: 'fat',     p: 10,  c: 23,   f: 46  },
  // Veg / fibre
  { id: 'broccoli',       name: 'Broccoli (cooked)',        cat: 'veg',     p: 2.8, c: 7,    f: 0.4 },
  { id: 'spinach',        name: 'Spinach',                  cat: 'veg',     p: 2.9, c: 3.6,  f: 0.4 },
  { id: 'tomato',         name: 'Tomato',                   cat: 'veg',     p: 0.9, c: 3.9,  f: 0.2 },
  { id: 'zucchini',       name: 'Zucchini (cooked)',        cat: 'veg',     p: 1.2, c: 2.7,  f: 0.2 },
  { id: 'bell_pepper',    name: 'Bell Pepper',              cat: 'veg',     p: 1,   c: 6,    f: 0.3 },
  { id: 'rucola',         name: 'Rucola',                   cat: 'veg',     p: 2.6, c: 3.7,  f: 0.7 },
  { id: 'lentils',        name: 'Lentils (cooked)',         cat: 'carb',    p: 9,   c: 20,   f: 0.4 },
  { id: 'chickpeas',      name: 'Chickpeas (cooked)',       cat: 'carb',    p: 9,   c: 27,   f: 3   },
];

const kcalOf = (p, c, f) => Math.round(p * 4 + c * 4 + f * 9);

// ============================================================
// DAY-TYPE MACRO CYCLING
// Carbs (and thus kcal) shift with training demand; protein & fat stay flat.
// Weekly average ≈ base target, so fat-loss math still holds.
//   Lift day  → +200 kcal, +50 g carbs  (fuel the session)
//   Cardio    →   0        (base)
//   Rest      → -250 kcal, -62 g carbs  (cut harder when sedentary)
// Weekly (4 lifts + 2 cardio + 1 rest): net +0 vs base.
// ============================================================

const DAY_ADJUSTMENTS = {
  lift:   { kcalDelta:  200, carbDelta:  50, label: 'Lift',   summary: '+200 kcal · +50g carbs'  },
  cardio: { kcalDelta:    0, carbDelta:   0, label: 'Cardio', summary: 'Base targets'            },
  rest:   { kcalDelta: -250, carbDelta: -62, label: 'Rest',   summary: '-250 kcal · -62g carbs'  },
};

function dayTargetsFor(baseTargets, category) {
  const adj = DAY_ADJUSTMENTS[category] || DAY_ADJUSTMENTS.cardio;
  return {
    kcal:    Math.max(1500, baseTargets.kcal + adj.kcalDelta),
    protein: baseTargets.protein, // constant — non-negotiable for muscle retention
    carbs:   Math.max(60,   baseTargets.carbs + adj.carbDelta),
    fat:     baseTargets.fat,     // constant — endocrine function floor
  };
}

function getDayTypeForDate(date, schedule) {
  const dow = new Date(date).getDay();
  const idx = dow === 0 ? 6 : dow - 1; // Mon=0..Sun=6
  return schedule[idx]?.type || 'rest';
}

function dayTypeCategory(dt) {
  return (DAY_TYPES[dt]?.kind) || 'rest';
}

// ============================================================
// MEAL SUGGESTIONS — flexible templates
// tags: 'high_protein' | 'high_carb' | 'low_cal' | 'balanced' | 'light'
// dayFit: which training days this meal is best for
// ============================================================

const MEAL_SUGGESTIONS = [
  {
    id: 'm_chicken_rice',
    name: 'Chicken Breast & Rice Bowl',
    items: '180g chicken breast · 80g rice (dry) · 150g broccoli · 10g olive oil',
    p: 61, c: 65, f: 14,
    tags: ['high_protein', 'high_carb', 'balanced'],
    dayFit: ['push', 'pull', 'upper', 'legs', 'cardio-run', 'cardio-bike'],
  },
  {
    id: 'm_leg_day',
    name: 'Leg-Day Fuel: Beef Pasta',
    items: '150g lean beef · 100g pasta (dry) · tomato sauce · parmigiano 15g',
    p: 55, c: 78, f: 17,
    tags: ['high_carb', 'high_protein'],
    dayFit: ['legs', 'push', 'pull'],
  },
  {
    id: 'm_salmon_potato',
    name: 'Salmon & Sweet Potato',
    items: '150g salmon · 250g sweet potato · 200g spinach · 5g olive oil',
    p: 42, c: 52, f: 24,
    tags: ['balanced', 'high_protein'],
    dayFit: ['push', 'pull', 'upper', 'legs'],
  },
  {
    id: 'm_greek_oats',
    name: 'Greek Yogurt & Oats Bowl',
    items: '250g Greek yogurt 0% · 50g oats · 100g berries · 15g almonds',
    p: 42, c: 59, f: 14,
    tags: ['high_protein', 'balanced'],
    dayFit: ['push', 'pull', 'upper', 'legs', 'cardio-run', 'cardio-bike', 'rest'],
  },
  {
    id: 'm_tuna_rice',
    name: 'Quick Tuna & Rice',
    items: '160g canned tuna (drained) · 70g rice (dry) · rucola · lemon',
    p: 46, c: 55, f: 4,
    tags: ['high_protein', 'low_cal'],
    dayFit: ['push', 'pull', 'upper', 'legs', 'cardio-run', 'cardio-bike', 'rest'],
  },
  {
    id: 'm_egg_toast',
    name: 'Egg-White Omelette + Toast',
    items: '200g egg whites · 2 whole eggs · 60g whole wheat bread · tomato',
    p: 48, c: 28, f: 20,
    tags: ['high_protein', 'balanced'],
    dayFit: ['push', 'pull', 'upper', 'legs', 'cardio-run', 'cardio-bike', 'rest'],
  },
  {
    id: 'm_light_rest',
    name: 'Rest-Day Light Plate',
    items: '150g chicken breast · mixed salad 200g · 10g olive oil · 80g chickpeas',
    p: 54, c: 23, f: 15,
    tags: ['high_protein', 'low_cal', 'light'],
    dayFit: ['rest', 'cardio-run', 'cardio-bike'],
  },
  {
    id: 'm_cottage_snack',
    name: 'Cottage Cheese Snack',
    items: '200g cottage cheese · 100g berries · 20g walnuts',
    p: 27, c: 20, f: 15,
    tags: ['high_protein', 'light'],
    dayFit: ['push', 'pull', 'upper', 'legs', 'cardio-run', 'cardio-bike', 'rest'],
  },
  {
    id: 'm_whey_banana',
    name: 'Post-Workout Shake',
    items: '40g whey · 1 banana · 300ml skim milk',
    p: 42, c: 38, f: 3,
    tags: ['high_protein', 'high_carb'],
    dayFit: ['push', 'pull', 'upper', 'legs'],
  },
  {
    id: 'm_turkey_wrap',
    name: 'Turkey Wrap',
    items: '150g turkey breast · 60g whole wheat wrap · rucola · 30g light mozzarella',
    p: 58, c: 32, f: 10,
    tags: ['high_protein', 'balanced'],
    dayFit: ['push', 'pull', 'upper', 'legs', 'cardio-run', 'cardio-bike', 'rest'],
  },
  {
    id: 'm_bresaola',
    name: 'Bresaola & Parmigiano',
    items: '100g bresaola · 30g parmigiano · rucola · lemon · 5g olive oil',
    p: 42, c: 2, f: 14,
    tags: ['high_protein', 'low_cal'],
    dayFit: ['rest', 'cardio-run', 'cardio-bike'],
  },
  {
    id: 'm_pre_lift',
    name: 'Pre-Lift Snack',
    items: '1 banana · 30g whey · 20g oats',
    p: 26, c: 37, f: 2,
    tags: ['high_carb'],
    dayFit: ['push', 'pull', 'upper', 'legs'],
  },
];

// ============================================================
// NUTRITION & TREND LOGIC
// ============================================================

// Suggest meals that move remaining macros toward zero.
// Score = how well a meal fills the biggest deficit without blowing kcal.
function scoreMeal(meal, remaining, dayType) {
  const mealKcal = kcalOf(meal.p, meal.c, meal.f);
  // Hard filter: don't suggest meals that massively exceed remaining kcal
  if (mealKcal > remaining.kcal + 150) return -Infinity;
  // Reward meals that close the biggest gap
  const pFit = Math.min(meal.p, Math.max(0, remaining.protein)) / Math.max(meal.p, 1);
  const cFit = Math.min(meal.c, Math.max(0, remaining.carbs))   / Math.max(meal.c, 1);
  const fFit = Math.min(meal.f, Math.max(0, remaining.fat))     / Math.max(meal.f, 1);
  let score = pFit * 3 + cFit * 2 + fFit * 1.5; // protein weighted highest
  // Day-fit bonus
  if (meal.dayFit.includes(dayType)) score += 1;
  // Penalty if meal overshoots any macro significantly
  if (meal.p > remaining.protein + 30) score -= 0.5;
  if (meal.c > remaining.carbs + 50)   score -= 0.5;
  if (meal.f > remaining.fat + 20)     score -= 0.5;
  return score;
}

// Analyze weight trend vs target. Needs ≥ 4 entries over ≥ 2 weeks.
function analyzeWeightTrend(weightLog, profile) {
  if (!weightLog || weightLog.length < 4) {
    return { status: 'insufficient', msg: 'Log weight at least 4 times (across 2+ weeks) to enable trend analysis.' };
  }
  const sorted = [...weightLog].sort((a, b) => a.date.localeCompare(b.date));
  const last = sorted[sorted.length - 1];
  const first = sorted[0];
  const daysSpan = Math.max(1, daysBetween(first.date, last.date));
  const weeksSpan = daysSpan / 7;
  const totalDelta = last.kg - first.kg;          // negative = lost
  const weeklyRate = totalDelta / weeksSpan;      // kg/week
  const target = -profile.targetLossKgPerWeek;    // negative
  // Ratio of achieved vs target (1.0 = perfectly on track)
  const ratio = target === 0 ? 1 : weeklyRate / target;

  if (weeksSpan < 2) return { status: 'warming_up', weeklyRate, target, msg: 'Need ≥ 2 weeks of data for a reliable trend.' };

  if (ratio < 0.4) {
    return {
      status: 'too_slow', weeklyRate, target,
      msg: `Losing ~${Math.abs(weeklyRate).toFixed(2)} kg/wk (target ${Math.abs(target).toFixed(2)}). Drop carbs by ~40 g/day (~160 kcal).`,
      adjustKcal: -160,
    };
  }
  if (ratio > 1.7) {
    return {
      status: 'too_fast', weeklyRate, target,
      msg: `Losing ~${Math.abs(weeklyRate).toFixed(2)} kg/wk — too fast, muscle risk. Add ~40 g carbs/day (~160 kcal).`,
      adjustKcal: 160,
    };
  }
  return {
    status: 'on_track', weeklyRate, target,
    msg: `On pace — ~${Math.abs(weeklyRate).toFixed(2)} kg/wk vs target ${Math.abs(target).toFixed(2)}.`,
  };
}

// ============================================================
// UTILITIES
// ============================================================

const todayISO = () => new Date().toISOString().slice(0, 10);
const startOfWeekISO = (d = new Date()) => {
  const day = d.getDay(); // 0 Sun .. 6 Sat
  const diff = day === 0 ? -6 : 1 - day; // want Monday as start
  const monday = new Date(d);
  monday.setDate(d.getDate() + diff);
  monday.setHours(0, 0, 0, 0);
  return monday.toISOString().slice(0, 10);
};
const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
const fmtDate = (iso) => {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
};
const uid = () => Math.random().toString(36).slice(2, 9);

// ============================================================
// STORAGE HOOKS
// ============================================================

async function loadKey(key, fallback) {
  try {
    const r = await window.storage.get(key);
    if (!r) return fallback;
    try { return JSON.parse(r.value); } catch { return fallback; }
  } catch { return fallback; }
}
async function saveKey(key, value) {
  try { await window.storage.set(key, JSON.stringify(value)); }
  catch (e) { console.error('save error', key, e); }
}

// ============================================================
// ROOT
// ============================================================

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState('dashboard'); // dashboard | plan | log | cardio | progress | settings
  const [athleteId, setAthleteId] = useState('diego');

  // Program config (shared)
  const [program, setProgram] = useState({ startDate: startOfWeekISO(), weeks: PROGRAM_WEEKS });
  const [schedule, setSchedule] = useState(DEFAULT_SCHEDULE);
  const [exercises, setExercises] = useState(DEFAULT_EXERCISES);

  // Per-athlete data: { workouts: [...], cardio: [...], weight: [...], food: [...], creatine: {date:bool}, customFoods: [...] }
  const [logs, setLogs] = useState({
    diego:    { workouts: [], cardio: [], weight: [], food: [], creatine: {}, customFoods: [] },
    emanuele: { workouts: [], cardio: [], weight: [], food: [], creatine: {}, customFoods: [] },
  });

  // Profiles (macro targets per athlete)
  const [profiles, setProfiles] = useState(DEFAULT_PROFILES);

  // Load everything
  useEffect(() => {
    (async () => {
      const cfg     = await loadKey('config', null);
      const diegoRaw   = await loadKey('diego:logs',    {});
      const emaRaw     = await loadKey('emanuele:logs', {});

      // Ensure all new data fields exist (backwards compat)
      const normalize = (raw) => ({
        workouts:    raw?.workouts    || [],
        cardio:      raw?.cardio      || [],
        weight:      raw?.weight      || [],
        food:        raw?.food        || [],
        creatine:    raw?.creatine    || {},
        customFoods: raw?.customFoods || [],
      });

      let finalCfg;
      if (!cfg || cfg.version !== CONFIG_VERSION) {
        finalCfg = {
          version: CONFIG_VERSION,
          program: {
            startDate: cfg?.program?.startDate || startOfWeekISO(),
            weeks: PROGRAM_WEEKS, // bump to 13 weeks
          },
          schedule: cfg?.schedule || DEFAULT_SCHEDULE,
          exercises: DEFAULT_EXERCISES,
          profiles: cfg?.profiles || DEFAULT_PROFILES,
        };
        saveKey('config', finalCfg);
      } else {
        finalCfg = cfg;
      }

      setProgram(finalCfg.program);
      setSchedule(finalCfg.schedule);
      setExercises(finalCfg.exercises);
      setProfiles(finalCfg.profiles || DEFAULT_PROFILES);
      setLogs({ diego: normalize(diegoRaw), emanuele: normalize(emaRaw) });
      setLoaded(true);
    })();
  }, []);

  // Save helpers
  const saveConfig = (next) => {
    const merged = {
      version: CONFIG_VERSION,
      program: next.program || program,
      schedule: next.schedule || schedule,
      exercises: next.exercises || exercises,
      profiles: next.profiles || profiles,
    };
    if (next.program) setProgram(next.program);
    if (next.schedule) setSchedule(next.schedule);
    if (next.exercises) setExercises(next.exercises);
    if (next.profiles) setProfiles(next.profiles);
    saveKey('config', merged);
  };

  const saveAthleteLogs = (aid, next) => {
    setLogs(prev => ({ ...prev, [aid]: next }));
    saveKey(`${aid}:logs`, next);
  };

  const athlete = ATHLETES[athleteId];
  const aLogs = logs[athleteId];
  const profile = profiles[athleteId];

  // Program week / day of week
  const weekInfo = useMemo(() => {
    const start = program.startDate;
    const today = todayISO();
    const diffDays = daysBetween(start, today);
    const week = Math.floor(diffDays / 7) + 1;
    const day = ((diffDays % 7) + 7) % 7; // 0..6, Mon=0
    return { week, day, diffDays };
  }, [program.startDate]);

  // Today's training day-type (from schedule)
  const todayDayType = schedule[weekInfo.day]?.type || 'rest';

  // Weight trend analysis (for alerts + diet adjustments)
  const trend = useMemo(
    () => analyzeWeightTrend(aLogs?.weight, profile),
    [aLogs?.weight, profile]
  );

  if (!loaded) return <LoadingScreen />;

  return (
    <div className="min-h-screen text-zinc-100" style={{
      background: 'radial-gradient(1200px 600px at 10% -10%, rgba(34,211,238,0.08), transparent), radial-gradient(900px 500px at 110% 10%, rgba(251,191,36,0.06), transparent), #09090b',
      fontFamily: "'Instrument Sans', ui-sans-serif, system-ui, sans-serif",
    }}>
      <FontLoader />
      <TopBar
        athlete={athlete}
        setAthleteId={setAthleteId}
        view={view}
        setView={setView}
        weekInfo={weekInfo}
        program={program}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pb-24 pt-6">
        {view === 'dashboard' && (
          <Dashboard
            athlete={athlete}
            schedule={schedule}
            exercises={exercises}
            aLogs={aLogs}
            weekInfo={weekInfo}
            program={program}
            profile={profile}
            trend={trend}
            onJump={setView}
            onSave={(next) => saveAthleteLogs(athleteId, next)}
          />
        )}
        {view === 'plan' && (
          <PlanView schedule={schedule} exercises={exercises} athlete={athlete} profile={profile} />
        )}
        {view === 'log' && (
          <LogView
            athlete={athlete}
            schedule={schedule}
            exercises={exercises}
            aLogs={aLogs}
            onSave={(next) => saveAthleteLogs(athleteId, next)}
          />
        )}
        {view === 'cardio' && (
          <CardioView
            athlete={athlete}
            aLogs={aLogs}
            onSave={(next) => saveAthleteLogs(athleteId, next)}
          />
        )}
        {view === 'nutrition' && (
          <NutritionView
            athlete={athlete}
            aLogs={aLogs}
            profile={profile}
            schedule={schedule}
            trend={trend}
            onSave={(next) => saveAthleteLogs(athleteId, next)}
          />
        )}
        {view === 'progress' && (
          <ProgressView
            athlete={athlete}
            aLogs={aLogs}
            exercises={exercises}
            profile={profile}
            program={program}
            onSave={(next) => saveAthleteLogs(athleteId, next)}
          />
        )}
        {view === 'settings' && (
          <SettingsView
            program={program}
            schedule={schedule}
            exercises={exercises}
            profiles={profiles}
            onSave={saveConfig}
          />
        )}
      </main>

      <BottomNav view={view} setView={setView} />
    </div>
  );
}

// ============================================================
// FONT LOADER
// ============================================================

function FontLoader() {
  useEffect(() => {
    if (document.getElementById('tt-fonts')) return;
    const l = document.createElement('link');
    l.id = 'tt-fonts';
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Anton&family=Instrument+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap';
    document.head.appendChild(l);
  }, []);
  return null;
}

// ============================================================
// TOP BAR
// ============================================================

function TopBar({ athlete, setAthleteId, weekInfo, program }) {
  const totalDays = program.weeks * 7;
  const progress = Math.max(0, Math.min(100, (weekInfo.diffDays / totalDays) * 100));

  return (
    <header className="sticky top-0 z-30 backdrop-blur-xl bg-zinc-950/70 border-b border-zinc-800/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3 sm:gap-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-md grid place-items-center"
               style={{ background: 'linear-gradient(135deg,#22d3ee 0%,#fbbf24 100%)' }}>
            <Flame className="w-4 h-4 text-zinc-900" strokeWidth={2.5} />
          </div>
          <div className="hidden sm:block">
            <div style={{ fontFamily: 'Anton, sans-serif', letterSpacing: '0.08em' }}
                 className="text-lg leading-none">
              RECOMP <span className="text-zinc-500">/</span> {program.weeks}W
            </div>
            <div className="text-[10px] uppercase tracking-[0.25em] text-zinc-500 mt-0.5">
              Week {weekInfo.week > program.weeks ? program.weeks : Math.max(1, weekInfo.week)} of {program.weeks}
            </div>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-700"
                 style={{ width: `${progress}%`, background: `linear-gradient(90deg, ${athlete.color}, ${athlete.color}aa)` }} />
          </div>
          <div className="flex justify-between mt-1 text-[10px] uppercase tracking-widest text-zinc-500">
            <span>Start {fmtDate(program.startDate)}</span>
            <span>{Math.round(progress)}%</span>
          </div>
        </div>

        <AthleteSwitcher currentId={athlete.id} setAthleteId={setAthleteId} />
      </div>
    </header>
  );
}

function AthleteSwitcher({ currentId, setAthleteId }) {
  return (
    <div className="flex bg-zinc-900 rounded-full p-1 border border-zinc-800">
      {Object.values(ATHLETES).map(a => {
        const active = a.id === currentId;
        return (
          <button
            key={a.id}
            onClick={() => setAthleteId(a.id)}
            className="relative px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all"
            style={{
              color: active ? '#09090b' : '#a1a1aa',
              background: active ? a.color : 'transparent',
            }}
          >
            {a.name}
          </button>
        );
      })}
    </div>
  );
}

// ============================================================
// BOTTOM NAV
// ============================================================

function BottomNav({ view, setView }) {
  const items = [
    { id: 'dashboard', label: 'Home',     icon: Target },
    { id: 'plan',      label: 'Plan',     icon: Calendar },
    { id: 'log',       label: 'Lift',     icon: Dumbbell },
    { id: 'cardio',    label: 'Cardio',   icon: Heart },
    { id: 'nutrition', label: 'Diet',     icon: Apple },
    { id: 'progress',  label: 'Stats',    icon: TrendingUp },
    { id: 'settings',  label: 'Setup',    icon: Settings },
  ];
  return (
    <nav className="fixed bottom-0 inset-x-0 z-30 border-t border-zinc-800 bg-zinc-950/90 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-1 grid grid-cols-7">
        {items.map(it => {
          const Active = view === it.id;
          const Icon = it.icon;
          return (
            <button
              key={it.id}
              onClick={() => setView(it.id)}
              className="py-3 flex flex-col items-center gap-1 transition-colors"
              style={{ color: Active ? '#fafafa' : '#52525b' }}
            >
              <Icon className="w-5 h-5" strokeWidth={Active ? 2.5 : 2} />
              <span className="text-[9px] sm:text-[10px] uppercase tracking-widest">{it.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

// ============================================================
// DASHBOARD
// ============================================================

function Dashboard({ athlete, schedule, exercises, aLogs, weekInfo, program, profile, trend, onJump, onSave }) {
  const todayIdx = weekInfo.day; // 0..6 Mon..Sun
  const todayRow = schedule[todayIdx];
  const dayType = todayRow?.type || 'rest';
  const meta = DAY_TYPES[dayType];
  const today = todayISO();

  const todayLog = aLogs.workouts.find(w => w.date === today);
  const todayCardio = aLogs.cardio.find(c => c.date === today);

  const latestWeight = aLogs.weight[aLogs.weight.length - 1];
  const firstWeight = aLogs.weight[0];
  const weightDelta = latestWeight && firstWeight ? (latestWeight.kg - firstWeight.kg) : null;

  const totalWorkouts = aLogs.workouts.length;

  // Today's macros — use day-type-adjusted targets
  const todayFood = (aLogs.food || []).filter(f => f.date === today);
  const consumed = todayFood.reduce((t, f) => ({
    protein: t.protein + (f.protein || 0),
    carbs:   t.carbs   + (f.carbs || 0),
    fat:     t.fat     + (f.fat || 0),
    kcal:    t.kcal    + (f.kcal || 0),
  }), { protein: 0, carbs: 0, fat: 0, kcal: 0 });
  const todayTargets = dayTargetsFor(profile.targets, dayTypeCategory(dayType));

  const creatineToday = !!(aLogs.creatine && aLogs.creatine[today]);
  const toggleCreatine = () => {
    const next = { ...aLogs, creatine: { ...(aLogs.creatine || {}), [today]: !creatineToday } };
    onSave(next);
  };

  // Streak
  const streak = useMemo(() => {
    const dates = new Set([
      ...aLogs.workouts.map(w => w.date),
      ...aLogs.cardio.map(c => c.date),
    ]);
    let s = 0;
    const d = new Date();
    for (let i = 0; i < 60; i++) {
      const iso = d.toISOString().slice(0, 10);
      if (dates.has(iso)) s++;
      else if (i > 0) break;
      d.setDate(d.getDate() - 1);
    }
    return s;
  }, [aLogs]);

  return (
    <div className="space-y-6">
      {/* Trend alert */}
      {(trend.status === 'too_slow' || trend.status === 'too_fast') && (
        <div className="rounded-xl border p-4 flex items-start gap-3"
             style={{
               borderColor: trend.status === 'too_fast' ? '#f5972355' : '#ef444455',
               background: trend.status === 'too_fast' ? 'rgba(245,151,35,0.08)' : 'rgba(239,68,68,0.08)',
             }}>
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5"
            style={{ color: trend.status === 'too_fast' ? '#f59723' : '#ef4444' }}/>
          <div>
            <div className="text-sm font-semibold">
              {trend.status === 'too_slow' ? 'Fat loss too slow' : 'Losing too fast — muscle at risk'}
            </div>
            <div className="text-xs text-zinc-400 mt-0.5">{trend.msg}</div>
            <button onClick={() => onJump('nutrition')}
              className="text-xs mt-2 underline text-zinc-300">Open diet →</button>
          </div>
        </div>
      )}

      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-zinc-800 p-6 sm:p-8"
               style={{ background: `linear-gradient(135deg, ${athlete.colorSoft}, transparent 60%), #0c0c0f` }}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-[11px] uppercase tracking-[0.3em] text-zinc-500 mb-2">Today · {fmtDate(today)}</div>
            <h1 style={{ fontFamily: 'Anton, sans-serif', letterSpacing: '0.02em' }}
                className="text-5xl sm:text-7xl leading-[0.9]">
              {meta.label.toUpperCase()}
            </h1>
            <div className="mt-3 text-zinc-400 text-sm max-w-md">
              {dayTypeBlurb(dayType)}
            </div>
          </div>
          <div className="hidden sm:flex w-20 h-20 rounded-full items-center justify-center shrink-0"
               style={{ background: meta.hue + '22', border: `1px solid ${meta.hue}66` }}>
            <meta.icon className="w-9 h-9" style={{ color: meta.hue }} />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {meta.kind === 'lift' && (
            <button onClick={() => onJump('log')}
              className="px-5 py-2.5 rounded-full text-sm font-semibold transition-transform hover:scale-[1.02]"
              style={{ background: athlete.color, color: '#09090b' }}>
              {todayLog ? 'Continue workout →' : 'Start workout →'}
            </button>
          )}
          {meta.kind === 'cardio' && (
            <button onClick={() => onJump('cardio')}
              className="px-5 py-2.5 rounded-full text-sm font-semibold transition-transform hover:scale-[1.02]"
              style={{ background: athlete.color, color: '#09090b' }}>
              {todayCardio ? 'Edit cardio →' : 'Log cardio →'}
            </button>
          )}
          {meta.kind === 'rest' && (
            <div className="px-5 py-2.5 rounded-full text-sm text-zinc-400 border border-zinc-800">
              Recovery day — mobility, walks, hydration
            </div>
          )}
          <button onClick={() => onJump('nutrition')}
            className="px-5 py-2.5 rounded-full text-sm font-medium border border-zinc-700 text-zinc-300 hover:bg-zinc-900 transition">
            Track diet
          </button>
        </div>
      </section>

      {/* Today's daily checklist: macros + creatine */}
      <section className="grid sm:grid-cols-[1fr_220px] gap-3">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-[10px] uppercase tracking-[0.25em] text-zinc-500">Today's Macros</div>
              <div className="text-[10px] text-zinc-600 mt-0.5">
                {meta.label} day · <span style={{ color: meta.hue }}>{DAY_ADJUSTMENTS[dayTypeCategory(dayType)].summary}</span>
              </div>
            </div>
            <button onClick={() => onJump('nutrition')}
              className="text-[11px] text-zinc-400 hover:text-zinc-200 flex items-center gap-1">
              Log food <ChevronRight className="w-3 h-3"/>
            </button>
          </div>
          <MacroBars consumed={consumed} targets={todayTargets} color={athlete.color} compact />
        </div>
        <div className="rounded-xl border p-5 flex flex-col"
             style={{
               borderColor: creatineToday ? athlete.colorBorder : '#27272a',
               background: creatineToday ? athlete.colorSoft : 'rgba(24,24,27,0.5)',
             }}>
          <div className="text-[10px] uppercase tracking-[0.25em] text-zinc-500 mb-2">Creatine</div>
          <div className="flex items-center gap-3 flex-1">
            <button onClick={toggleCreatine}
              className="w-12 h-12 rounded-full grid place-items-center border-2 transition"
              style={{
                borderColor: creatineToday ? athlete.color : '#3f3f46',
                background: creatineToday ? athlete.color : 'transparent',
              }}>
              {creatineToday ? <Check className="w-6 h-6" style={{ color: '#09090b' }} strokeWidth={3}/>
                             : <Pill className="w-5 h-5 text-zinc-500"/>}
            </button>
            <div>
              <div className="text-sm font-semibold">{creatineToday ? 'Taken today' : 'Not yet taken'}</div>
              <div className="text-[11px] text-zinc-500">3–5 g/day</div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={Flame}    label="Streak"          value={streak}        unit="days"      color={athlete.color} />
        <StatCard icon={Dumbbell} label="Workouts"        value={totalWorkouts} unit=""          color={athlete.color} />
        <StatCard icon={Scale}    label="Weight"
                  value={latestWeight ? latestWeight.kg.toFixed(1) : '—'}
                  unit={latestWeight ? 'kg' : ''}
                  color={athlete.color} />
        <StatCard icon={TrendingUp} label="Total Δ"
                  value={weightDelta !== null ? (weightDelta > 0 ? `+${weightDelta.toFixed(1)}` : weightDelta.toFixed(1)) : '—'}
                  unit={weightDelta !== null ? 'kg' : ''}
                  color={athlete.color} />
      </section>

      {/* Week overview */}
      <section>
        <SectionHeader title="This Week" kicker={`Program week ${Math.max(1, Math.min(program.weeks, weekInfo.week))} / ${program.weeks}`} />
        <div className="grid grid-cols-7 gap-2">
          {schedule.map((row, i) => {
            const dMeta = DAY_TYPES[row.type];
            const Icon = dMeta.icon;
            const isToday = i === todayIdx;
            const dayDate = new Date(program.startDate);
            dayDate.setDate(dayDate.getDate() + (Math.max(0, weekInfo.week - 1)) * 7 + i);
            const dateStr = dayDate.toISOString().slice(0, 10);
            const didLift   = !!aLogs.workouts.find(w => w.date === dateStr);
            const didCardio = !!aLogs.cardio.find(c => c.date === dateStr);
            const done = didLift || didCardio;

            return (
              <div key={row.day}
                   className="rounded-xl p-2.5 border flex flex-col items-center text-center transition"
                   style={{
                     borderColor: isToday ? athlete.color : '#27272a',
                     background: isToday ? athlete.colorSoft : 'rgba(24,24,27,0.5)',
                   }}>
                <div className="text-[10px] uppercase tracking-widest text-zinc-500">{row.day}</div>
                <Icon className="w-5 h-5 my-2" style={{ color: dMeta.hue }} />
                <div className="text-[10px] font-semibold text-zinc-300">{dMeta.short}</div>
                {done && <div className="w-1 h-1 rounded-full mt-1.5" style={{ background: athlete.color }} />}
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent activity */}
      <section>
        <SectionHeader title="Recent Activity" />
        <RecentActivity aLogs={aLogs} exercises={exercises} athlete={athlete} />
      </section>
    </div>
  );
}

function dayTypeBlurb(type) {
  switch (type) {
    case 'push':         return 'Chest, shoulders, triceps. Progressive overload on main lifts, higher reps on isolation.';
    case 'pull':         return 'Back, rear delts, biceps. Pull heavy, squeeze at peak, control the eccentric.';
    case 'legs':         return 'Quads, hamstrings, glutes, calves. Full range of motion, drive through the heel.';
    case 'upper':        return 'Balanced upper-body volume — hit chest, back, delts, arms in one session.';
    case 'cardio-run':   return 'Zone 2 only. Conversational pace — builds aerobic base, preserves muscle.';
    case 'cardio-bike':  return 'Steady Zone 2 cycling. Low-impact, great for recovery around leg day.';
    case 'rest':         return 'Full recovery. Light stretching, sleep, hydration, protein around 1.8–2.2 g/kg.';
    default:             return '';
  }
}

// ============================================================
// PLAN VIEW
// ============================================================

function PlanView({ schedule, exercises, athlete, profile }) {
  return (
    <div className="space-y-6">
      {/* Goal card */}
      <section className="rounded-2xl border p-5 sm:p-6 relative overflow-hidden"
               style={{ borderColor: athlete.colorBorder, background: `linear-gradient(135deg, ${athlete.colorSoft}, transparent 70%), #0c0c0f` }}>
        <div className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 mb-2">{athlete.name}'s Goal</div>
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
          <div>
            <div style={{ fontFamily: 'Anton, sans-serif' }} className="text-4xl sm:text-5xl leading-none"
                 >{profile.startWeightKg}kg<span className="text-zinc-500 mx-2 text-3xl">→</span>{profile.targetWeightKg}kg</div>
            <div className="text-xs text-zinc-400 mt-1">
              {profile.startBF}% BF → {profile.goalBF}% BF in 13 weeks
            </div>
          </div>
          <div className="flex gap-4 ml-auto text-xs font-mono" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
            <div><div className="text-zinc-500 text-[10px] uppercase">Kcal</div><div>{profile.targets.kcal}</div></div>
            <div><div className="text-zinc-500 text-[10px] uppercase">Prot</div><div>{profile.targets.protein}g</div></div>
            <div><div className="text-zinc-500 text-[10px] uppercase">Carb</div><div>{profile.targets.carbs}g</div></div>
            <div><div className="text-zinc-500 text-[10px] uppercase">Fat</div><div>{profile.targets.fat}g</div></div>
          </div>
        </div>
        <div className="text-[11px] text-zinc-500 mt-3">
          Target rate: {profile.targetLossKgPerWeek} kg/week ({(profile.targetLossKgPerWeek/profile.startWeightKg*100).toFixed(2)}% BW/wk) · TDEE ~{profile.tdee} kcal
        </div>
      </section>

      <SectionHeader title="Weekly Split" kicker="Push · Pull · Legs · Upper + 2 cardio" />
      <div className="grid sm:grid-cols-2 gap-3">
        {schedule.map((row, i) => {
          const meta = DAY_TYPES[row.type];
          const list = exercises[row.type];
          return (
            <div key={i} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.25em] text-zinc-500">{row.day}</div>
                  <div style={{ fontFamily: 'Anton, sans-serif', color: meta.hue }}
                       className="text-2xl tracking-wide">
                    {meta.label.toUpperCase()}
                  </div>
                </div>
                <div className="w-10 h-10 rounded-full grid place-items-center"
                     style={{ background: meta.hue + '1f', border: `1px solid ${meta.hue}55` }}>
                  <meta.icon className="w-5 h-5" style={{ color: meta.hue }} />
                </div>
              </div>
              {list && list.length > 0 ? (
                <ul className="space-y-1.5">
                  {list.map(ex => (
                    <li key={ex.id} className="flex items-center justify-between text-sm">
                      <span className="text-zinc-200">{ex.name}</span>
                      <span className="font-mono text-xs text-zinc-500" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                        {ex.sets}×{ex.reps}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : row.type === 'cardio-run' ? (
                <CardioGuidance lines={[
                  'Zone 2 · conversational',
                  '30–45 min',
                  'No speed work',
                ]} />
              ) : row.type === 'cardio-bike' ? (
                <CardioGuidance lines={[
                  'Zone 2 steady',
                  '45–60 min',
                  'Flat to rolling',
                ]} />
              ) : (
                <CardioGuidance lines={['Recovery day', 'Mobility optional', '8h+ sleep']} />
              )}
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <div style={{ fontFamily: 'Anton, sans-serif' }} className="text-xl mb-3 tracking-wide">
          RECOMP PLAYBOOK · 13 WEEKS
        </div>
        <ul className="text-sm text-zinc-400 space-y-2">
          <li>• <strong className="text-zinc-200">Deficit calibrated per athlete.</strong> Diego: ~220 kcal/day (muscle-first soft cut). Emanuele: ~520 kcal/day (faster but still muscle-preserving with elevated protein).</li>
          <li>• <strong className="text-zinc-200">Protein is the non-negotiable lever.</strong> 2.2–2.4 g/kg BW daily, spread across 4–5 meals of 30–50 g each (leucine threshold ~2.5 g per meal maximizes MPS — Morton et al. 2018).</li>
          <li>• <strong className="text-zinc-200">Progressive overload on the first lift of each session.</strong> Add weight or reps weekly when the top set moves with clean form.</li>
          <li>• <strong className="text-zinc-200">Cardio stays easy (Z2).</strong> Intervals during a cut amplify recovery cost, impair strength, and risk muscle loss. Save them for the post-program phase.</li>
          <li>• <strong className="text-zinc-200">Creatine monohydrate, 3–5 g/day.</strong> Daily, timing irrelevant. Expect 1–2 kg water-weight gain in weeks 1–2 (intramuscular water, not fat). The trend analyzer ignores this noise by looking at weekly averages.</li>
          <li>• <strong className="text-zinc-200">Sleep is a training variable.</strong> 7–9 hours. Short sleep doubles lean-mass loss during a deficit even at identical kcal (Nedeltcheva et al. 2010).</li>
          <li>• <strong className="text-zinc-200">Weigh in 4–5 mornings/week,</strong> fasted, post-bathroom. Use the 7-day average. Day-to-day noise is useless.</li>
          <li>• <strong className="text-zinc-200">Refeeds every 7–10 days are optional</strong> — especially for Emanuele on the larger deficit. Bring carbs to maintenance for one day to restore glycogen and support training.</li>
        </ul>
      </div>
    </div>
  );
}

function CardioGuidance({ lines }) {
  return (
    <ul className="space-y-1.5">
      {lines.map((l, i) => (
        <li key={i} className="text-sm text-zinc-400 flex items-center gap-2">
          <span className="w-1 h-1 rounded-full bg-zinc-600" />{l}
        </li>
      ))}
    </ul>
  );
}

// ============================================================
// LOG VIEW (lift workout)
// ============================================================

function LogView({ athlete, schedule, exercises, aLogs, onSave }) {
  const [selectedDate, setSelectedDate] = useState(todayISO());

  // Determine day-type from schedule based on selectedDate offset from program start
  // Simplification: user can just pick the type
  const [dayType, setDayType] = useState(() => {
    const dow = new Date(selectedDate).getDay(); // 0 Sun..6 Sat
    const idx = dow === 0 ? 6 : dow - 1; // Mon=0
    const t = schedule[idx]?.type || 'push';
    return DAY_TYPES[t].kind === 'lift' ? t : 'push';
  });

  const existing = aLogs.workouts.find(w => w.date === selectedDate && w.type === dayType);

  const exList = exercises[dayType] || [];

  // Initialize session sets
  const [session, setSession] = useState(() => buildSession(existing, exList));

  useEffect(() => {
    const ex = aLogs.workouts.find(w => w.date === selectedDate && w.type === dayType);
    setSession(buildSession(ex, exercises[dayType] || []));
  }, [selectedDate, dayType]); // eslint-disable-line

  function buildSession(existing, exList) {
    if (existing) return existing.exercises.map(ex => ({
      id: ex.id,
      name: ex.name,
      sets: ex.sets.map(s => ({ ...s })),
    }));
    return exList.map(ex => ({
      id: ex.id,
      name: ex.name,
      sets: Array.from({ length: ex.sets }, () => ({ weight: '', reps: '', done: false })),
    }));
  }

  const updateSet = (exIdx, setIdx, field, value) => {
    setSession(prev => {
      const next = prev.map(e => ({ ...e, sets: e.sets.map(s => ({ ...s })) }));
      next[exIdx].sets[setIdx][field] = value;
      return next;
    });
  };

  const toggleDone = (exIdx, setIdx) => {
    setSession(prev => {
      const next = prev.map(e => ({ ...e, sets: e.sets.map(s => ({ ...s })) }));
      next[exIdx].sets[setIdx].done = !next[exIdx].sets[setIdx].done;
      return next;
    });
  };

  const addSetTo = (exIdx) => {
    setSession(prev => {
      const next = prev.map(e => ({ ...e, sets: e.sets.map(s => ({ ...s })) }));
      next[exIdx].sets.push({ weight: '', reps: '', done: false });
      return next;
    });
  };

  const removeSet = (exIdx, setIdx) => {
    setSession(prev => {
      const next = prev.map(e => ({ ...e, sets: e.sets.map(s => ({ ...s })) }));
      if (next[exIdx].sets.length > 1) next[exIdx].sets.splice(setIdx, 1);
      return next;
    });
  };

  const saveWorkout = () => {
    const record = {
      id: existing?.id || uid(),
      date: selectedDate,
      type: dayType,
      exercises: session.map(ex => ({
        id: ex.id,
        name: ex.name,
        sets: ex.sets.map(s => ({
          weight: parseFloat(s.weight) || 0,
          reps: parseInt(s.reps) || 0,
          done: !!s.done,
        })),
      })),
      savedAt: new Date().toISOString(),
    };
    const workouts = aLogs.workouts.filter(w => !(w.date === selectedDate && w.type === dayType));
    workouts.push(record);
    workouts.sort((a, b) => a.date.localeCompare(b.date));
    onSave({ ...aLogs, workouts });
  };

  const clearWorkout = () => {
    const workouts = aLogs.workouts.filter(w => !(w.date === selectedDate && w.type === dayType));
    onSave({ ...aLogs, workouts });
    setSession(buildSession(null, exercises[dayType] || []));
  };

  // Find last time this exercise was done, to show "previous"
  const lastBy = (exId) => {
    const sorted = [...aLogs.workouts]
      .filter(w => w.date !== selectedDate)
      .sort((a, b) => b.date.localeCompare(a.date));
    for (const w of sorted) {
      const found = w.exercises.find(e => e.id === exId);
      if (found) {
        const topSet = [...found.sets].filter(s => s.weight).sort((a, b) => b.weight - a.weight)[0];
        if (topSet) return { date: w.date, weight: topSet.weight, reps: topSet.reps };
      }
    }
    return null;
  };

  const liftDays = ['push', 'pull', 'legs', 'upper'];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)}
          className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm"/>
        <div className="flex gap-1 bg-zinc-900 border border-zinc-800 rounded-full p-1">
          {liftDays.map(t => (
            <button key={t} onClick={() => setDayType(t)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-widest transition"
              style={{
                background: dayType === t ? DAY_TYPES[t].hue : 'transparent',
                color: dayType === t ? '#09090b' : '#a1a1aa',
              }}>
              {DAY_TYPES[t].label}
            </button>
          ))}
        </div>
        <div className="ml-auto flex gap-2">
          <button onClick={clearWorkout}
            className="px-3 py-2 text-xs rounded-lg text-zinc-400 border border-zinc-800 hover:bg-zinc-900">
            Reset
          </button>
          <button onClick={saveWorkout}
            className="px-4 py-2 text-xs font-semibold rounded-lg"
            style={{ background: athlete.color, color: '#09090b' }}>
            Save workout
          </button>
        </div>
      </div>

      {session.length === 0 && (
        <div className="text-center text-zinc-500 py-10 border border-dashed border-zinc-800 rounded-xl">
          No exercises for this day yet. Add them in Setup.
        </div>
      )}

      <div className="space-y-4">
        {session.map((ex, exIdx) => {
          const prev = lastBy(ex.id);
          return (
            <div key={ex.id + exIdx} className="rounded-xl border border-zinc-800 bg-zinc-900/40">
              <div className="flex items-center justify-between p-4 border-b border-zinc-800">
                <div>
                  <div className="font-semibold text-zinc-100">{ex.name}</div>
                  {prev && (
                    <div className="text-[11px] text-zinc-500 font-mono mt-0.5"
                         style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                      Last: {prev.weight}kg × {prev.reps} · {fmtDate(prev.date)}
                    </div>
                  )}
                </div>
                <button onClick={() => addSetTo(exIdx)}
                  className="text-xs flex items-center gap-1 text-zinc-400 hover:text-zinc-100">
                  <Plus className="w-3 h-3"/>Add set
                </button>
              </div>
              <div className="p-3 space-y-2">
                <div className="grid grid-cols-[24px_1fr_1fr_40px_40px] gap-2 text-[10px] uppercase tracking-widest text-zinc-500 px-2">
                  <div>#</div>
                  <div>Weight (kg)</div>
                  <div>Reps</div>
                  <div></div>
                  <div></div>
                </div>
                {ex.sets.map((s, sIdx) => (
                  <div key={sIdx}
                       className="grid grid-cols-[24px_1fr_1fr_40px_40px] gap-2 items-center"
                       style={{ opacity: s.done ? 0.7 : 1 }}>
                    <div className="text-zinc-500 text-sm font-mono text-center">{sIdx + 1}</div>
                    <input type="number" inputMode="decimal"
                      value={s.weight} onChange={e => updateSet(exIdx, sIdx, 'weight', e.target.value)}
                      placeholder="—"
                      className="bg-zinc-950 border border-zinc-800 rounded-md px-2 py-1.5 text-sm font-mono text-center focus:outline-none focus:border-zinc-600"
                      style={{ fontFamily: 'JetBrains Mono, monospace' }}/>
                    <input type="number" inputMode="numeric"
                      value={s.reps} onChange={e => updateSet(exIdx, sIdx, 'reps', e.target.value)}
                      placeholder="—"
                      className="bg-zinc-950 border border-zinc-800 rounded-md px-2 py-1.5 text-sm font-mono text-center focus:outline-none focus:border-zinc-600"
                      style={{ fontFamily: 'JetBrains Mono, monospace' }}/>
                    <button onClick={() => toggleDone(exIdx, sIdx)}
                      className="w-9 h-9 rounded-md border grid place-items-center transition"
                      style={{
                        borderColor: s.done ? athlete.color : '#3f3f46',
                        background: s.done ? athlete.color : 'transparent',
                      }}>
                      <Check className="w-4 h-4" style={{ color: s.done ? '#09090b' : '#71717a' }}/>
                    </button>
                    <button onClick={() => removeSet(exIdx, sIdx)}
                      className="w-9 h-9 rounded-md border border-zinc-800 grid place-items-center text-zinc-500 hover:text-red-400 hover:border-red-900 transition">
                      <X className="w-4 h-4"/>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================
// CARDIO VIEW
// ============================================================

function CardioView({ athlete, aLogs, onSave }) {
  const [date, setDate] = useState(todayISO());
  const [type, setType] = useState('run');
  const [duration, setDuration] = useState('');
  const [distance, setDistance] = useState('');
  const [rpe, setRpe] = useState('3');
  const [notes, setNotes] = useState('');

  const add = () => {
    if (!duration) return;
    const rec = {
      id: uid(),
      date,
      type,
      duration: parseInt(duration) || 0,
      distance: parseFloat(distance) || 0,
      rpe: parseInt(rpe) || 0,
      notes,
    };
    const cardio = [...aLogs.cardio, rec].sort((a, b) => a.date.localeCompare(b.date));
    onSave({ ...aLogs, cardio });
    setDuration(''); setDistance(''); setNotes('');
  };

  const remove = (id) => {
    const cardio = aLogs.cardio.filter(c => c.id !== id);
    onSave({ ...aLogs, cardio });
  };

  const recent = [...aLogs.cardio].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <div className="flex items-center gap-2 mb-4">
          <Heart className="w-4 h-4" style={{ color: athlete.color }}/>
          <div style={{ fontFamily: 'Anton, sans-serif' }} className="text-xl tracking-wide">
            LOG CARDIO
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 mb-3">
          <div>
            <label className="text-[10px] uppercase tracking-widest text-zinc-500">Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)}
              className="w-full mt-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"/>
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-widest text-zinc-500">Type</label>
            <div className="mt-1 flex gap-2">
              {[
                { id: 'run',  label: 'Easy Run', icon: Footprints },
                { id: 'bike', label: 'Cycling',  icon: Bike },
              ].map(t => {
                const T = t.icon;
                const active = type === t.id;
                return (
                  <button key={t.id} onClick={() => setType(t.id)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border text-sm transition"
                    style={{
                      borderColor: active ? athlete.color : '#27272a',
                      background: active ? athlete.colorSoft : 'transparent',
                      color: active ? '#fafafa' : '#a1a1aa',
                    }}>
                    <T className="w-4 h-4"/>{t.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-3">
          <div>
            <label className="text-[10px] uppercase tracking-widest text-zinc-500">Duration (min)</label>
            <input type="number" inputMode="numeric" value={duration} onChange={e => setDuration(e.target.value)}
              placeholder="45"
              className="w-full mt-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm font-mono"
              style={{ fontFamily: 'JetBrains Mono, monospace' }}/>
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-widest text-zinc-500">Distance (km)</label>
            <input type="number" inputMode="decimal" value={distance} onChange={e => setDistance(e.target.value)}
              placeholder="8.0"
              className="w-full mt-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm font-mono"
              style={{ fontFamily: 'JetBrains Mono, monospace' }}/>
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-widest text-zinc-500">RPE (1–10)</label>
            <input type="number" inputMode="numeric" min="1" max="10" value={rpe} onChange={e => setRpe(e.target.value)}
              className="w-full mt-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm font-mono"
              style={{ fontFamily: 'JetBrains Mono, monospace' }}/>
          </div>
        </div>

        <div className="mb-3">
          <label className="text-[10px] uppercase tracking-widest text-zinc-500">Notes</label>
          <input value={notes} onChange={e => setNotes(e.target.value)}
            placeholder="Flat loop, felt easy, HR avg ~135"
            className="w-full mt-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"/>
        </div>

        <button onClick={add}
          className="w-full py-2.5 rounded-lg font-semibold text-sm"
          style={{ background: athlete.color, color: '#09090b' }}>
          Add session
        </button>

        <div className="mt-4 text-[11px] text-zinc-500 leading-relaxed">
          <strong className="text-zinc-400">Easy means easy.</strong> If you can't hold a conversation, slow down.
          Post-marathon, the goal is to preserve aerobic capacity without adding fatigue that blunts strength gains.
          RPE 3–4 is the target for both run and bike.
        </div>
      </div>

      <div>
        <SectionHeader title="History" />
        {recent.length === 0 ? (
          <div className="text-center text-zinc-500 py-10 border border-dashed border-zinc-800 rounded-xl">
            No cardio logged yet.
          </div>
        ) : (
          <div className="space-y-2">
            {recent.map(c => {
              const pace = c.type === 'run' && c.distance > 0
                ? (c.duration / c.distance).toFixed(2) + ' min/km'
                : c.type === 'bike' && c.distance > 0 && c.duration > 0
                ? (c.distance / (c.duration / 60)).toFixed(1) + ' km/h'
                : '—';
              return (
                <div key={c.id} className="flex items-center gap-4 p-3 rounded-lg border border-zinc-800 bg-zinc-900/30">
                  <div className="w-10 h-10 rounded-full grid place-items-center shrink-0"
                       style={{ background: c.type === 'run' ? '#fb923c22' : '#facc1522' }}>
                    {c.type === 'run' ? <Footprints className="w-5 h-5" style={{ color: '#fb923c' }}/> : <Bike className="w-5 h-5" style={{ color: '#facc15' }}/>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold">{c.type === 'run' ? 'Easy Run' : 'Cycling'}</div>
                    <div className="text-[11px] text-zinc-500">{fmtDate(c.date)}{c.notes ? ` · ${c.notes}` : ''}</div>
                  </div>
                  <div className="hidden sm:grid grid-cols-3 gap-4 text-right text-xs font-mono"
                       style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    <div><div className="text-zinc-500 text-[10px] uppercase">Dur</div><div>{c.duration}m</div></div>
                    <div><div className="text-zinc-500 text-[10px] uppercase">Dist</div><div>{c.distance || '—'}{c.distance ? 'km' : ''}</div></div>
                    <div><div className="text-zinc-500 text-[10px] uppercase">Pace</div><div>{pace}</div></div>
                  </div>
                  <button onClick={() => remove(c.id)}
                    className="w-8 h-8 rounded grid place-items-center text-zinc-500 hover:text-red-400">
                    <Trash2 className="w-4 h-4"/>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
// PROGRESS VIEW
// ============================================================

function ProgressView({ athlete, aLogs, exercises, profile, program, onSave }) {
  // Weight input
  const [weightDate, setWeightDate] = useState(todayISO());
  const [weightKg, setWeightKg] = useState('');

  const addWeight = () => {
    const kg = parseFloat(weightKg);
    if (!kg) return;
    const w = aLogs.weight.filter(w => w.date !== weightDate);
    w.push({ date: weightDate, kg });
    w.sort((a, b) => a.date.localeCompare(b.date));
    onSave({ ...aLogs, weight: w });
    setWeightKg('');
  };

  // Build weight series with a target line overlay
  const weightData = useMemo(() => {
    const logs = [...aLogs.weight].sort((a, b) => a.date.localeCompare(b.date));
    const series = logs.map(w => ({
      date: w.date.slice(5),
      dateFull: w.date,
      kg: w.kg,
    }));
    // Add projected target line: from start weight at program start to target weight at program end
    const totalDays = (program?.weeks || 13) * 7;
    const startDate = new Date(program.startDate);
    const targetRate = (profile.startWeightKg - profile.targetWeightKg) / totalDays; // kg/day lost
    series.forEach(s => {
      const d = Math.max(0, daysBetween(program.startDate, s.dateFull));
      s.target = +(profile.startWeightKg - targetRate * Math.min(d, totalDays)).toFixed(2);
    });
    return series;
  }, [aLogs.weight, profile, program]);

  // Exercise progression picker
  const allExercises = useMemo(() => {
    const m = new Map();
    Object.entries(exercises).forEach(([day, list]) => {
      list.forEach(ex => m.set(ex.id, { id: ex.id, name: ex.name, day }));
    });
    return Array.from(m.values());
  }, [exercises]);

  const [pickId, setPickId] = useState(allExercises[0]?.id || '');
  const exerciseData = useMemo(() => {
    return aLogs.workouts
      .flatMap(w => {
        const found = w.exercises.find(e => e.id === pickId);
        if (!found) return [];
        const top = [...found.sets].filter(s => s.weight > 0)
          .sort((a, b) => (b.weight * (1 + b.reps / 30)) - (a.weight * (1 + a.reps / 30)))[0];
        if (!top) return [];
        return [{ date: w.date.slice(5), weight: top.weight, reps: top.reps, est1rm: Math.round(top.weight * (1 + top.reps / 30)) }];
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [aLogs.workouts, pickId]);

  // Cardio weekly volume
  const cardioWeekly = useMemo(() => {
    const byWeek = {};
    aLogs.cardio.forEach(c => {
      const wk = startOfWeekISO(new Date(c.date));
      if (!byWeek[wk]) byWeek[wk] = { week: wk.slice(5), run: 0, bike: 0 };
      if (c.type === 'run') byWeek[wk].run += c.duration;
      else byWeek[wk].bike += c.duration;
    });
    return Object.values(byWeek);
  }, [aLogs.cardio]);

  return (
    <div className="space-y-6">
      {/* Body weight */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <div className="flex items-center gap-2 mb-4">
          <Scale className="w-4 h-4" style={{ color: athlete.color }}/>
          <div style={{ fontFamily: 'Anton, sans-serif' }} className="text-xl tracking-wide">
            BODY WEIGHT
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          <input type="date" value={weightDate} onChange={e => setWeightDate(e.target.value)}
            className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"/>
          <input type="number" inputMode="decimal" step="0.1" value={weightKg} onChange={e => setWeightKg(e.target.value)}
            placeholder="kg"
            className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm font-mono w-28"
            style={{ fontFamily: 'JetBrains Mono, monospace' }}/>
          <button onClick={addWeight}
            className="px-4 py-2 rounded-lg text-sm font-semibold"
            style={{ background: athlete.color, color: '#09090b' }}>
            Add
          </button>
        </div>
        {weightData.length > 1 ? (
          <div className="h-56 -ml-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weightData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false}/>
                <XAxis dataKey="date" stroke="#71717a" fontSize={10} tickLine={false} axisLine={false}/>
                <YAxis stroke="#71717a" fontSize={10} domain={['dataMin - 1', 'dataMax + 1']} tickLine={false} axisLine={false}/>
                <Tooltip contentStyle={{ background: '#09090b', border: '1px solid #27272a', borderRadius: 8, fontSize: 12 }}/>
                <Line type="monotone" dataKey="target" name="Target" stroke="#71717a" strokeWidth={1.5} strokeDasharray="4 4" dot={false}/>
                <Line type="monotone" dataKey="kg" name="Actual" stroke={athlete.color} strokeWidth={2.5} dot={{ r: 3, fill: athlete.color }} activeDot={{ r: 5 }}/>
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="text-center text-zinc-500 py-8 text-sm">
            Log at least 2 weights to see the trend and target line.
          </div>
        )}
        <div className="mt-3 flex items-center justify-between text-[10px] uppercase tracking-widest text-zinc-500">
          <span>Start: {profile.startWeightKg} kg · {profile.startBF}% BF</span>
          <span>Target: {profile.targetWeightKg} kg · {profile.goalBF}% BF</span>
        </div>
      </section>

      {/* Exercise progression */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <LineIcon className="w-4 h-4" style={{ color: athlete.color }}/>
            <div style={{ fontFamily: 'Anton, sans-serif' }} className="text-xl tracking-wide">
              LIFT PROGRESSION
            </div>
          </div>
          <select value={pickId} onChange={e => setPickId(e.target.value)}
            className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm max-w-full">
            {allExercises.map(ex => (
              <option key={ex.id} value={ex.id}>{ex.name} ({DAY_TYPES[ex.day].label})</option>
            ))}
          </select>
        </div>
        {exerciseData.length > 1 ? (
          <div className="h-56 -ml-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={exerciseData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false}/>
                <XAxis dataKey="date" stroke="#71717a" fontSize={10} tickLine={false} axisLine={false}/>
                <YAxis stroke="#71717a" fontSize={10} tickLine={false} axisLine={false}/>
                <Tooltip contentStyle={{ background: '#09090b', border: '1px solid #27272a', borderRadius: 8, fontSize: 12 }}
                  formatter={(val, name) => [val + (name === 'weight' || name === 'est1rm' ? ' kg' : ''), name]}/>
                <Line type="monotone" dataKey="weight" name="Top weight" stroke={athlete.color} strokeWidth={2.5} dot={{ r: 3, fill: athlete.color }}/>
                <Line type="monotone" dataKey="est1rm" name="Est. 1RM" stroke="#a1a1aa" strokeWidth={1.5} strokeDasharray="4 4" dot={false}/>
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="text-center text-zinc-500 py-8 text-sm">
            Log this exercise at least twice to see progression.
          </div>
        )}
      </section>

      {/* Cardio volume */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-4 h-4" style={{ color: athlete.color }}/>
          <div style={{ fontFamily: 'Anton, sans-serif' }} className="text-xl tracking-wide">
            WEEKLY CARDIO MINUTES
          </div>
        </div>
        {cardioWeekly.length > 0 ? (
          <div className="h-52 -ml-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cardioWeekly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false}/>
                <XAxis dataKey="week" stroke="#71717a" fontSize={10} tickLine={false} axisLine={false}/>
                <YAxis stroke="#71717a" fontSize={10} tickLine={false} axisLine={false}/>
                <Tooltip contentStyle={{ background: '#09090b', border: '1px solid #27272a', borderRadius: 8, fontSize: 12 }}/>
                <Bar dataKey="run" stackId="a" fill="#fb923c" radius={[0,0,0,0]}/>
                <Bar dataKey="bike" stackId="a" fill="#facc15" radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="text-center text-zinc-500 py-8 text-sm">
            No cardio logged yet.
          </div>
        )}
      </section>
    </div>
  );
}

// ============================================================
// NUTRITION VIEW
// ============================================================

function NutritionView({ athlete, aLogs, profile, schedule, trend, onSave }) {
  const today = todayISO();
  const [selectedDate, setSelectedDate] = useState(today);

  // Day-type for the selected date (not just today)
  const dayType  = getDayTypeForDate(selectedDate, schedule);
  const category = dayTypeCategory(dayType);
  const meta     = DAY_TYPES[dayType];
  const adj      = DAY_ADJUSTMENTS[category];

  const foods = (aLogs.food || []).filter(f => f.date === selectedDate);
  const consumed = foods.reduce((t, f) => ({
    protein: t.protein + (f.protein || 0),
    carbs:   t.carbs   + (f.carbs || 0),
    fat:     t.fat     + (f.fat || 0),
    kcal:    t.kcal    + (f.kcal || 0),
  }), { protein: 0, carbs: 0, fat: 0, kcal: 0 });

  // Effective targets: day-type adjustment first, then trend-based kcal tweak
  const effTargets = useMemo(() => {
    const dayT = dayTargetsFor(profile.targets, category);
    if (trend?.adjustKcal) {
      const k = trend.adjustKcal;
      dayT.kcal  = Math.max(1500, dayT.kcal + k);
      dayT.carbs = Math.max(60, Math.round(dayT.carbs + k / 4));
    }
    return dayT;
  }, [profile, category, trend]);

  const remaining = {
    protein: effTargets.protein - consumed.protein,
    carbs:   effTargets.carbs   - consumed.carbs,
    fat:     effTargets.fat     - consumed.fat,
    kcal:    effTargets.kcal    - consumed.kcal,
  };

  const creatineToday = !!(aLogs.creatine && aLogs.creatine[selectedDate]);
  const toggleCreatine = () => {
    const cr = { ...(aLogs.creatine || {}), [selectedDate]: !creatineToday };
    onSave({ ...aLogs, creatine: cr });
  };

  const addFood = (item) => {
    const entry = {
      id: uid(),
      date: selectedDate,
      foodId: item.foodId,
      name: item.name,
      grams: item.grams,
      protein: item.protein,
      carbs:   item.carbs,
      fat:     item.fat,
      kcal:    item.kcal,
    };
    const food = [...(aLogs.food || []), entry];
    onSave({ ...aLogs, food });
  };

  const removeFood = (id) => {
    const food = (aLogs.food || []).filter(f => f.id !== id);
    onSave({ ...aLogs, food });
  };

  const addMealAsSingleEntry = (meal) => {
    const entry = {
      id: uid(),
      date: selectedDate,
      foodId: meal.id,
      name: meal.name,
      grams: 0, // whole meal
      protein: meal.p,
      carbs:   meal.c,
      fat:     meal.f,
      kcal:    kcalOf(meal.p, meal.c, meal.f),
    };
    const food = [...(aLogs.food || []), entry];
    onSave({ ...aLogs, food });
  };

  // Ranked meal suggestions for remaining macros + today's training day
  const suggestions = useMemo(() => {
    return MEAL_SUGGESTIONS
      .map(m => ({ meal: m, score: scoreMeal(m, remaining, dayType) }))
      .filter(s => s.score > -Infinity)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map(s => s.meal);
  }, [remaining, dayType]);

  return (
    <div className="space-y-5">
      {/* Header: date picker + creatine */}
      <section className="flex flex-wrap items-center gap-3 justify-between">
        <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)}
          className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm"/>
        <CreatinePill active={creatineToday} color={athlete.color} onToggle={toggleCreatine}/>
      </section>

      {/* Day-type banner — makes the target shift immediately visible */}
      <section className="rounded-xl border overflow-hidden"
               style={{
                 borderColor: meta.hue + '55',
                 background: `linear-gradient(90deg, ${meta.hue}18, transparent 70%), #0c0c0f`,
               }}>
        <div className="flex items-center gap-4 p-4">
          <div className="w-12 h-12 rounded-full grid place-items-center shrink-0"
               style={{ background: meta.hue + '22', border: `1px solid ${meta.hue}66` }}>
            <meta.icon className="w-6 h-6" style={{ color: meta.hue }}/>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-2">
              <div style={{ fontFamily: 'Anton, sans-serif' }} className="text-2xl tracking-wide">
                {meta.label.toUpperCase()} DAY
              </div>
              <div className="text-[10px] uppercase tracking-[0.25em] text-zinc-500">
                {fmtDate(selectedDate)}
              </div>
            </div>
            <div className="text-[11px] text-zinc-400 mt-0.5">
              Macro adjustment: <span style={{ color: meta.hue }}>{adj.summary}</span> vs base
            </div>
          </div>
        </div>
      </section>

      {/* Trend-based adjustment notice */}
      {trend?.adjustKcal && (
        <div className="rounded-lg border text-xs p-3 flex items-start gap-2"
             style={{
               borderColor: trend.adjustKcal < 0 ? '#ef444455' : '#f5972355',
               background: trend.adjustKcal < 0 ? 'rgba(239,68,68,0.06)' : 'rgba(245,151,35,0.06)',
             }}>
          <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: trend.adjustKcal < 0 ? '#ef4444' : '#f59723' }}/>
          <div>
            <strong className="text-zinc-200">Weekly trend adjustment</strong>
            <span className="text-zinc-400"> — {trend.msg} Today's kcal also shifts by {trend.adjustKcal > 0 ? '+' : ''}{trend.adjustKcal} on top of the day-type cycling.</span>
          </div>
        </div>
      )}

      {/* Macro rings */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <div className="flex items-center justify-between mb-5">
          <div>
            <div style={{ fontFamily: 'Anton, sans-serif' }} className="text-2xl tracking-wide">
              DAILY MACROS
            </div>
            <div className="text-[10px] uppercase tracking-[0.25em] text-zinc-500 mt-1">
              {consumed.kcal} / {effTargets.kcal} kcal · {Math.round(remaining.kcal)} left
            </div>
          </div>
        </div>
        <MacroBars consumed={consumed} targets={effTargets} color={athlete.color}/>
      </section>

      {/* Add food */}
      <AddFoodPanel onAdd={addFood} color={athlete.color}/>

      {/* Today's food log */}
      <section>
        <SectionHeader title="Logged Today" kicker={foods.length ? `${foods.length} entries` : 'none yet'} />
        {foods.length === 0 ? (
          <div className="text-center text-zinc-500 py-8 border border-dashed border-zinc-800 rounded-xl text-sm">
            No food logged yet for this day.
          </div>
        ) : (
          <div className="space-y-2">
            {foods.map(f => (
              <div key={f.id} className="flex items-center gap-3 p-3 rounded-lg border border-zinc-800 bg-zinc-900/30">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate">{f.name}</div>
                  <div className="text-[11px] text-zinc-500 font-mono"
                       style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    {f.grams ? `${f.grams}g · ` : ''}{f.kcal} kcal · P{f.protein.toFixed(0)} C{f.carbs.toFixed(0)} F{f.fat.toFixed(0)}
                  </div>
                </div>
                <button onClick={() => removeFood(f.id)}
                  className="w-8 h-8 rounded grid place-items-center text-zinc-500 hover:text-red-400">
                  <Trash2 className="w-4 h-4"/>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Meal suggestions */}
      <section>
        <SectionHeader
          title="Smart Suggestions"
          kicker={`For ${meta.label} day · based on gaps`}
        />
        <div className="grid sm:grid-cols-2 gap-3">
          {suggestions.map(m => {
            const mKcal = kcalOf(m.p, m.c, m.f);
            return (
              <div key={m.id} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="font-semibold text-zinc-100">{m.name}</div>
                  <div className="text-[11px] text-zinc-500 font-mono shrink-0"
                       style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    {mKcal} kcal
                  </div>
                </div>
                <div className="text-[11px] text-zinc-400 mb-3">{m.items}</div>
                <div className="flex items-center justify-between">
                  <div className="flex gap-2 text-[10px] font-mono"
                       style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    <MacroChip label="P" value={m.p} color="#34d399"/>
                    <MacroChip label="C" value={m.c} color="#60a5fa"/>
                    <MacroChip label="F" value={m.f} color="#fbbf24"/>
                  </div>
                  <button onClick={() => addMealAsSingleEntry(m)}
                    className="text-xs px-2.5 py-1 rounded-md font-semibold"
                    style={{ background: athlete.color, color: '#09090b' }}>
                    + Add
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Science notes */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 text-xs text-zinc-400 space-y-2">
        <div style={{ fontFamily: 'Anton, sans-serif' }} className="text-lg tracking-wide text-zinc-200 mb-1">
          WHY THESE TARGETS
        </div>
        <p>{profile.note}</p>
        <p><strong className="text-zinc-300">Protein:</strong> {(profile.targets.protein / profile.startWeightKg).toFixed(1)} g/kg — within the 1.6–2.4 g/kg range shown to maximize muscle retention in a deficit (Helms et al. 2014, Phillips &amp; Van Loon 2011).</p>
        <p><strong className="text-zinc-300">Fat:</strong> {(profile.targets.fat / profile.startWeightKg).toFixed(2)} g/kg — above the 0.5 g/kg floor for endocrine function.</p>
        <p><strong className="text-zinc-300">Loss rate target:</strong> {profile.targetLossKgPerWeek} kg/wk ({(profile.targetLossKgPerWeek / profile.startWeightKg * 100).toFixed(2)}% BW/wk). Rates above 0.7% BW/wk risk lean-mass loss (Garthe et al. 2011).</p>
        <p><strong className="text-zinc-300">Creatine:</strong> 3–5 g/day. Daily dosing, timing doesn't matter. Expect ~1–2 kg water-weight gain in the first weeks (intramuscular water) — this is not fat and should be ignored when reading the trend.</p>
      </section>
    </div>
  );
}

function CreatinePill({ active, color, onToggle }) {
  return (
    <button onClick={onToggle}
      className="flex items-center gap-2 px-3 py-2 rounded-full border text-xs font-semibold transition"
      style={{
        borderColor: active ? color : '#3f3f46',
        background: active ? color : 'transparent',
        color: active ? '#09090b' : '#a1a1aa',
      }}>
      <Pill className="w-3.5 h-3.5"/>
      Creatine {active ? '✓' : '—'}
    </button>
  );
}

function MacroBars({ consumed, targets, color, compact = false }) {
  const rows = [
    { label: 'Protein', val: consumed.protein, tgt: targets.protein, unit: 'g', accent: '#34d399' },
    { label: 'Carbs',   val: consumed.carbs,   tgt: targets.carbs,   unit: 'g', accent: '#60a5fa' },
    { label: 'Fat',     val: consumed.fat,     tgt: targets.fat,     unit: 'g', accent: '#fbbf24' },
    { label: 'Kcal',    val: consumed.kcal,    tgt: targets.kcal,    unit: '',  accent: color },
  ];
  return (
    <div className="space-y-3">
      {rows.map(r => {
        const pct = Math.min(100, (r.val / r.tgt) * 100);
        const over = r.val > r.tgt;
        return (
          <div key={r.label}>
            <div className="flex items-baseline justify-between mb-1">
              <span className="text-[11px] uppercase tracking-widest text-zinc-400">{r.label}</span>
              <span className="text-[11px] font-mono" style={{ fontFamily: 'JetBrains Mono, monospace', color: over ? '#fb7185' : '#d4d4d8' }}>
                {Math.round(r.val)}{r.unit}
                <span className="text-zinc-600"> / {Math.round(r.tgt)}{r.unit}</span>
              </span>
            </div>
            <div className={`${compact ? 'h-2' : 'h-3'} bg-zinc-800 rounded-full overflow-hidden relative`}>
              <div className="h-full rounded-full transition-all"
                   style={{ width: `${pct}%`, background: over ? '#fb7185' : r.accent }}/>
              {/* Target marker */}
              <div className="absolute top-0 bottom-0 w-px bg-zinc-600" style={{ left: '100%' }}/>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function MacroChip({ label, value, color }) {
  return (
    <span className="px-1.5 py-0.5 rounded" style={{ background: color + '22', color }}>
      {label}{Math.round(value)}
    </span>
  );
}

// ============================================================
// ADD FOOD PANEL
// ============================================================

function AddFoodPanel({ onAdd, color }) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [grams, setGrams] = useState('100');

  const filtered = useMemo(() => {
    if (!query.trim()) return FOOD_DATABASE.slice(0, 8);
    const q = query.toLowerCase();
    return FOOD_DATABASE.filter(f => f.name.toLowerCase().includes(q)).slice(0, 12);
  }, [query]);

  const submit = () => {
    if (!selected || !grams) return;
    const g = parseFloat(grams);
    if (!g || g <= 0) return;
    const mult = g / 100;
    const protein = +(selected.p * mult).toFixed(1);
    const carbs   = +(selected.c * mult).toFixed(1);
    const fat     = +(selected.f * mult).toFixed(1);
    const kcal    = kcalOf(protein, carbs, fat);
    onAdd({
      foodId: selected.id,
      name: selected.name,
      grams: g,
      protein, carbs, fat, kcal,
    });
    setSelected(null);
    setQuery('');
    setGrams('100');
  };

  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
      <div className="flex items-center gap-2 mb-3">
        <Apple className="w-4 h-4" style={{ color }}/>
        <div style={{ fontFamily: 'Anton, sans-serif' }} className="text-xl tracking-wide">
          ADD FOOD
        </div>
      </div>

      {!selected ? (
        <>
          <div className="relative mb-3">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"/>
            <input value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Search foods (chicken, rice, yogurt...)"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-zinc-600"/>
          </div>
          <div className="grid sm:grid-cols-2 gap-1.5 max-h-72 overflow-y-auto">
            {filtered.map(f => (
              <button key={f.id} onClick={() => setSelected(f)}
                className="text-left p-2 rounded-md border border-zinc-800 bg-zinc-950/50 hover:bg-zinc-900 hover:border-zinc-700 transition">
                <div className="text-sm font-semibold">{f.name}</div>
                <div className="text-[10px] text-zinc-500 font-mono"
                     style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                  per 100g · P{f.p} C{f.c} F{f.f} · {kcalOf(f.p, f.c, f.f)} kcal
                </div>
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold">{selected.name}</div>
              <div className="text-[10px] text-zinc-500 font-mono"
                   style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                per 100g: P{selected.p} C{selected.c} F{selected.f}
              </div>
            </div>
            <button onClick={() => setSelected(null)} className="text-xs text-zinc-400 hover:text-zinc-100">
              ← change
            </button>
          </div>
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label className="text-[10px] uppercase tracking-widest text-zinc-500">Grams</label>
              <input type="number" inputMode="numeric" value={grams} onChange={e => setGrams(e.target.value)}
                autoFocus
                className="w-full mt-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm font-mono"
                style={{ fontFamily: 'JetBrains Mono, monospace' }}/>
            </div>
            <div className="flex gap-1">
              {[50, 100, 150, 200].map(q => (
                <button key={q} onClick={() => setGrams(String(q))}
                  className="px-2 py-2 text-xs rounded border border-zinc-800 hover:bg-zinc-900 text-zinc-400">
                  {q}g
                </button>
              ))}
            </div>
          </div>
          {grams && parseFloat(grams) > 0 && (
            <div className="text-xs text-zinc-400 font-mono bg-zinc-950/50 rounded-md p-2"
                 style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              = P{(selected.p * parseFloat(grams) / 100).toFixed(1)} ·
              C{(selected.c * parseFloat(grams) / 100).toFixed(1)} ·
              F{(selected.f * parseFloat(grams) / 100).toFixed(1)} ·
              {kcalOf(selected.p * parseFloat(grams) / 100, selected.c * parseFloat(grams) / 100, selected.f * parseFloat(grams) / 100)} kcal
            </div>
          )}
          <button onClick={submit}
            className="w-full py-2.5 rounded-lg font-semibold text-sm"
            style={{ background: color, color: '#09090b' }}>
            Add to log
          </button>
        </div>
      )}
    </section>
  );
}

// ============================================================
// SETTINGS VIEW
// ============================================================

function SettingsView({ program, schedule, exercises, profiles, onSave }) {
  const [startDate, setStartDate] = useState(program.startDate);
  const [weeks, setWeeks] = useState(program.weeks);
  const [localSchedule, setLocalSchedule] = useState(schedule);
  const [localExercises, setLocalExercises] = useState(exercises);
  const [localProfiles, setLocalProfiles] = useState(profiles);
  const [expandedDay, setExpandedDay] = useState('push');

  const saveAll = () => {
    onSave({
      program: { startDate, weeks },
      schedule: localSchedule,
      exercises: localExercises,
      profiles: localProfiles,
    });
  };

  const resetDefaults = () => {
    setLocalSchedule(DEFAULT_SCHEDULE);
    setLocalExercises(DEFAULT_EXERCISES);
    setLocalProfiles(DEFAULT_PROFILES);
    setWeeks(PROGRAM_WEEKS);
  };

  const updateDay = (i, type) => {
    const next = [...localSchedule];
    next[i] = { ...next[i], type };
    setLocalSchedule(next);
  };

  const addExercise = (day) => {
    setLocalExercises(prev => ({
      ...prev,
      [day]: [...(prev[day] || []), { id: uid(), name: 'New exercise', sets: 3, reps: '8–12' }],
    }));
  };

  const updateExercise = (day, idx, field, value) => {
    setLocalExercises(prev => {
      const copy = { ...prev, [day]: prev[day].map((e, i) => i === idx ? { ...e, [field]: value } : e) };
      return copy;
    });
  };

  const removeExercise = (day, idx) => {
    setLocalExercises(prev => ({ ...prev, [day]: prev[day].filter((_, i) => i !== idx) }));
  };

  // Profile editing: keep kcal as master, let carbs absorb changes
  const updateProfileTarget = (aid, field, value) => {
    setLocalProfiles(prev => {
      const p = { ...prev[aid], targets: { ...prev[aid].targets } };
      p.targets[field] = Math.max(0, parseInt(value) || 0);
      // Recompute kcal if macro changed, or recompute carbs if kcal changed
      if (field === 'kcal') {
        const otherKcal = p.targets.protein * 4 + p.targets.fat * 9;
        p.targets.carbs = Math.max(0, Math.round((p.targets.kcal - otherKcal) / 4));
      } else {
        p.targets.kcal = kcalOf(p.targets.protein, p.targets.carbs, p.targets.fat);
      }
      return { ...prev, [aid]: p };
    });
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <div style={{ fontFamily: 'Anton, sans-serif' }} className="text-xl tracking-wide mb-4">
          PROGRAM
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="text-[10px] uppercase tracking-widest text-zinc-500">Start date (Monday)</label>
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
              className="w-full mt-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"/>
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-widest text-zinc-500">Duration (weeks)</label>
            <input type="number" value={weeks} onChange={e => setWeeks(parseInt(e.target.value) || 1)} min="1" max="52"
              className="w-full mt-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"/>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <div style={{ fontFamily: 'Anton, sans-serif' }} className="text-xl tracking-wide mb-4">
          MACRO TARGETS
        </div>
        <div className="space-y-5">
          {Object.values(ATHLETES).map(a => {
            const p = localProfiles[a.id];
            return (
              <div key={a.id} className="rounded-lg border border-zinc-800 bg-zinc-950/50 p-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 rounded-full" style={{ background: a.color }}/>
                  <div className="font-semibold">{a.name}</div>
                  <div className="text-[11px] text-zinc-500 ml-auto">
                    {p.startWeightKg}kg → {p.targetWeightKg}kg
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { k: 'kcal',    label: 'Kcal',    unit: '' },
                    { k: 'protein', label: 'Protein', unit: 'g' },
                    { k: 'carbs',   label: 'Carbs',   unit: 'g' },
                    { k: 'fat',     label: 'Fat',     unit: 'g' },
                  ].map(m => (
                    <div key={m.k}>
                      <label className="text-[10px] uppercase tracking-widest text-zinc-500">{m.label}</label>
                      <input type="number" value={p.targets[m.k]}
                        onChange={e => updateProfileTarget(a.id, m.k, e.target.value)}
                        className="w-full mt-1 bg-zinc-950 border border-zinc-800 rounded-md px-2 py-1.5 text-sm text-center font-mono"
                        style={{ fontFamily: 'JetBrains Mono, monospace' }}/>
                    </div>
                  ))}
                </div>
                <div className="text-[10px] text-zinc-500 mt-2">
                  Change kcal and carbs auto-adjust. Change any macro and kcal auto-recomputes.
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <div style={{ fontFamily: 'Anton, sans-serif' }} className="text-xl tracking-wide mb-4">
          WEEKLY SCHEDULE
        </div>
        <div className="space-y-2">
          {localSchedule.map((row, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-12 text-[11px] uppercase tracking-widest text-zinc-500">{row.day}</div>
              <select value={row.type} onChange={e => updateDay(i, e.target.value)}
                className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm">
                {Object.entries(DAY_TYPES).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <div style={{ fontFamily: 'Anton, sans-serif' }} className="text-xl tracking-wide mb-4">
          EXERCISES
        </div>
        {['push', 'pull', 'legs', 'upper'].map(day => {
          const isOpen = expandedDay === day;
          return (
            <div key={day} className="border border-zinc-800 rounded-lg mb-2 overflow-hidden">
              <button onClick={() => setExpandedDay(isOpen ? '' : day)}
                className="w-full flex items-center justify-between px-4 py-3 bg-zinc-900/60 hover:bg-zinc-900">
                <span className="font-semibold text-sm" style={{ color: DAY_TYPES[day].hue }}>
                  {DAY_TYPES[day].label}
                </span>
                <span className="flex items-center gap-2 text-xs text-zinc-500">
                  {localExercises[day]?.length || 0} exercises
                  <ChevronDown className="w-4 h-4 transition-transform" style={{ transform: isOpen ? 'rotate(180deg)' : 'none' }}/>
                </span>
              </button>
              {isOpen && (
                <div className="p-3 space-y-2">
                  {(localExercises[day] || []).map((ex, idx) => (
                    <div key={idx} className="grid grid-cols-[1fr_60px_80px_36px] gap-2 items-center">
                      <input value={ex.name} onChange={e => updateExercise(day, idx, 'name', e.target.value)}
                        className="bg-zinc-950 border border-zinc-800 rounded-md px-2 py-1.5 text-sm"/>
                      <input type="number" value={ex.sets} onChange={e => updateExercise(day, idx, 'sets', parseInt(e.target.value) || 1)}
                        className="bg-zinc-950 border border-zinc-800 rounded-md px-2 py-1.5 text-sm text-center font-mono"
                        style={{ fontFamily: 'JetBrains Mono, monospace' }}/>
                      <input value={ex.reps} onChange={e => updateExercise(day, idx, 'reps', e.target.value)}
                        placeholder="6–8"
                        className="bg-zinc-950 border border-zinc-800 rounded-md px-2 py-1.5 text-sm text-center font-mono"
                        style={{ fontFamily: 'JetBrains Mono, monospace' }}/>
                      <button onClick={() => removeExercise(day, idx)}
                        className="w-9 h-9 rounded-md border border-zinc-800 grid place-items-center text-zinc-500 hover:text-red-400">
                        <Trash2 className="w-4 h-4"/>
                      </button>
                    </div>
                  ))}
                  <button onClick={() => addExercise(day)}
                    className="w-full py-2 border border-dashed border-zinc-800 rounded-md text-xs text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200">
                    <Plus className="w-3 h-3 inline mr-1"/>Add exercise
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </section>

      <div className="flex gap-3 sticky bottom-20 sm:static bg-zinc-950/80 sm:bg-transparent backdrop-blur-sm py-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:py-0">
        <button onClick={resetDefaults}
          className="flex-1 py-3 rounded-lg text-sm font-medium border border-zinc-800 text-zinc-400 hover:bg-zinc-900">
          Reset defaults
        </button>
        <button onClick={saveAll}
          className="flex-1 py-3 rounded-lg text-sm font-semibold"
          style={{ background: '#fafafa', color: '#09090b' }}>
          Save changes
        </button>
      </div>
    </div>
  );
}

// ============================================================
// SMALL UI PARTS
// ============================================================

function SectionHeader({ title, kicker }) {
  return (
    <div className="mb-3 flex items-baseline justify-between">
      <h2 style={{ fontFamily: 'Anton, sans-serif', letterSpacing: '0.02em' }} className="text-2xl tracking-wide">
        {title.toUpperCase()}
      </h2>
      {kicker && <div className="text-[10px] uppercase tracking-[0.25em] text-zinc-500">{kicker}</div>}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, unit, color }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
      <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-zinc-500 mb-3">
        <Icon className="w-3 h-3" style={{ color }} />
        {label}
      </div>
      <div className="flex items-baseline gap-1">
        <span style={{ fontFamily: 'Anton, sans-serif' }} className="text-4xl leading-none">{value}</span>
        {unit && <span className="text-xs text-zinc-500 uppercase tracking-widest">{unit}</span>}
      </div>
    </div>
  );
}

function RecentActivity({ aLogs, exercises, athlete }) {
  const items = [
    ...aLogs.workouts.map(w => ({
      kind: 'lift',
      date: w.date,
      title: DAY_TYPES[w.type].label + ' workout',
      detail: `${w.exercises.length} exercises · ${w.exercises.reduce((n, e) => n + e.sets.filter(s => s.done || s.weight).length, 0)} sets`,
      hue: DAY_TYPES[w.type].hue,
      Icon: DAY_TYPES[w.type].icon,
    })),
    ...aLogs.cardio.map(c => ({
      kind: 'cardio',
      date: c.date,
      title: c.type === 'run' ? 'Easy Run' : 'Cycling',
      detail: `${c.duration}m${c.distance ? ` · ${c.distance}km` : ''}`,
      hue: c.type === 'run' ? '#fb923c' : '#facc15',
      Icon: c.type === 'run' ? Footprints : Bike,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);

  if (items.length === 0) {
    return (
      <div className="text-center text-zinc-500 py-10 border border-dashed border-zinc-800 rounded-xl text-sm">
        Nothing logged yet. Go crush a session.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {items.map((it, i) => (
        <div key={i} className="flex items-center gap-3 p-3 rounded-lg border border-zinc-800 bg-zinc-900/30">
          <div className="w-10 h-10 rounded-full grid place-items-center shrink-0"
               style={{ background: it.hue + '22' }}>
            <it.Icon className="w-5 h-5" style={{ color: it.hue }}/>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold">{it.title}</div>
            <div className="text-[11px] text-zinc-500">{fmtDate(it.date)} · {it.detail}</div>
          </div>
          <ChevronRight className="w-4 h-4 text-zinc-600" />
        </div>
      ))}
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="min-h-screen grid place-items-center text-zinc-400"
         style={{ background: '#09090b', fontFamily: 'system-ui' }}>
      <div className="animate-pulse text-sm tracking-widest uppercase">Loading…</div>
    </div>
  );
}
