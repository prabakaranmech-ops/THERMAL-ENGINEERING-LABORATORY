import { ExperimentSpec } from '../types/lab';

export const EXPERIMENTS_PART_2: ExperimentSpec[] = [
  // ==========================================================================
  // EXP 5: MORSE TEST ON MULTI-CYLINDER PETROL ENGINE
  // ==========================================================================
  {
    id: 'morse-test',
    code: 'EXP-05',
    title: 'Morse Test on Multi-Cylinder Petrol Engine',
    shortTitle: 'Morse Test (4-Cyl SI)',
    category: 'Multi-Cylinder Indicated Power',
    difficulty: 'Undergraduate',
    estimatedMinutes: 40,
    has3DApparatus: true,
    aim: 'To determine the Indicated Power (IP), Frictional Power (FP), and Mechanical Efficiency of a 4-cylinder 4-stroke petrol engine using the Morse Test.',
    introduction:
      'Measuring Indicated Power directly requires high-speed piezoelectric cylinder pressure transducers and P-V indicator cards for every cylinder. For multi-cylinder Spark-Ignition (Petrol) engines, the Morse Test provides an elegant, non-intrusive mechanical alternative: by sequentially short-circuiting the spark plug of one cylinder at a time while adjusting dynamometer load to maintain constant engine speed and throttle opening, the contribution of each cylinder to total Indicated Power can be isolated.',
    practicalRelevance:
      'The Morse Test quickly diagnoses cylinder-to-cylinder power imbalance (faulty spark plug, leaking valves, or uneven fuel distribution) and determines engine mechanical efficiency without dismantling the cylinder head.',
    objectives: [
      'Run a 4-cylinder 4-stroke petrol engine at fixed throttle opening and constant rated RPM using a hydraulic dynamometer.',
      'Sequentially cut out ignition to Cylinders 1, 2, 3, and 4 while adjusting brake load to hold speed constant.',
      'Calculate individual cylinder Indicated Power (IP₁, IP₂, IP₃, IP₄), Total IP, Frictional Power (FP), and Mechanical Efficiency (η_mech).',
      'Compare cylinder-by-cylinder indicated output to identify misfire or distribution imbalance.',
    ],
    theory: {
      principle:
        'When all 4 cylinders fire at constant speed N and constant throttle, Total Brake Power is BP_total = (IP₁ + IP₂ + IP₃ + IP₄) − FP. When Cylinder 1 is cut off (spark grounded), it stops producing indicated work while pumping and rubbing friction FP remain essentially unchanged because engine speed N is kept constant. Thus BP₁_cut = (IP₂ + IP₃ + IP₄) − FP. Subtracting yields IP₁ = BP_total − BP₁_cut.',
      physicalInterpretation:
        'Because FP depends predominantly on engine speed N and piston/bearing velocity, keeping N strictly identical across all 5 runs (all firing + 4 individual cut-outs) cancels FP out of the difference.',
      equations: [
        {
          id: 'eq5-1',
          title: 'Hydraulic Dynamometer Brake Power',
          formula: 'BP = (W × N) / C_dyne',
          description: 'Where W is dynamometer load (kg), N is speed (RPM), and C_dyne = 2000 for the laboratory hydraulic dynamometer.',
        },
        {
          id: 'eq5-2',
          title: 'Individual Cylinder Indicated Power',
          formula: 'IP_i = BP_total − BP_i(cut)   (for i = 1, 2, 3, 4)',
          description: 'Drop in Brake Power when cylinder i is misfired at constant speed.',
        },
        {
          id: 'eq5-3',
          title: 'Total Indicated & Frictional Power',
          formula: 'IP_total = IP₁ + IP₂ + IP₃ + IP₄ ,   FP = IP_total − BP_total',
          description: 'Sum of individual cylinder indicated powers minus total shaft brake power gives engine friction.',
        },
        {
          id: 'eq5-4',
          title: 'Mechanical Efficiency',
          formula: 'η_mech = (BP_total / IP_total) × 100',
          description: 'Fraction of indicated cylinder power delivered at the output coupling.',
        },
      ],
      variables: [
        { symbol: 'W_total', name: 'Dynamometer Load (All 4 Cylinders Firing)', unit: 'kg' },
        { symbol: 'W_i(cut)', name: 'Dynamometer Load with Cylinder i Cut Out', unit: 'kg' },
        { symbol: 'N', name: 'Constant Governed Test Speed', unit: 'RPM' },
        { symbol: 'IP_i', name: 'Indicated Power of Cylinder i', unit: 'kW' },
      ],
      assumptions: [
        'Frictional and pumping power remain identical when one cylinder is motored (cut off) at constant RPM.',
        'Throttle opening remains untouched throughout the 5-step test sequence.',
        'Spark plug shorting completely suppresses combustion in the targeted cylinder.',
      ],
      limitations:
        'In reality, motoring a non-firing cylinder slightly alters its pumping loop and cylinder wall friction; thus Morse Test FP carries a ~3–5% approximation relative to direct P-V indication.',
    },
    apparatus: [
      {
        name: '4-Cylinder 4-Stroke Petrol (SI) Engine',
        role: 'Inline-4 spark-ignition engine with 1-3-4-2 firing order.',
        specification: '1200 cc, Water-cooled, 4-cylinder overhead valve',
        category: 'Primary Unit',
      },
      {
        name: 'Hydraulic Dynamometer',
        role: 'Absorbs engine power by fluid shear and permits rapid load adjustment to restore constant RPM.',
        specification: 'Dynamometer Constant C = 2000',
        category: 'Loading / Auxiliary',
      },
      {
        name: 'Spark Plug Cut-Out Switch Panel (Cyl 1–4)',
        role: 'Individually grounds high-tension ignition leads to cut out one cylinder at a time.',
        specification: '4-channel insulated grounding switches',
        category: 'Instrumentation',
      },
      {
        name: 'Digital Tachometer & Load Indicator',
        role: 'Verifies exact return to constant test speed N after each cut-out.',
        specification: '0–5000 RPM, ±1 RPM accuracy',
        category: 'Instrumentation',
      },
    ],
    procedure: [
      'Set the Throttle Opening (%) and Target Test Speed (e.g., 1800 or 2000 RPM) with all 4 cylinders firing.',
      'Observe the stabilized Dynamometer Load W_total and total Brake Power BP_total.',
      'Cut out Cylinder 1 using the interactive Spark Cut-Out Switch; note that dynamometer load drops to hold RPM constant — record W₁_cut.',
      'Restore Cylinder 1 and repeat sequentially for Cylinder 2, Cylinder 3, and Cylinder 4 (or click "Run Guided 5-Step Sequence" to execute all 5 measurements automatically).',
      'Click "Record Trial Reading" to log the full 5-reading Morse Test set into the Observation Table.',
      'Inspect individual cylinder IP₁–IP₄ bars, Total IP, Frictional Power, and Mechanical Efficiency.',
    ],
    controls: [
      { key: 'throttlePct', label: 'Carburetor Throttle Opening', unit: '%', type: 'slider', min: 25, max: 100, step: 5, defaultValue: 75 },
      { key: 'targetRpm', label: 'Constant Test Speed (N)', unit: 'RPM', type: 'slider', min: 1200, max: 2600, step: 100, defaultValue: 1800 },
    ],
    observationColumns: [
      { key: 'throttlePct', label: 'Throttle', unit: '%', kind: 'measured', decimals: 0, editable: true, min: 10, max: 100 },
      { key: 'rpm', label: 'Speed N', unit: 'RPM', kind: 'measured', decimals: 0, editable: true, min: 800, max: 3500 },
      { key: 'wTotalKg', label: 'W_all', unit: 'kg', kind: 'measured', decimals: 2, editable: true, min: 0, max: 50 },
      { key: 'w1CutKg', label: 'W_1cut', unit: 'kg', kind: 'measured', decimals: 2, editable: true, min: 0, max: 50 },
      { key: 'w2CutKg', label: 'W_2cut', unit: 'kg', kind: 'measured', decimals: 2, editable: true, min: 0, max: 50 },
      { key: 'w3CutKg', label: 'W_3cut', unit: 'kg', kind: 'measured', decimals: 2, editable: true, min: 0, max: 50 },
      { key: 'w4CutKg', label: 'W_4cut', unit: 'kg', kind: 'measured', decimals: 2, editable: true, min: 0, max: 50 },
      { key: 'bpTotal', label: 'BP_total', unit: 'kW', kind: 'calculated', decimals: 3 },
      { key: 'totalIp', label: 'Total IP', unit: 'kW', kind: 'calculated', decimals: 3 },
      { key: 'fpKw', label: 'FP', unit: 'kW', kind: 'calculated', decimals: 3 },
      { key: 'mechEff', label: 'η_mech', unit: '%', kind: 'calculated', decimals: 2 },
    ],
    graphs: [
      {
        id: 'morse-power-breakdown',
        title: 'BP, Total IP, and Frictional Power vs Throttle Setting',
        subtitle: 'Comparison of Indicated Power, Brake Power, and Friction across test trials',
        type: 'bar',
        xKey: 'throttlePct',
        xLabel: 'Throttle Opening',
        xUnit: '%',
        yLabel: 'Power',
        yUnit: 'kW',
        series: [
          { dataKey: 'totalIp', name: 'Total Indicated Power (IP)', color: '#0f294a', unit: 'kW' },
          { dataKey: 'bpTotal', name: 'Brake Power (BP)', color: '#0d9488', unit: 'kW' },
          { dataKey: 'fpKw', name: 'Frictional Power (FP)', color: '#d97706', unit: 'kW' },
        ],
      },
      {
        id: 'cylinder-ip-balance',
        title: 'Individual Cylinder Indicated Power (IP₁–IP₄)',
        subtitle: 'Cylinder-to-cylinder power contribution across recorded trials',
        type: 'line',
        xKey: 'trialNo',
        xLabel: 'Trial Number',
        xUnit: '#',
        yLabel: 'Cylinder IP',
        yUnit: 'kW',
        series: [
          { dataKey: 'ip1', name: 'Cyl 1 IP', color: '#0284c7', unit: 'kW' },
          { dataKey: 'ip2', name: 'Cyl 2 IP', color: '#0d9488', unit: 'kW' },
          { dataKey: 'ip3', name: 'Cyl 3 IP', color: '#7c3aed', unit: 'kW' },
          { dataKey: 'ip4', name: 'Cyl 4 IP', color: '#d97706', unit: 'kW' },
        ],
      },
    ],
    vivaQuestions: [
      { id: 'v5-1', topic: 'Applicability', question: 'Why is the Morse Test applicable only to multi-cylinder engines and not single-cylinder engines?', answer: 'If you cut off ignition in a single-cylinder engine, the engine stalls completely and stops running. At least 2 or more cylinders are needed to keep the crankshaft rotating while one cylinder is cut out.' },
      { id: 'v5-2', topic: 'Procedure', question: 'Why must the engine speed N be maintained strictly constant after cutting out a cylinder?', answer: 'Frictional Power (FP) varies significantly with engine speed. Holding N identical ensures FP cancels out when subtracting BP_cut from BP_total.' },
      { id: 'v5-3', topic: 'Theory', question: 'Why is the Morse Test generally performed on SI (petrol) engines rather than CI (diesel) engines?', answer: 'Cutting out a spark plug wire on a petrol engine immediately stops combustion cleanly. On mechanical diesel engines, cutting high-pressure fuel injection without damaging the pump or causing governor hunting is harder.' },
      { id: 'v5-4', topic: 'Firing Order', question: 'What is the standard firing order of an inline 4-cylinder 4-stroke engine and why?', answer: '1-3-4-2 (or 1-2-4-3). It spaces power strokes evenly every 180° of crank rotation and minimizes primary/secondary rocking moments and torsional vibration.' },
      { id: 'v5-5', topic: 'Diagnostics', question: 'If cutting out Cylinder 2 produces almost no drop in Brake Power, what does that indicate?', answer: 'Cylinder 2 was already misfiring or producing negligible power due to a fouled spark plug, burnt exhaust valve, or blown head gasket.' },
      { id: 'v5-6', topic: 'Throttle', question: 'Why must the throttle valve position remain fixed during the entire Morse Test?', answer: 'Changing throttle alters intake manifold pressure and pumping work, which changes the indicated power of the remaining firing cylinders and invalidates the subtraction.' },
      { id: 'v5-7', topic: 'Accuracy', question: 'Is the Frictional Power measured by the Morse Test slightly higher or lower than true FP?', answer: 'Slightly inaccurate (~3–5%): when a cylinder is cut off, the loss of high gas pressure reduces piston-ring normal force (lowering rubbing friction), while lack of expansion alters pumping work.' },
      { id: 'v5-8', topic: 'Dynamometer', question: 'Why is a hydraulic dynamometer preferred for the Morse Test?', answer: 'A hydraulic dynamometer allows smooth, rapid adjustment of water sluice gates to bring RPM back to the exact test speed within seconds after cutting out a cylinder.' },
      { id: 'v5-9', topic: 'Calculations', question: 'Why is IP₁ + IP₂ + IP₃ + IP₄ greater than BP_total?', answer: 'Because Total Indicated Power includes the mechanical power consumed internally by bearing friction, piston ring rubbing, valve train drive, and pumping losses (FP).' },
      { id: 'v5-10', topic: 'Efficiency', question: 'What happens to Mechanical Efficiency as throttle opening increases at constant speed?', answer: 'Because FP stays roughly constant at fixed RPM while BP increases with wider throttle opening, η_mech = BP / (BP + FP) increases significantly.' },
    ],
    learningResources: {
      keyFormulas: [
        { title: 'Cylinder i Indicated Power', formula: 'IP_i = BP_total − BP_i(cut)', note: 'Requires constant N and constant throttle.' },
        { title: 'Frictional Power', formula: 'FP = Σ IP_i − BP_total', note: 'Sum of all 4 cylinder IPs minus total shaft BP.' },
        { title: 'Mechanical Efficiency', formula: 'η_mech = (BP_total / Σ IP_i) × 100%', note: 'Typically 72%–86% depending on throttle.' },
      ],
      terminology: [
        { term: 'Firing Order', definition: 'Sequence in which power strokes occur across cylinders (1-3-4-2 for inline-4).' },
        { term: 'Cylinder Cut-Out', definition: 'Grounding spark ignition to disable combustion in a single cylinder.' },
      ],
      commonErrors: [
        'Forgetting to readjust the hydraulic dynamometer load back to the exact target RPM before reading W_cut.',
        'Leaving two cylinders cut out simultaneously instead of restoring the previous cylinder.',
      ],
      troubleshooting: [
        { issue: 'Computed IP for one cylinder is zero or negative', cause: 'W_cut entered larger than W_total.', remedy: 'Verify that W_cut is always less than W_total when throttle is fixed.' },
      ],
      safetyGuidance: [
        'Use insulated spark plug cut-out switches; never pull high-tension leads bare-handed while running (up to 30 kV ignition voltage).',
        'Ensure exhaust extraction fan is active to vent unburnt petrol vapour during cylinder cut-out.',
      ],
      applications: [
        'Automotive engine diagnostics and cylinder balance testing.',
        'Determining mechanical losses in multi-cylinder generator engines.',
      ],
    },
    defaultConclusion:
      'The Morse Test was successfully conducted on the 4-cylinder 4-stroke petrol engine at constant speed. Individual cylinder indicated powers (IP₁–IP₄) were isolated by sequential spark cut-out, demonstrating balanced cylinder contributions (~1-3-4-2 firing) and yielding an engine mechanical efficiency around 78%–83% at high throttle.',
  },

  // ==========================================================================
  // EXP 6: RETARDATION TEST ON A DIESEL ENGINE
  // ==========================================================================
  {
    id: 'retardation-test',
    code: 'EXP-06',
    title: 'Retardation Test on a Diesel Engine',
    shortTitle: 'Retardation Test',
    category: 'Friction & Flywheel Dynamics',
    difficulty: 'Undergraduate',
    estimatedMinutes: 35,
    has3DApparatus: true,
    aim: 'To determine the Frictional Power (FP) and Moment of Inertia (I) of the rotating flywheel assembly of a single-cylinder diesel engine by the Retardation (Running-Down) Test.',
    introduction:
      'Unlike multi-cylinder engines, a single-cylinder diesel engine cannot undergo a Morse Test. Instead, its Frictional Power (FP) and Flywheel Moment of Inertia (I) can be determined accurately through a Retardation (Coast-Down) Test. When fuel supply is suddenly cut off while running at rated speed, the kinetic energy stored in the heavy flywheel dissipates against internal engine friction alone (time t₁) or against internal friction plus a known external brake torque (time t₂).',
    practicalRelevance:
      'Provides a direct mechanical measurement of engine friction losses and experimental verification of rotating flywheel inertia for single-cylinder engines and rotating machinery.',
    objectives: [
      'Bring the diesel engine to rated speed N₁ (e.g., 1500 RPM) under no load, cut off fuel supply, and measure coast-down time t₁ to reach N₂ (e.g., 1000 RPM).',
      'Repeat the fuel cut-off run-down with a known brake load W applied on the rope brake drum to measure faster coast-down time t₂.',
      'Calculate Frictional Torque (T_f), Frictional Power (FP) at mean speed, and Flywheel Moment of Inertia (I).',
      'Analyze deceleration curves ω(t) under unloaded and loaded retardation.',
    ],
    theory: {
      principle:
        'During deceleration, rate of change of rotational kinetic energy equals opposing torque times angular velocity: −I · (dω/dt) = T_resisting. Over the same speed drop Δω = ω₁ − ω₂, the average angular deceleration rate is inversely proportional to coast-down time: I·Δω/t₁ = T_f (no load) and I·Δω/t₂ = T_f + T_b (loaded). Eliminating I·Δω gives T_f directly.',
      physicalInterpretation:
        'Adding brake torque T_b accelerates deceleration (t₂ < t₁). Comparing the two run-down times isolates the unknown internal frictional torque T_f in terms of known brake torque T_b.',
      equations: [
        {
          id: 'eq6-1',
          title: 'Applied Brake Torque (T_b)',
          formula: 'T_b = (W − S) · g · R_eff',
          description: 'External retarding torque applied during the loaded run-down.',
        },
        {
          id: 'eq6-2',
          title: 'Engine Frictional Torque (T_f)',
          formula: 'T_f = T_b × [ t₂ / (t₁ − t₂) ]',
          description: 'Derived from equating I·Δω = T_f·t₁ = (T_f + T_b)·t₂.',
        },
        {
          id: 'eq6-3',
          title: 'Frictional Power at Mean Speed',
          formula: 'FP = (2π · N_mean · T_f) / 60000 ,   N_mean = (N₁ + N₂)/2',
          description: 'Power consumed by bearing, piston-ring, and pumping friction in kW.',
        },
        {
          id: 'eq6-4',
          title: 'Moment of Inertia of Flywheel & Rotating Parts',
          formula: 'I = (T_f · t₁) / (ω₁ − ω₂) ,   ω = 2πN/60',
          description: 'Experimental rotational inertia in kg·m².',
        },
      ],
      variables: [
        { symbol: 'N₁, N₂', name: 'Upper & Lower Speed Bounds for Timing', unit: 'RPM' },
        { symbol: 't₁', name: 'No-Load Retardation Time (N₁ → N₂)', unit: 's' },
        { symbol: 't₂', name: 'Loaded Retardation Time (N₁ → N₂)', unit: 's' },
        { symbol: 'T_f, T_b', name: 'Frictional Torque & Applied Brake Torque', unit: 'N·m' },
        { symbol: 'I', name: 'Flywheel Moment of Inertia', unit: 'kg·m²' },
      ],
      assumptions: [
        'Frictional torque T_f remains approximately constant over the speed band N₁ to N₂.',
        'Fuel cut-off stops combustion instantly on the next cycle.',
        'Brake load remains steady during the loaded coast-down interval.',
      ],
      limitations:
        'Uses a lumped constant-friction torque ODE rather than crank-angle resolved cyclic compression-expansion torque ripples during coast-down.',
    },
    apparatus: [
      {
        name: 'Single-Cylinder Diesel Engine with Heavy Flywheel',
        role: 'Stores rotational kinetic energy ½ I ω² to sustain coast-down after fuel cut-off.',
        specification: 'Flywheel I ≈ 0.30–0.40 kg·m², Rated 1500 RPM',
        category: 'Primary Unit',
      },
      {
        name: 'Fuel Rack Cut-Off Lever',
        role: 'Instantly cuts fuel delivery to zero at the start of the retardation test.',
        specification: 'Mechanical governor stop lever',
        category: 'Loading / Auxiliary',
      },
      {
        name: 'Rope Brake Dynamometer',
        role: 'Applies known external braking torque T_b for the second run-down.',
        specification: 'R_eff = 0.16 m',
        category: 'Loading / Auxiliary',
      },
      {
        name: 'Digital Tachometer & Precision Stopwatch',
        role: 'Records exact elapsed time between speed markers N₁ and N₂.',
        specification: '0.01 s stopwatch resolution',
        category: 'Instrumentation',
      },
    ],
    procedure: [
      'Select upper speed N₁ (1500 RPM), lower speed N₂ (1000 RPM), and desired loaded test weight W (e.g., 6 kg).',
      'Click "Run No-Load Coast-Down (t₁)" — the engine runs up to N₁, fuel cuts off automatically, and the live stopwatch times the coast-down to N₂.',
      'Once t₁ is captured, click "Run Loaded Coast-Down (t₂)" — the brake weight W is applied as fuel cuts off, timing the faster deceleration to N₂.',
      'Observe both coast-down curves plotted live on the tachometer chart.',
      'Click "Record Trial Reading" to save t₁, t₂, and brake load into the Observation Table and test another brake weight.',
    ],
    controls: [
      { key: 'n1Rpm', label: 'Upper Speed Marker (N₁)', unit: 'RPM', type: 'slider', min: 1300, max: 1700, step: 50, defaultValue: 1500 },
      { key: 'n2Rpm', label: 'Lower Speed Marker (N₂)', unit: 'RPM', type: 'slider', min: 700, max: 1150, step: 50, defaultValue: 1000 },
      { key: 'loadKg', label: 'Loaded Run Brake Weight (W)', unit: 'kg', type: 'slider', min: 3, max: 12, step: 1, defaultValue: 6 },
      { key: 'flywheelInertia', label: 'Flywheel Rig Inertia (I)', unit: 'kg·m²', type: 'slider', min: 0.24, max: 0.48, step: 0.02, defaultValue: 0.34 },
    ],
    observationColumns: [
      { key: 'n1Rpm', label: 'N₁', unit: 'RPM', kind: 'measured', decimals: 0, editable: true, min: 1000, max: 2200 },
      { key: 'n2Rpm', label: 'N₂', unit: 'RPM', kind: 'measured', decimals: 0, editable: true, min: 400, max: 1500 },
      { key: 'loadKg', label: 'Load W', unit: 'kg', kind: 'measured', decimals: 1, editable: true, min: 1, max: 20 },
      { key: 'springKg', label: 'Spring S', unit: 'kg', kind: 'measured', decimals: 2, editable: true, min: 0, max: 5 },
      { key: 't1Sec', label: 'Time t₁ (No Load)', unit: 's', kind: 'measured', decimals: 2, editable: true, min: 1, max: 120 },
      { key: 't2Sec', label: 'Time t₂ (Loaded)', unit: 's', kind: 'measured', decimals: 2, editable: true, min: 0.5, max: 60 },
      { key: 'tbNm', label: 'Brake Torque T_b', unit: 'N·m', kind: 'calculated', decimals: 2 },
      { key: 'tfNm', label: 'Friction Torque T_f', unit: 'N·m', kind: 'calculated', decimals: 2 },
      { key: 'fpKw', label: 'Frictional Power', unit: 'kW', kind: 'calculated', decimals: 3 },
      { key: 'inertiaKgM2', label: 'Inertia I', unit: 'kg·m²', kind: 'calculated', decimals: 3 },
    ],
    graphs: [
      {
        id: 'retardation-times',
        title: 'Loaded Coast-Down Time (t₂) vs Applied Brake Load',
        subtitle: 'Higher braking torque reduces deceleration duration t₂',
        type: 'line',
        xKey: 'loadKg',
        xLabel: 'Applied Brake Load (W)',
        xUnit: 'kg',
        yLabel: 'Coast-Down Time',
        yUnit: 's',
        series: [
          { dataKey: 't1Sec', name: 'No-Load Time t₁ (s)', color: '#0f294a', unit: 's', dashed: true },
          { dataKey: 't2Sec', name: 'Loaded Time t₂ (s)', color: '#0d9488', unit: 's' },
        ],
      },
      {
        id: 'tf-and-inertia',
        title: 'Calculated Friction Torque & Flywheel Inertia Across Trials',
        subtitle: 'Consistency check of T_f and I across varying brake loads',
        type: 'bar',
        xKey: 'loadKg',
        xLabel: 'Brake Load (W)',
        xUnit: 'kg',
        yLabel: 'Torque / Inertia',
        yUnit: 'N·m | kg·m²',
        series: [
          { dataKey: 'tfNm', name: 'Friction Torque T_f (N·m)', color: '#0284c7', unit: 'N·m' },
          { dataKey: 'fpKw', name: 'Frictional Power (kW)', color: '#d97706', unit: 'kW' },
        ],
      },
    ],
    vivaQuestions: [
      { id: 'v6-1', topic: 'Principle', question: 'What is the fundamental physical principle behind the Retardation Test?', answer: 'When fuel is cut off, the rate of decrease of flywheel rotational kinetic energy equals the power absorbed by resisting torques (friction alone in run 1, and friction plus known brake torque in run 2).' },
      { id: 'v6-2', topic: 'Flywheel', question: 'Why does a single-cylinder diesel engine need a heavy flywheel?', answer: 'A 4-stroke single-cylinder engine produces only one power stroke per two revolutions; a high-inertia flywheel stores energy during expansion and releases it during suction, compression, and exhaust to limit speed fluctuations.' },
      { id: 'v6-3', topic: 'Accuracy', question: 'Why should N₁ and N₂ be chosen close to the normal operating speed of the engine?', answer: 'Frictional torque varies slightly with speed (lubrication regime & windage); keeping the speed band narrow around rated speed ensures T_f is representative of normal running friction.' },
      { id: 'v6-4', topic: 'Comparison', question: 'Compare the Retardation Test and the Willans Line method for finding FP.', answer: 'Willans Line plots fuel rate vs BP at constant speed and extrapolates to zero fuel, whereas Retardation Test directly measures kinetic energy deceleration after fuel cut-off and also determines flywheel inertia I.' },
      { id: 'v6-5', topic: 'Dynamics', question: 'How does t₂ compare to t₁ and why?', answer: 't₂ is always strictly less than t₁ because the total retarding torque (T_f + T_b) during the loaded run is greater than T_f alone.' },
      { id: 'v6-6', topic: 'Compression', question: 'Does compression-expansion pumping affect the deceleration curve?', answer: 'Yes, air compressed and expanded on each stroke acts as an air spring with minor hysteresis/blow-by loss, which is lumped into the engine\'s effective motoring frictional torque T_f.' },
      { id: 'v6-7', topic: 'Units', question: 'What are the SI units of Moment of Inertia I and how is ω converted from RPM?', answer: 'I is in kg·m², and angular velocity ω = (2π · N) / 60 in rad/s.' },
      { id: 'v6-8', topic: 'Errors', question: 'What happens if the brake load W is applied before fuel is cut off?', answer: 'The engine governor will open the fuel rack to carry the load, and if applied too gently or inconsistently, timing errors occur; load should be ready and fuel cut off cleanly at N₁.' },
      { id: 'v6-9', topic: 'Speed', question: 'At what speed is the calculated Frictional Power (FP) valid?', answer: 'It represents the mean Frictional Power at N_mean = (N₁ + N₂) / 2.' },
      { id: 'v6-10', topic: 'Applications', question: 'Where else is the retardation / coast-down test used in engineering?', answer: 'In electric motors, steam turbines, and automotive chassis dynamometer road-load coast-down testing to determine bearing, aerodynamic, and rolling resistance losses.' },
    ],
    learningResources: {
      keyFormulas: [
        { title: 'Frictional Torque', formula: 'T_f = T_b · t₂ / (t₁ − t₂)', note: 'Always ensure t₁ > t₂.' },
        { title: 'Moment of Inertia', formula: 'I = (T_f · t₁) / (ω₁ − ω₂)', note: 'ω = 2πN / 60 rad/s.' },
        { title: 'Frictional Power', formula: 'FP = 2π · N_mean · T_f / 60000', note: 'Result in kW.' },
      ],
      terminology: [
        { term: 'Coast-Down / Run-Down', definition: 'Unpowered deceleration of a rotating machine under resistive losses.' },
        { term: 'Moment of Inertia (I)', definition: 'Rotational analogue of mass (Σ m·r²) governing resistance to angular acceleration.' },
      ],
      commonErrors: [
        'Starting the stopwatch too late after N₁ or stopping after N₂.',
        'Forgetting to convert RPM to rad/s when computing Moment of Inertia I.',
      ],
      troubleshooting: [
        { issue: 't₂ equals or exceeds t₁', cause: 'Brake load W was zero or misrecorded.', remedy: 'Ensure a positive brake load (e.g., 4–10 kg) is applied during Run 2.' },
      ],
      safetyGuidance: [
        'Do not stand in the plane of rotation of the flywheel during high-speed run-down.',
        'Keep hands clear of the rope brake hanger while deceleration occurs.',
      ],
      applications: [
        'Single-cylinder IC engine friction characterization.',
        'Turbomachinery and motor bearing loss quantification.',
      ],
    },
    defaultConclusion:
      'The Retardation Test was successfully executed on the diesel engine between 1500 RPM and 1000 RPM. By comparing no-load coast-down time t₁ against loaded coast-down time t₂, the engine frictional torque T_f, frictional power FP, and flywheel moment of inertia I were consistently determined.',
  },

  // ==========================================================================
  // EXP 7: DETERMINATION OF COP OF A REFRIGERATION SYSTEM
  // ==========================================================================
  {
    id: 'refrigeration-cop',
    code: 'EXP-07',
    title: 'Determination of COP of a Refrigeration System',
    shortTitle: 'Refrigeration COP (VCRS)',
    category: 'Refrigeration & Air Conditioning',
    difficulty: 'Undergraduate',
    estimatedMinutes: 45,
    imagePath: '/src/assets/images/apparatus_vcrs_rig_1797495031181.jpg',
    aim: 'To determine the Actual Coefficient of Performance (COP), Theoretical Cycle COP, Carnot COP, and Relative COP of a Vapour Compression Refrigeration System (VCRS) test rig using R-134a.',
    introduction:
      'A Vapour Compression Refrigeration System (VCRS) transfers thermal energy from a low-temperature space (evaporator chiller) to a high-temperature environment (condenser) using mechanical compressor work. Because refrigeration machines move heat rather than convert it to work, performance is measured by the Coefficient of Performance (COP) — the ratio of desired refrigerating effect (Q_e) to electrical compressor power input (W_c).',
    practicalRelevance:
      'COP directly governs electrical energy efficiency of domestic refrigerators, HVAC chillers, cold-storage warehouses, and industrial process cooling plants.',
    objectives: [
      'Observe the four thermodynamic processes of the VCRS cycle: isentropic/polytropic compression (1→2), constant-pressure condensation (2→3), isenthalpic throttling (3→4), and constant-pressure evaporation (4→1).',
      'Measure suction/discharge pressures (P₁, P₂), 4-point cycle temperatures (T₁–T₄), evaporator water cooling rate, and compressor energy-meter revolution time.',
      'Compute Actual Refrigerating Effect (Q_e), Compressor Work (W_c), Actual COP, Carnot COP, and Relative COP.',
      'Analyze how evaporator heater load and condenser cooling affect system pressures and COP.',
    ],
    theory: {
      principle:
        'Liquid refrigerant R-134a enters the evaporator at low pressure P₁ and temperature T₄, absorbing latent heat from the insulated water/brine chiller tank (and optional electric heater load). The vapour is compressed to high pressure P₂ (T₂), condensed back into subcooled liquid in the air-cooled condenser (T₃), and throttled across the expansion valve back to P₁.',
      physicalInterpretation:
        'As condenser pressure P₂ increases (poor condenser cooling or high ambient temperature), compressor pressure ratio P₂/P₁ rises, increasing compressor work W_c and reducing COP. Conversely, higher evaporator temperature increases suction density and refrigerating capacity.',
      equations: [
        {
          id: 'eq7-1',
          title: 'Actual Refrigerating Effect (Q_e)',
          formula: 'Q_e = [ m_w · C_pw · (T_wi − T_wf) / Δt ] + Q_heater',
          description: 'Total thermal rate extracted from the chiller tank water plus steady heater load (kW).',
        },
        {
          id: 'eq7-2',
          title: 'Compressor Power Input via Energy Meter (W_c)',
          formula: 'W_c = (n_rev × 3600) / (EMC × t_rev)',
          description: 'Electrical power (kW) from counting n_rev blinks/revolutions in t_rev seconds (EMC = 3200 rev/kWh).',
        },
        {
          id: 'eq7-3',
          title: 'Actual & Carnot COP',
          formula: 'COP_actual = Q_e / W_c ,   COP_Carnot = T_L / (T_H − T_L)',
          description: 'Absolute Kelvin temperatures T_L (evaporator) and T_H (condenser) define the theoretical thermodynamic ceiling.',
        },
        {
          id: 'eq7-4',
          title: 'Relative Coefficient of Performance',
          formula: 'COP_relative = (COP_actual / COP_Carnot) × 100',
          description: 'Measures how closely the real VCRS rig approaches an ideal reversible Carnot refrigerator.',
        },
      ],
      variables: [
        { symbol: 'P₁, P₂', name: 'Evaporator (Low) & Condenser (High) Pressures', unit: 'bar' },
        { symbol: 'T₁, T₂, T₃, T₄', name: 'Cycle State Temperatures (Suction, Discharge, Cond. Out, Evap. In)', unit: '°C' },
        { symbol: 'T_wi, T_wf', name: 'Chiller Water Initial & Final Temperatures over Δt', unit: '°C' },
        { symbol: 'EMC', name: 'Energy Meter Constant (3200 imp/kWh)', unit: 'imp/kWh' },
      ],
      assumptions: [
        'Steady-state continuous refrigerant mass flow around the closed loop.',
        'Isenthalpic throttling across the expansion device (h₄ = h₃).',
        'Negligible ambient heat infiltration into the polyurethane-insulated chiller tank.',
      ],
      limitations:
        'Thermodynamic enthalpies of R-134a are evaluated via calibrated saturation/superheat correlation curves rather than full NIST REFPROP Helmholtz-energy tables.',
    },
    apparatus: [
      {
        name: 'Hermetically Sealed Reciprocating Compressor',
        role: 'Compresses low-pressure R-134a suction vapour to high-pressure discharge vapour.',
        specification: 'R-134a refrigerant, ~0.45 kW nominal',
        category: 'Primary Unit',
      },
      {
        name: 'Finned-Tube Air-Cooled Condenser with Axial Fan',
        role: 'Rejects superheat and latent heat of condensation to laboratory air.',
        specification: 'Copper coil + aluminum louver fins',
        category: 'Primary Unit',
      },
      {
        name: 'Thermostatic Expansion Valve (TXV) / Capillary Tube',
        role: 'Throttles high-pressure liquid refrigerant adiabatically to evaporator pressure.',
        specification: 'Isenthalpic pressure drop device',
        category: 'Loading / Auxiliary',
      },
      {
        name: 'Insulated Evaporator Chiller Tank & Digital Panel',
        role: 'Houses cooling coil immersed in 15 kg water/brine with electric heater load, pressure gauges, and energy meter.',
        specification: '2 Bourdon gauges (LP/HP), 4-channel RTD display, EMC 3200',
        category: 'Instrumentation',
      },
    ],
    procedure: [
      'Ensure chiller tank is filled with known water mass m_w (e.g., 15 kg) and condenser fan is running.',
      'Adjust Evaporator Heater Load (W), Condenser Fan Speed (Low / Medium / High), and Ambient Temperature.',
      'Allow the VCRS loop to reach steady operating pressures P₁ and P₂ and observe refrigerant phase colors and T₁–T₄ readings.',
      'Record initial chiller water temperature T_wi, final temperature T_wf after Δt (600 s), and time for 10 energy-meter impulses.',
      'Click "Record Trial Reading" to log the test point and inspect Actual COP, Carnot COP, Relative COP, and Tonnage of Refrigeration.',
      'Compare multiple heater loads and condenser cooling settings on the P-h / COP charts.',
    ],
    controls: [
      { key: 'heaterLoadW', label: 'Evaporator Calorimeter Heater Load', unit: 'W', type: 'slider', min: 150, max: 1000, step: 50, defaultValue: 450 },
      {
        key: 'condenserFanSpeed',
        label: 'Condenser Fan Cooling Speed',
        unit: '',
        type: 'select',
        defaultValue: 'medium',
        options: [
          { label: 'Low Fan Speed', value: 'low' },
          { label: 'Medium Fan Speed', value: 'medium' },
          { label: 'High Fan Speed', value: 'high' },
        ],
      },
      { key: 'evapWaterMassKg', label: 'Chiller Water Mass (m_w)', unit: 'kg', type: 'slider', min: 10, max: 25, step: 1, defaultValue: 15 },
      { key: 'ambientTempC', label: 'Ambient Room Temperature', unit: '°C', type: 'slider', min: 20, max: 38, step: 1, defaultValue: 28 },
    ],
    observationColumns: [
      { key: 'heaterLoadW', label: 'Heater Load', unit: 'W', kind: 'measured', decimals: 0, editable: true, min: 0, max: 1500 },
      { key: 'pEvapBar', label: 'P₁ (LP)', unit: 'bar', kind: 'measured', decimals: 2, editable: true, min: 0.5, max: 8 },
      { key: 'pCondBar', label: 'P₂ (HP)', unit: 'bar', kind: 'measured', decimals: 2, editable: true, min: 5, max: 25 },
      { key: 't1C', label: 'T₁', unit: '°C', kind: 'measured', decimals: 1, editable: true, min: -25, max: 40 },
      { key: 't2C', label: 'T₂', unit: '°C', kind: 'measured', decimals: 1, editable: true, min: 20, max: 130 },
      { key: 't3C', label: 'T₃', unit: '°C', kind: 'measured', decimals: 1, editable: true, min: 15, max: 70 },
      { key: 't4C', label: 'T₄', unit: '°C', kind: 'measured', decimals: 1, editable: true, min: -30, max: 20 },
      { key: 'time10RevSec', label: 't (10 imp)', unit: 's', kind: 'measured', decimals: 2, editable: true, min: 5, max: 120 },
      { key: 'qeKw', label: 'Ref. Effect Q_e', unit: 'kW', kind: 'calculated', decimals: 3 },
      { key: 'wcKw', label: 'Comp. Power W_c', unit: 'kW', kind: 'calculated', decimals: 3 },
      { key: 'actualCop', label: 'Actual COP', unit: '—', kind: 'calculated', decimals: 2 },
      { key: 'carnotCop', label: 'Carnot COP', unit: '—', kind: 'calculated', decimals: 2 },
      { key: 'relCopPct', label: 'Relative COP', unit: '%', kind: 'calculated', decimals: 1 },
    ],
    graphs: [
      {
        id: 'cop-comparison',
        title: 'Actual COP vs Carnot Theoretical COP',
        subtitle: 'Variation of actual and Carnot COP with evaporator thermal load',
        type: 'line',
        xKey: 'heaterLoadW',
        xLabel: 'Evaporator Heater Load',
        xUnit: 'W',
        yLabel: 'Coefficient of Performance',
        yUnit: 'COP',
        series: [
          { dataKey: 'actualCop', name: 'Actual COP', color: '#0284c7', unit: '' },
          { dataKey: 'carnotCop', name: 'Carnot COP', color: '#0d9488', unit: '', dashed: true },
        ],
      },
      {
        id: 'qe-vs-wc',
        title: 'Refrigerating Effect (Q_e) & Compressor Work (W_c)',
        subtitle: 'Energy extraction rate versus electrical compressor power input',
        type: 'bar',
        xKey: 'heaterLoadW',
        xLabel: 'Evaporator Heater Load',
        xUnit: 'W',
        yLabel: 'Thermal / Electrical Rate',
        yUnit: 'kW',
        series: [
          { dataKey: 'qeKw', name: 'Refrigerating Effect Q_e (kW)', color: '#0284c7', unit: 'kW' },
          { dataKey: 'wcKw', name: 'Compressor Power W_c (kW)', color: '#d97706', unit: 'kW' },
        ],
      },
    ],
    vivaQuestions: [
      { id: 'v7-1', topic: 'Thermodynamics', question: 'Why can the COP of a refrigerator be greater than 1, whereas thermal efficiency of a heat engine is always less than 1?', answer: 'A heat engine converts heat to work, bounded by 1. A refrigerator transfers pre-existing low-grade heat from a cold space to a hot sink using work input; the moved heat Q_e often exceeds the work W_c by 2 to 4 times.' },
      { id: 'v7-2', topic: 'Expansion', question: 'Why is a throttling expansion valve (isenthalpic) used instead of an expansion turbine in small VCRS units?', answer: 'Liquid-vapour expansion produces tiny work relative to high friction/cost of a wet-phase turbine; a simple capillary tube or TXV achieves the required pressure/temperature drop reliably at low cost.' },
      { id: 'v7-3', topic: 'Cycle', question: 'Why is subcooling the liquid leaving the condenser (T₃ < T_sat) beneficial?', answer: 'Subcooling increases specific refrigerating effect (h₁ − h₄) without requiring extra compressor work, raising cycle COP and preventing flash gas ahead of the expansion valve.' },
      { id: 'v7-4', topic: 'Refrigerants', question: 'Why did R-134a replace R-12 in laboratory and domestic refrigeration?', answer: 'R-12 is a CFC with high Ozone Depletion Potential (ODP), whereas R-134a (an HFC) has zero ODP (though modern systems are now transitioning further to low-GWP R-600a/HFOs).' },
      { id: 'v7-5', topic: 'Condenser', question: 'What happens to COP if the condenser fan fails or ambient temperature rises sharply?', answer: 'Condenser temperature T_H and discharge pressure P₂ climb, increasing compressor work W_c and reducing refrigerating capacity, causing COP to drop sharply.' },
      { id: 'v7-6', topic: 'Units', question: 'Define one Ton of Refrigeration (1 TR) in kW and kJ/min.', answer: '1 TR is the heat extraction rate required to freeze 1 short ton (907.2 kg) of water at 0°C in 24 hours, equal to 3.517 kW or 211 kJ/min.' },
      { id: 'v7-7', topic: 'Compressor', question: 'Why must dry or slightly superheated vapour enter the compressor rather than wet vapour?', answer: 'Liquid droplets are incompressible; entering the cylinder causes "liquid slugging" that can fracture compressor valves, connecting rods, and wash away lubricating oil.' },
      { id: 'v7-8', topic: 'Carnot', question: 'Why is Actual COP always significantly lower than Carnot COP (Relative COP ~ 35%–55%)?', answer: 'Because of irreversible throttling across the expansion valve, non-isentropic compression losses, finite ΔT across condenser/evaporator coils, and electric motor inefficiency.' },
      { id: 'v7-9', topic: 'Measurement', question: 'How is compressor electrical power calculated using an energy meter?', answer: 'By timing n impulses/revolutions of the meter LED/disc: W_c (kW) = (n × 3600) / (EMC × t_sec).' },
      { id: 'v7-10', topic: 'Heat Pump', question: 'How is the COP of a Heat Pump related to the COP of a Refrigerator operating between the same temperatures?', answer: 'COP_HP = COP_Ref + 1 (since Q_condenser = Q_evaporator + W_compressor).' },
    ],
    learningResources: {
      keyFormulas: [
        { title: 'Actual COP', formula: 'COP_act = Q_e / W_c', note: 'Ratio of cooling rate (kW) to compressor power (kW).' },
        { title: 'Carnot COP', formula: 'COP_Carnot = T_L / (T_H − T_L)', note: 'Always use Kelvin (T°C + 273.15).' },
        { title: '1 Ton of Refrigeration', formula: '1 TR = 3.517 kW = 211 kJ/min', note: 'Standard HVAC capacity unit.' },
      ],
      terminology: [
        { term: 'Isenthalpic Throttling', definition: 'Constant-enthalpy pressure drop across an expansion valve (h₃ = h₄).' },
        { term: 'Subcooling & Superheating', definition: 'Cooling liquid below saturation temp (condenser) or heating vapour above saturation (evaporator).' },
      ],
      commonErrors: [
        'Using °C instead of Kelvin in the Carnot COP formula (causes completely wrong COP_max).',
        'Ignoring the electric heater load when steady-state water cooling ΔT is small.',
      ],
      troubleshooting: [
        { issue: 'Actual COP higher than Carnot COP', cause: 'Data entry error in Δt or t_rev.', remedy: 'Verify consistent time units (seconds) for both chiller cooling Δt and energy meter timing.' },
      ],
      safetyGuidance: [
        'Do not operate the compressor if discharge pressure P₂ exceeds 18 bar (high-pressure cutout threshold).',
        'Ensure chiller water is circulating or filled before energizing the evaporator heater.',
      ],
      applications: [
        'Commercial HVAC chillers, cold-storage plants, and supermarket refrigeration racks.',
        'Heat pump water heaters and automotive air-conditioning cycle benchmarking.',
      ],
    },
    defaultConclusion:
      'The performance evaluation of the Vapour Compression Refrigeration System using R-134a was successfully completed. Actual COP ranged between 2.4 and 3.3 depending on evaporator thermal load and condenser cooling rate, achieving a Relative COP of roughly 45%–55% against the ideal Carnot cycle.',
  },
];
