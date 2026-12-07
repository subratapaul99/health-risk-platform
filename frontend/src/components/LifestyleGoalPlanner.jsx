import { useState, useEffect } from "react";
import {
  Target,
  CheckCircle2,
  TrendingDown,
  Calendar,
  Sparkles,
  Utensils,
  Dumbbell,
  Clock,
  Printer,
  AlertCircle,
  Flame,
  Droplets,
  HeartPulse,
  ArrowRight,
  CheckSquare,
  Square,
  RotateCcw,
} from "lucide-react";

const GOAL_OPTIONS = [
  {
    id: "diet",
    title: "Low-Glycemic Mediterranean Nutrition",
    impact: "-18 mg/dL Glucose",
    glucoseDelta: -18,
    bmiDelta: -0.6,
    bpDelta: -2,
    description:
      "Follow the ADA Plate Method (50% non-starchy greens, 25% lean protein, 25% high-fiber carbs) and eliminate sugary beverages.",
  },
  {
    id: "exercise",
    title: "150 min/Week Cardio + Strength + Post-Meal Walks",
    impact: "-1.5 BMI, -4 mmHg BP",
    glucoseDelta: -12,
    bmiDelta: -1.5,
    bpDelta: -4,
    description:
      "30 mins moderate Zone-2 movement 5x/week, 2x resistance sessions, plus 10–15 min post-meal walks to clear blood glucose.",
  },
  {
    id: "dash",
    title: "DASH Sodium & Cortisol Sleep Routine",
    impact: "-7 mmHg Blood Pressure",
    glucoseDelta: -5,
    bmiDelta: -0.3,
    bpDelta: -7,
    description:
      "Cap sodium <2,000 mg/day, prioritize 7.5–8h consistent sleep, and add 5-min daily stress breathing to blunt cortisol spikes.",
  },
  {
    id: "weight",
    title: "5–7% Targeted Weight Loss Milestone",
    impact: "-2.5 BMI, -15 mg/dL Glucose",
    glucoseDelta: -15,
    bmiDelta: -2.5,
    bpDelta: -5,
    description:
      "Gentle 350–500 kcal/day deficit with high protein (1.2 g/kg); DPP clinical trials prove this cuts diabetes incidence by 58%.",
  },
];

const PHASES = [
  {
    phase: "Phase 1",
    window: "Days 1 – 30",
    title: "Glycemic Reset & Habit Foundation",
    color: "indigo",
    targets: [
      "Eliminate all sugary drinks, fruit juices, and refined white-flour snacks",
      "Start 10-minute brisk walks immediately after lunch & dinner",
      "Lock in consistent sleep schedule (7.5–8 hours/night) & 2.5L daily hydration",
      "Log baseline fasting blood glucose 3 mornings per week",
    ],
    outcome: "Expected Result: Flatter post-meal spikes & ~8–12 mg/dL fasting drop",
  },
  {
    phase: "Phase 2",
    window: "Days 31 – 60",
    title: "Insulin Sensitivity & Strength Momentum",
    color: "cyan",
    targets: [
      "Reach full 150 min/week moderate aerobic activity (5 × 30 min sessions)",
      "Add 2× weekly resistance training (squats, bands, wall push-ups) for muscle GLUT4 uptake",
      "Hit 25–30g daily dietary fiber using legumes, chia, berries, and leafy greens",
      "Achieve initial 2.5% – 3.5% gradual body weight reduction",
    ],
    outcome: "Expected Result: Measurable HOMA-IR & waist circumference improvement",
  },
  {
    phase: "Phase 3",
    window: "Days 61 – 90",
    title: "Consolidation & Day-90 Re-Screening",
    color: "emerald",
    targets: [
      "Consolidate 5–7% cumulative weight loss milestone (DPP benchmark)",
      "Maintain protein-first meal sequencing & <2,000 mg/day DASH sodium intake",
      "Complete Day-90 fasting labs (HbA1c, Fasting Glucose, Lipid Panel)",
      "Re-run HealthRisk AI Assessment to verify your new calibrated risk band",
    ],
    outcome: "Expected Result: Sustained risk-band reduction & long-term remission habits",
  },
];

const DIET_MEAL_PLAN = [
  {
    meal: "Breakfast (08:00 AM)",
    focus: "Protein + Fiber First (Blunts Morning Spike)",
    menu: "Steel-cut oats or 2 boiled eggs + sautéed spinach, 1 tbsp chia seeds, and a handful of berries. Unsweetened green tea or black coffee.",
  },
  {
    meal: "Lunch (01:00 PM)",
    focus: "50% Non-Starchy Veg · 25% Protein · 25% Complex Carb",
    menu: "Grilled chicken breast, fish, or chickpea/tofu bowl over mixed greens & cucumber with olive oil + lemon dressing, plus 1/2 cup quinoa or brown rice.",
  },
  {
    meal: "Afternoon Snack (04:30 PM)",
    focus: "Low-GI Healthy Fats (Prevents Cravings)",
    menu: "10–12 raw almonds or walnuts with plain Greek yogurt or sliced cucumber & hummus (avoid biscuits, chips, or sweet tea).",
  },
  {
    meal: "Dinner (07:30 PM)",
    focus: "Light Carb, High Satiety (3h Before Sleep)",
    menu: "Baked salmon, lean poultry, or lentil dal with roasted broccoli/cauliflower and a side salad. Finish eating at least 2.5–3 hours before bed.",
  },
];

const FOOD_SWAPS = [
  { avoid: "White rice, white bread, naan, pastries", choose: "Quinoa, barley, steel-cut oats, multigrain roti, cauliflower rice" },
  { avoid: "Soda, packaged fruit juice, sweetened tea/coffee", choose: "Sparkling water with lemon, herbal green tea, cinnamon water" },
  { avoid: "Fried snacks, potato chips, processed meats", choose: "Roasted chickpeas, walnuts, almonds, steamed sprouts, boiled eggs" },
  { avoid: "High-sodium sauces & canned soups (>2,300 mg Na)", choose: "Fresh herbs, garlic, turmeric, lemon, olive oil, low-sodium spices" },
];

const ROUTINE_SCHEDULE = [
  {
    time: "07:00 AM",
    title: "Hydrate & Sunlight Reset",
    detail: "Drink 500 mL water immediately upon waking + 10 mins natural daylight to anchor circadian insulin sensitivity.",
  },
  {
    time: "08:00 AM",
    title: "Protein-First Meal Sequencing",
    detail: "Eat vegetables and protein before carbohydrates — clinically shown to reduce post-meal glucose surges by up to 35%.",
  },
  {
    time: "01:15 PM",
    title: "Post-Lunch 'Glucose Dump' Walk",
    detail: "10–15 minute brisk walk within 30 minutes of lunch so contracting leg muscles absorb blood glucose without extra insulin.",
  },
  {
    time: "05:30 PM",
    title: "Structured Zone-2 Workout / Resistance",
    detail: "Complete scheduled 30-min cardio or strength session + 5-min deep breathing to lower cortisol.",
  },
  {
    time: "07:45 PM",
    title: "Early Light Dinner & Gentle Stroll",
    detail: "Keep evening carbs modest; follow with a relaxing 10-minute walk and finish all calories 3 hours prior to sleep.",
  },
  {
    time: "10:30 PM",
    title: "7.5–8 Hour Restorative Sleep",
    detail: "Power down screens 45 mins prior. Sleeping <6 hrs raises next-day insulin resistance by 20–30%.",
  },
];

const DAILY_HABITS = [
  { id: "h_water", label: "Drank 2.5L+ water & zero sugary beverages today" },
  { id: "h_plate", label: "Followed ADA Plate Method (50% greens, 25% protein, 25% low-GI)" },
  { id: "h_walk", label: "Completed 10–15 min post-meal walk after lunch or dinner" },
  { id: "h_workout", label: "Completed today's scheduled cardio or strength training" },
  { id: "h_sleep", label: "Slept 7–8 hours & avoided late-night snacking after 8:30 PM" },
];

function getWeeklyExercisePlan(bmi, age, bp) {
  const lowImpact = bmi >= 30 || age >= 55 || bp >= 90;
  return [
    {
      day: "Mon",
      type: "Aerobic",
      duration: "30 min",
      workout: lowImpact
        ? "Brisk flat-surface walking or stationary cycling (Zone 2 conversational pace)"
        : "Brisk power walk or light jog intervals (Zone 2 heart rate 60–70% max)",
    },
    {
      day: "Tue",
      type: "Strength",
      duration: "25 min",
      workout: "3 sets × 10–12 reps: Chair/bodyweight squats, wall or incline push-ups, glute bridges, resistance band rows",
    },
    {
      day: "Wed",
      type: "Aerobic",
      duration: "30 min",
      workout: lowImpact
        ? "Swimming, water aerobics, or recumbent bike (joint-friendly insulin sensitizer)"
        : "Cycling, elliptical, or brisk incline walk",
    },
    {
      day: "Thu",
      type: "Recovery",
      duration: "20 min",
      workout: "Yoga / dynamic mobility stretching + two 10-min post-meal walks",
    },
    {
      day: "Fri",
      type: "Strength",
      duration: "25 min",
      workout: "Lower & core circuit: Step-ups, standing calf raises, bird-dogs, dumbbell/band shoulder press",
    },
    {
      day: "Sat",
      type: "Aerobic",
      duration: "40 min",
      workout: "Outdoor brisk nature walk, cycling, or active recreation (target 8,000–10,000 daily steps)",
    },
    {
      day: "Sun",
      type: "Reset",
      duration: "15 min",
      workout: "Gentle post-lunch family walk + weekly meal prep & progress check-in",
    },
  ];
}

export default function LifestyleGoalPlanner({
  baselineResult,
  patientVitals,
  userId = "demo_user",
  onLaunchSimulatorWithGoals,
  isStandaloneView = false,
}) {
  const [selectedGoals, setSelectedGoals] = useState(["diet", "exercise", "weight"]);
  const [planTab, setPlanTab] = useState("roadmap");

  const storageKey = `careplan_checklist_${userId}`;
  const [checkedHabits, setCheckedHabits] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : ["h_water"];
    } catch {
      return ["h_water"];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(checkedHabits));
    } catch {
      // ignore storage errors
    }
  }, [checkedHabits, storageKey]);

  const toggleGoal = (id) => {
    setSelectedGoals((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    );
  };

  const toggleHabit = (id) => {
    setCheckedHabits((prev) =>
      prev.includes(id) ? prev.filter((h) => h !== id) : [...prev, id]
    );
  };

  // Resolve patient vitals cleanly (live result/vitals or realistic baseline)
  const glucose = Number(patientVitals?.glucose ?? 142);
  const bmi = Number(patientVitals?.bmi ?? 31.4);
  const bp = Number(patientVitals?.blood_pressure ?? 86);
  const insulin = Number(patientVitals?.insulin ?? 115);
  const age = Number(patientVitals?.age ?? 48);
  const homaIr =
    baselineResult?.homa_ir ?? Number(((glucose * insulin) / 405).toFixed(2));
  const baseScore = baselineResult?.risk_score ?? 0.56;
  const hasLiveAssessment = Boolean(baselineResult || patientVitals);

  // Identify patient-specific problems to tackle
  const activeProblems = [];
  if (glucose >= 126) {
    activeProblems.push({
      title: `Elevated Fasting Glucose (${glucose} mg/dL)`,
      solution: "Strict low-GI plate sequencing + 15 min post-meal walks to pull glucose into muscle",
      tone: "danger",
    });
  } else if (glucose >= 100) {
    activeProblems.push({
      title: `Prediabetic Glycemic Range (${glucose} mg/dL)`,
      solution: "Replace refined grains with high-fiber legumes & eliminate liquid sugars",
      tone: "warning",
    });
  }

  if (bmi >= 30) {
    activeProblems.push({
      title: `Elevated BMI (${bmi.toFixed(1)} kg/m²)`,
      solution: "5–7% target weight reduction via 400 kcal deficit + low-impact Zone-2 cardio",
      tone: "danger",
    });
  } else if (bmi >= 25) {
    activeProblems.push({
      title: `Overweight Range (${bmi.toFixed(1)} kg/m²)`,
      solution: "Increase daily step count to 8,500+ & add 2x/week strength training",
      tone: "warning",
    });
  }

  if (homaIr > 2.9) {
    activeProblems.push({
      title: `Insulin Resistance (HOMA-IR: ${homaIr})`,
      solution: "Prioritize resistance exercises + 7.5–8h sleep to restore peripheral insulin sensitivity",
      tone: "danger",
    });
  }

  if (bp >= 85) {
    activeProblems.push({
      title: `Elevated Diastolic BP (${bp} mmHg)`,
      solution: "DASH sodium restriction (<2,000 mg/day) + potassium-rich leafy greens",
      tone: "warning",
    });
  }

  if (activeProblems.length === 0) {
    activeProblems.push({
      title: "Metabolic Optimization & Prevention",
      solution: "Maintain optimal glycemic range (<100 mg/dL), 150m/wk movement, and balanced whole foods",
      tone: "optimal",
    });
  }

  // Compound 90-day trajectory projection
  let totalGlucoseReduction = 0;
  let totalBmiReduction = 0;
  let totalBpReduction = 0;

  selectedGoals.forEach((gid) => {
    const goal = GOAL_OPTIONS.find((g) => g.id === gid);
    if (goal) {
      totalGlucoseReduction += Math.abs(goal.glucoseDelta);
      totalBmiReduction += Math.abs(goal.bmiDelta);
      totalBpReduction += Math.abs(goal.bpDelta);
    }
  });

  const reductionMultiplier = Math.min(0.72, selectedGoals.length * 0.16);
  const projectedScore = Math.max(
    0.09,
    Number((baseScore * (1 - reductionMultiplier)).toFixed(3))
  );
  const day30Score = Number((baseScore - (baseScore - projectedScore) * 0.35).toFixed(3));
  const day60Score = Number((baseScore - (baseScore - projectedScore) * 0.7).toFixed(3));
  const percentageDrop =
    baseScore > 0 ? Math.round(((baseScore - projectedScore) / baseScore) * 100) : 0;

  const projectedGlucose = Math.max(82, Math.round(glucose - totalGlucoseReduction));
  const projectedBmi = Math.max(21.5, Number((bmi - totalBmiReduction).toFixed(1)));
  const projectedBp = Math.max(68, Math.round(bp - totalBpReduction));

  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + 90);
  const formattedFutureDate = futureDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const weeklyWorkouts = getWeeklyExercisePlan(bmi, age, bp);
  const habitPct = Math.round((checkedHabits.length / DAILY_HABITS.length) * 100);

  return (
    <div className="panel lifestyle-planner-panel" style={{ marginTop: isStandaloneView ? 0 : 8 }}>
      {/* Header */}
      <div className="planner-header">
        <div className="planner-title-row">
          <div className="plan-title-icon-badge">
            <Target size={20} />
          </div>
          <div>
            <h2 style={{ margin: 0 }}>
              Personalized 90-Day Risk Reduction & Lifestyle Protocol
            </h2>
            <p className="plan-subtitle-note">
              {hasLiveAssessment
                ? `Tailored to active patient ${userId} (Glucose ${glucose} mg/dL · BMI ${bmi.toFixed(1)} · HOMA-IR ${homaIr})`
                : `Showing sample metabolic profile (Glucose ${glucose} mg/dL · BMI ${bmi.toFixed(1)}). Submit an assessment to personalize to live labs.`}
            </p>
          </div>
        </div>

        <div className="planner-header-actions no-print">
          <span className="planner-badge">
            <Calendar size={13} />
            Day-90 Milestone: {formattedFutureDate}
          </span>
          <button
            type="button"
            className="ghost-btn"
            onClick={() => window.print()}
            style={{ padding: "7px 12px", fontSize: 12.5 }}
          >
            <Printer size={14} />
            Print Care Plan
          </button>
        </div>
      </div>

      {/* Patient Problem -> Intervention Diagnosis Strip */}
      <div className="problem-diagnosis-grid">
        {activeProblems.map((prob, idx) => (
          <div key={idx} className={`problem-diag-card ${prob.tone}`}>
            <div className="problem-diag-top">
              <AlertCircle size={15} />
              <strong>{prob.title}</strong>
            </div>
            <p>{prob.solution}</p>
          </div>
        ))}
      </div>

      {/* Visual Wellness Banner */}
      <div className="lifestyle-image-banner">
        <img
          src="/images/lifestyle_wellness.jpg"
          alt="Mediterranean diet, physical fitness, and metabolic wellness"
          loading="lazy"
        />
        <div className="lifestyle-image-overlay">
          <div>
            <div className="lifestyle-image-title">
              Diabetes Prevention Program (DPP) Clinical Protocol
            </div>
            <div className="lifestyle-image-subtitle">
              Structured 90-day diet, routine, and exercise intervention proven to reduce Type 2 Diabetes progression by up to 58%.
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Intervention Commitments */}
      <div className="plan-section-kicker">
        1. Select Your 90-Day Clinical Commitments ({selectedGoals.length} active)
      </div>
      <div className="goal-options-grid">
        {GOAL_OPTIONS.map((g) => {
          const isSelected = selectedGoals.includes(g.id);
          return (
            <div
              key={g.id}
              className={`goal-card ${isSelected ? "selected" : ""}`}
              onClick={() => toggleGoal(g.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && toggleGoal(g.id)}
            >
              <div className="goal-top">
                <span className="goal-checkbox">
                  {isSelected ? <CheckCircle2 size={18} /> : <div className="checkbox-empty" />}
                </span>
                <span className="goal-impact-badge">{g.impact}</span>
              </div>
              <h4 className="goal-title">{g.title}</h4>
              <p className="goal-desc">{g.description}</p>
            </div>
          );
        })}
      </div>

      {/* 30 / 60 / 90-Day Projected Trajectory Banner */}
      <div className="projection-banner enhanced">
        <div className="projection-milestones-row">
          <div className="proj-step">
            <span className="proj-label">Day 0 (Baseline)</span>
            <strong className="proj-num">{(baseScore * 100).toFixed(1)}%</strong>
            <span className="proj-sub">Glucose {glucose} · BMI {bmi.toFixed(1)}</span>
          </div>

          <ArrowRight size={16} className="proj-step-arrow" />

          <div className="proj-step">
            <span className="proj-label">Day 30 Target</span>
            <strong className="proj-num">{(day30Score * 100).toFixed(1)}%</strong>
            <span className="proj-sub">Glycemic Reset</span>
          </div>

          <ArrowRight size={16} className="proj-step-arrow" />

          <div className="proj-step">
            <span className="proj-label">Day 60 Target</span>
            <strong className="proj-num">{(day60Score * 100).toFixed(1)}%</strong>
            <span className="proj-sub">Insulin Momentum</span>
          </div>

          <ArrowRight size={16} className="proj-step-arrow" />

          <div className="proj-step highlight">
            <span className="proj-label">Day 90 Projected</span>
            <strong className="proj-num">{(projectedScore * 100).toFixed(1)}%</strong>
            <span className="proj-sub">
              Est. Glucose {projectedGlucose} · BMI {projectedBmi} · BP {projectedBp}
            </span>
          </div>
        </div>

        <div className="projection-cta-col">
          <span className="proj-pct-badge">
            <TrendingDown size={14} />
            {percentageDrop}% Relative Risk Drop
          </span>
          <button
            type="button"
            className="primary-cta-btn"
            onClick={() =>
              onLaunchSimulatorWithGoals?.({
                user_id: userId,
                glucose: projectedGlucose,
                bmi: projectedBmi,
                blood_pressure: projectedBp,
                insulin,
                age,
              })
            }
          >
            <Sparkles size={14} />
            Test Target in What-If Simulator
          </button>
        </div>
      </div>

      {/* Detailed Prescription Sub-Tabs: Roadmap | Diet | Exercise | Daily Routine & Checklist */}
      <div className="plan-detail-tabs no-print">
        <button
          type="button"
          className={`plan-detail-tab ${planTab === "roadmap" ? "active" : ""}`}
          onClick={() => setPlanTab("roadmap")}
        >
          <Calendar size={15} />
          90-Day Roadmap
        </button>
        <button
          type="button"
          className={`plan-detail-tab ${planTab === "diet" ? "active" : ""}`}
          onClick={() => setPlanTab("diet")}
        >
          <Utensils size={15} />
          Diet & Meal Plan
        </button>
        <button
          type="button"
          className={`plan-detail-tab ${planTab === "exercise" ? "active" : ""}`}
          onClick={() => setPlanTab("exercise")}
        >
          <Dumbbell size={15} />
          Weekly Exercise Plan
        </button>
        <button
          type="button"
          className={`plan-detail-tab ${planTab === "routine" ? "active" : ""}`}
          onClick={() => setPlanTab("routine")}
        >
          <Clock size={15} />
          Daily Routine & Tracker
        </button>
      </div>

      {/* TAB 1: 90-Day Phased Roadmap */}
      {planTab === "roadmap" && (
        <div className="roadmap-phases-grid">
          {PHASES.map((p) => (
            <div key={p.phase} className={`roadmap-phase-card phase-${p.color}`}>
              <div className="phase-header-row">
                <span className="phase-pill">{p.phase}</span>
                <span className="phase-window">{p.window}</span>
              </div>
              <h4>{p.title}</h4>
              <ul className="phase-target-list">
                {p.targets.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
              <div className="phase-outcome-box">{p.outcome}</div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: Personalized Diet & Nutrition Plan */}
      {planTab === "diet" && (
        <div className="diet-plan-section">
          <div className="diet-targets-strip">
            <div className="diet-target-pill">
              <Droplets size={15} />
              <span>
                <strong>Carbohydrate Cap:</strong>{" "}
                {glucose >= 126 ? "100–130g net low-GI carbs/day" : "130–160g whole-food carbs/day"}
              </span>
            </div>
            <div className="diet-target-pill">
              <Flame size={15} />
              <span>
                <strong>Protein & Fiber:</strong> 1.2g protein/kg · 25–30g fiber daily
              </span>
            </div>
            <div className="diet-target-pill">
              <HeartPulse size={15} />
              <span>
                <strong>Sodium Limit:</strong>{" "}
                {bp >= 85 ? "< 1,500 mg/day (Strict DASH)" : "< 2,300 mg/day (AHA Standard)"}
              </span>
            </div>
          </div>

          <div className="meal-grid">
            {DIET_MEAL_PLAN.map((m) => (
              <div key={m.meal} className="meal-card">
                <div className="meal-card-head">
                  <strong>{m.meal}</strong>
                  <span>{m.focus}</span>
                </div>
                <p>{m.menu}</p>
              </div>
            ))}
          </div>

          <div className="swap-table-wrap">
            <h4 className="swap-heading">High-Impact Food Swaps (Reduce Glycemic Load)</h4>
            <table className="saas-data-table">
              <thead>
                <tr>
                  <th>Limit / Avoid (Rapid Glucose Spike)</th>
                  <th>Choose Instead (Insulin-Friendly Swap)</th>
                </tr>
              </thead>
              <tbody>
                {FOOD_SWAPS.map((s, idx) => (
                  <tr key={idx}>
                    <td style={{ color: "var(--risk-high)" }}>{s.avoid}</td>
                    <td style={{ color: "var(--risk-low)", fontWeight: 500 }}>{s.choose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Weekly Exercise Prescription */}
      {planTab === "exercise" && (
        <div className="exercise-plan-section">
          <div className="exercise-callout-bar">
            <Dumbbell size={18} />
            <div>
              <strong>
                {bmi >= 30 || age >= 55
                  ? "Joint-Friendly Low-Impact Protocol Activated"
                  : "Standard Metabolic Conditioning Protocol"}
              </strong>
              <span>
                Combines 150 min/week Zone-2 cardio + 2× weekly resistance sessions + daily 10–15 min post-meal walks.
              </span>
            </div>
          </div>

          <div className="weekly-workout-grid">
            {weeklyWorkouts.map((w) => (
              <div key={w.day} className="workout-day-card">
                <div className="workout-day-top">
                  <strong className="workout-day-name">{w.day}</strong>
                  <span className={`workout-type-badge type-${w.type.toLowerCase()}`}>
                    {w.type} · {w.duration}
                  </span>
                </div>
                <p className="workout-day-desc">{w.workout}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Daily Routine & Interactive Habit Tracker */}
      {planTab === "routine" && (
        <div className="routine-and-checklist-grid">
          <div className="routine-timeline-card">
            <h4>Recommended Daily Metabolic Routine</h4>
            <div className="routine-timeline-list">
              {ROUTINE_SCHEDULE.map((item) => (
                <div key={item.time} className="routine-step-row">
                  <span className="routine-time-badge">{item.time}</span>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="habit-tracker-card">
            <div className="habit-tracker-head">
              <div>
                <h4>Today's Adherence Checklist</h4>
                <span>{checkedHabits.length} of {DAILY_HABITS.length} habits completed ({habitPct}%)</span>
              </div>
              <button
                type="button"
                className="table-icon-btn"
                title="Reset daily checklist"
                onClick={() => setCheckedHabits([])}
              >
                <RotateCcw size={14} />
              </button>
            </div>

            <div className="habit-progress-bar">
              <div className="habit-progress-fill" style={{ width: `${habitPct}%` }} />
            </div>

            <div className="habit-list">
              {DAILY_HABITS.map((h) => {
                const done = checkedHabits.includes(h.id);
                return (
                  <button
                    key={h.id}
                    type="button"
                    className={`habit-check-row ${done ? "done" : ""}`}
                    onClick={() => toggleHabit(h.id)}
                  >
                    {done ? <CheckSquare size={17} /> : <Square size={17} />}
                    <span>{h.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
