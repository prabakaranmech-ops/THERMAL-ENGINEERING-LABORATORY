import { ExperimentSpec } from '../types/lab';

export const EXPERIMENTS_PART_1: ExperimentSpec[] = [
  // ==========================================================================
  // EXP 1: VALVE TIMING AND PORT TIMING DIAGRAMS
  // ==========================================================================
  {
    id: 'valve-port-timing',
    code: 'EXP-01',
    title: 'Valve Timing and Port Timing Diagrams',
    shortTitle: 'Valve & Port Timing',
    category: 'Engine Kinematics & Gas Exchange',
    difficulty: 'Diploma / UG',
    estimatedMinutes: 30,
    has3DApparatus: true,
    aim: 'To plot the actual Valve Timing Diagram for a 4-stroke engine and the Port Timing Diagram for a 2-stroke engine, and determine crank angle durations and valve overlap.',
    introduction:
      'In an ideal reciprocating internal combustion engine, valves or ports are assumed to open and close instantaneously at Top Dead Centre (TDC) and Bottom Dead Centre (BDC). In real engines running at high speeds, gas inertia, finite valve-opening rates, and scavenging requirements demand early opening and delayed closing of valves and ports. A Valve Timing Diagram (for 4-stroke engines) and a Port Timing Diagram (for 2-stroke engines) map these exact angular events relative to crank rotation.',
    practicalRelevance:
      'Optimal valve and port timing maximizes volumetric efficiency, prevents exhaust back-pressure buildup, improves scavenging in 2-stroke units, and directly governs torque curve shape and emissions.',
    objectives: [
      'Measure and plot angular positions of Inlet Valve Opening (IVO), Inlet Valve Closing (IVC), Fuel Injection/Ignition, Exhaust Valve Opening (EVO), and Exhaust Valve Closing (EVC) for a 4-stroke engine.',
      'Measure and plot Inlet, Transfer, and Exhaust port opening and closing angles for a 2-stroke petrol engine.',
      'Determine valve overlap duration and effective suction, compression, expansion, and exhaust crank angles.',
      'Analyze how cam timing shifts affect piston displacement and cylinder gas exchange.',
    ],
    theory: {
      principle:
        'Because intake and exhaust gases possess inertia and valves require finite crank angles to achieve full lift, advancing EVO reduces pumping work during exhaust, delaying IVC exploits ram-charging at high speed, and overlapping IVO with EVC aids residual gas scavenging.',
      physicalInterpretation:
        'In a 4-stroke cycle (720° crank rotation = 2 crankshaft revolutions), the intake valve opens 10°–25° BTDC and closes 25°–45° ABDC. In a 2-stroke cycle (360° crank rotation), ports are uncovered symmetrically around BDC/TDC by the piston skirt and crown.',
      equations: [
        {
          id: 'eq1-1',
          title: 'Suction Stroke Crank Duration (4-Stroke)',
          formula: 'θ_suction = IVO + 180° + IVC',
          description: 'Total crank angle during which fresh air or charge enters the cylinder.',
        },
        {
          id: 'eq1-2',
          title: 'Valve Overlap Angle (4-Stroke)',
          formula: 'θ_overlap = IVO + EVC',
          description: 'Crank angle near TDC exhaust where both inlet and exhaust valves remain simultaneously open.',
        },
        {
          id: 'eq1-3',
          title: 'Exhaust Blowdown Angle (2-Stroke)',
          formula: 'θ_blowdown = EPO − TPO',
          description: 'Crank angle between Exhaust Port Opening and Transfer Port Opening allowing cylinder pressure to drop below crankcase pressure.',
        },
        {
          id: 'eq1-4',
          title: 'Instantaneous Piston Displacement',
          formula: 'x(θ) = r [ (1 − cos θ) + (L/r) − √((L/r)² − sin²θ) ]',
          description: 'Exact slider-crank kinematic displacement measured from TDC for crank radius r and connecting rod length L.',
        },
      ],
      variables: [
        { symbol: 'IVO / EVC', name: 'Inlet Valve Open (BTDC) / Exhaust Valve Close (ATDC)', unit: 'deg CA' },
        { symbol: 'IVC / EVO', name: 'Inlet Valve Close (ABDC) / Exhaust Valve Open (BBDC)', unit: 'deg CA' },
        { symbol: 'EPO / TPO / IPO', name: 'Exhaust, Transfer, and Inlet Port Opening Angles', unit: 'deg CA' },
        { symbol: 'θ', name: 'Crankshaft Angle from TDC', unit: 'deg' },
      ],
      assumptions: [
        'Rigid connecting rod and zero cam-follower clearance elasticity.',
        'Constant angular crankshaft velocity during kinematic plotting.',
        'Symmetric port timing around dead centres in piston-controlled 2-stroke ports.',
      ],
      limitations:
        'This kinematic simulation uses a geometric slider-crank and polar cam-event model rather than full 1D compressible gas-dynamic wave-action CFD (e.g., GT-Power).',
    },
    apparatus: [
      {
        name: 'Cutaway 4-Stroke Single-Cylinder Diesel/Petrol Engine',
        role: 'Exposes piston crown, connecting rod, crankshaft, pushrods, rocker arms, and poppet valves.',
        specification: 'Bore 87.5 mm × Stroke 110 mm, 720° 4-stroke cycle',
        category: 'Primary Unit',
      },
      {
        name: 'Cutaway 2-Stroke Single-Cylinder Petrol Engine',
        role: 'Exposes inlet, transfer, and exhaust cylinder-wall ports and crankcase reed/piston-skirt timing.',
        specification: '360° crank-scavenged loop-flow cylinder',
        category: 'Primary Unit',
      },
      {
        name: 'Graduated Flywheel Protractor & Pointer',
        role: 'Measures exact crankshaft angular displacement in degrees BTDC, ATDC, BBDC, and ABDC.',
        specification: '0°–360° engraved scale, 1° least count',
        category: 'Instrumentation',
      },
      {
        name: 'Dial Gauge / Feeler Gauge Indicator',
        role: 'Detects exact commencement of tappet lift or port edge alignment at TDC/BDC.',
        specification: '0.01 mm resolution',
        category: 'Instrumentation',
      },
    ],
    procedure: [
      'Select either 4-Stroke Diesel/Petrol Engine or 2-Stroke Petrol Engine mode in the Interactive Simulation.',
      'Rotate the crankshaft slowly to align the piston at Top Dead Centre (TDC = 0°) and verify the flywheel degree scale.',
      'Adjust IVO, IVC, FIO/Spark, EVO, and EVC sliders (or IPO, EPO, TPO in 2-stroke mode) to match target engine specifications.',
      'Run the crankshaft animation or scrub the manual crank-angle slider across 0°–720° (4-stroke) or 0°–360° (2-stroke) to observe live valve lift, port uncovering, and polar arc sweep.',
      'Click "Record Trial Reading" to capture the timing profile into the Observation Table.',
      'Compare at least 3 configurations (e.g., 4-Stroke Diesel, 4-Stroke Petrol, and 2-Stroke Petrol) in the Observation Table and inspect the Polar & Duration charts.',
    ],
    controls: [
      {
        key: 'engineType',
        label: 'Engine Cycle Architecture',
        unit: '',
        type: 'select',
        defaultValue: '4-stroke-diesel',
        options: [
          { label: '4-Stroke Diesel (CI)', value: '4-stroke-diesel' },
          { label: '4-Stroke Petrol (SI)', value: '4-stroke-petrol' },
          { label: '2-Stroke Petrol (Ported)', value: '2-stroke-petrol' },
        ],
      },
      { key: 'ivo', label: 'Inlet Valve Open (BTDC)', unit: '°', type: 'slider', min: 0, max: 35, step: 1, defaultValue: 15 },
      { key: 'ivc', label: 'Inlet Valve Close (ABDC)', unit: '°', type: 'slider', min: 10, max: 60, step: 1, defaultValue: 35 },
      { key: 'fio', label: 'Fuel Injection / Spark (BTDC)', unit: '°', type: 'slider', min: 5, max: 35, step: 1, defaultValue: 22 },
      { key: 'evo', label: 'Exhaust Valve Open (BBDC)', unit: '°', type: 'slider', min: 15, max: 65, step: 1, defaultValue: 45 },
      { key: 'evc', label: 'Exhaust Valve Close (ATDC)', unit: '°', type: 'slider', min: 0, max: 35, step: 1, defaultValue: 15 },
    ],
    observationColumns: [
      { key: 'engineType', label: 'Engine Type', unit: '', kind: 'measured', editable: false },
      { key: 'ivo', label: 'IVO / IPO', unit: '°', kind: 'measured', decimals: 0, editable: true, min: 0, max: 90 },
      { key: 'ivc', label: 'IVC / IPC', unit: '°', kind: 'measured', decimals: 0, editable: true, min: 0, max: 90 },
      { key: 'evo', label: 'EVO / EPO', unit: '°', kind: 'measured', decimals: 0, editable: true, min: 0, max: 90 },
      { key: 'evc', label: 'EVC / EPC', unit: '°', kind: 'measured', decimals: 0, editable: true, min: 0, max: 90 },
      { key: 'suctionAngle', label: 'Suction / Inlet', unit: '° CA', kind: 'calculated', decimals: 1 },
      { key: 'compressionAngle', label: 'Compression', unit: '° CA', kind: 'calculated', decimals: 1 },
      { key: 'powerAngle', label: 'Expansion', unit: '° CA', kind: 'calculated', decimals: 1 },
      { key: 'overlapAngle', label: 'Overlap', unit: '° CA', kind: 'calculated', decimals: 1 },
    ],
    graphs: [
      {
        id: 'timing-durations',
        title: 'Cycle Event Angular Durations',
        subtitle: 'Comparison of Suction, Compression, and Power crank-angle spans across trials',
        type: 'bar',
        xKey: 'trialNo',
        xLabel: 'Trial Number',
        xUnit: '#',
        yLabel: 'Crank Angle Duration',
        yUnit: 'deg CA',
        series: [
          { dataKey: 'suctionAngle', name: 'Suction / Inlet', color: '#0284c7', unit: '°' },
          { dataKey: 'compressionAngle', name: 'Compression', color: '#0d9488', unit: '°' },
          { dataKey: 'powerAngle', name: 'Expansion', color: '#d97706', unit: '°' },
          { dataKey: 'overlapAngle', name: 'Overlap', color: '#7c3aed', unit: '°' },
        ],
      },
      {
        id: 'exhaust-vs-power',
        title: 'Exhaust Blowdown vs Effective Expansion Angle',
        subtitle: 'Trade-off between early exhaust opening (EVO) and expansion work angle',
        type: 'line',
        xKey: 'evo',
        xLabel: 'Exhaust Opening Angle (EVO/EPO)',
        xUnit: 'deg BBDC',
        yLabel: 'Angular Span',
        yUnit: 'deg CA',
        series: [
          { dataKey: 'powerAngle', name: 'Expansion Angle', color: '#0f294a', unit: '°' },
          { dataKey: 'exhaustAngle', name: 'Exhaust Duration', color: '#dc2626', unit: '°', dashed: true },
        ],
      },
    ],
    vivaQuestions: [
      { id: 'v1-1', topic: 'Theory', question: 'What is a valve timing diagram, and why does it differ from a theoretical 4-stroke cycle?', answer: 'A valve timing diagram is a polar plot of inlet and exhaust valve opening/closing relative to TDC and BDC. Unlike the theoretical cycle where valves open/close at exact dead centres, real engines open valves early and close them late to compensate for gas inertia, finite valve lift speed, and effective scavenging.' },
      { id: 'v1-2', topic: 'Gas Exchange', question: 'Why is the inlet valve closed 30°–45° after BDC (IVC ABDC)?', answer: 'At BDC, incoming air/mixture still has high kinetic energy. Delaying IVC allows the ramming effect to pack additional charge into the cylinder even as the piston begins moving upward, boosting volumetric efficiency.' },
      { id: 'v1-3', topic: 'Gas Exchange', question: 'Define valve overlap and explain its purpose.', answer: 'Valve overlap is the crank angle near TDC at the end of exhaust and start of suction when both inlet and exhaust valves are open simultaneously (IVO + EVC). It uses the outgoing exhaust inertia to help draw fresh charge in and scavenge residual burnt gases.' },
      { id: 'v1-4', topic: 'Thermodynamics', question: 'Why does the exhaust valve open 35°–55° before BDC (EVO BBDC)?', answer: 'Opening EVO early allows high-pressure burnt gases to blow down rapidly before the piston starts its upward exhaust stroke, drastically reducing negative pumping work at the expense of a tiny loss in expansion work.' },
      { id: 'v1-5', topic: '2-Stroke', question: 'Why must the exhaust port open before the transfer port in a 2-stroke engine?', answer: 'To provide an exhaust blowdown period so cylinder pressure drops below crankcase pressure before the transfer port opens; otherwise, hot exhaust gases would backflow into the crankcase.' },
      { id: 'v1-6', topic: '2-Stroke', question: 'Why is a port timing diagram always symmetric about TDC and BDC?', answer: 'In a piston-ported 2-stroke engine, the piston crown/skirt directly uncovers and covers fixed ports machined in the cylinder wall, so opening and closing occur at identical crank angles before and after dead centre.' },
      { id: 'v1-7', topic: 'Combustion', question: 'Why is fuel injected (in CI) or spark ignited (in SI) 15°–25° before TDC?', answer: 'Because ignition delay and flame propagation/combustion require finite time (milliseconds), starting injection or spark BTDC ensures peak cylinder pressure occurs just after TDC (around 10°–15° ATDC) for maximum torque.' },
      { id: 'v1-8', topic: 'Kinematics', question: 'How many degrees of crankshaft rotation correspond to one complete 4-stroke cycle vs one camshaft revolution?', answer: 'One 4-stroke cycle takes 720° of crankshaft rotation (2 revolutions), while the camshaft rotates once (360°) via a 2:1 timing gear reduction.' },
      { id: 'v1-9', topic: 'Apparatus', question: 'What happens if valve tappet clearance is excessively large during engine operation?', answer: 'Excessive tappet clearance causes valves to open late and close early, reducing valve lift and duration, starving the cylinder of air, and creating noisy valve train impact.' },
      { id: 'v1-10', topic: 'Performance', question: 'What is the disadvantage of excessive valve overlap at low idle speed?', answer: 'At low RPM, exhaust gas velocity is low and intake manifold vacuum is high, so excessive overlap causes exhaust gases to backflow into the intake manifold or fresh charge to short-circuit out the exhaust (increasing HC emissions).' },
    ],
    learningResources: {
      keyFormulas: [
        { title: '4-Stroke Suction Duration', formula: 'θ_suc = IVO + 180° + IVC', note: 'Typically 220°–250° crank angle.' },
        { title: '4-Stroke Exhaust Duration', formula: 'θ_exh = EVO + 180° + EVC', note: 'Typically 230°–260° crank angle.' },
        { title: 'Valve Overlap', formula: 'θ_ov = IVO + EVC', note: 'Typically 15°–40° in naturally aspirated engines.' },
        { title: '2-Stroke Blowdown', formula: 'θ_bd = EPO − TPO', note: 'Usually 12°–20° crank angle before transfer opens.' },
      ],
      terminology: [
        { term: 'TDC & BDC', definition: 'Top Dead Centre (minimum cylinder volume) and Bottom Dead Centre (maximum cylinder volume).' },
        { term: 'Ram Charging', definition: 'Using intake air column momentum past BDC to increase cylinder trapped mass.' },
        { term: 'Scavenging', definition: 'Process of sweeping residual exhaust gases from the cylinder using incoming fresh air/charge.' },
        { term: 'Lead & Lag', definition: 'Opening a valve before a dead centre is Lead; closing it after a dead centre is Lag.' },
      ],
      commonErrors: [
        'Confusing crankshaft degrees with camshaft degrees (camshaft turns at half crank speed).',
        'Turning the flywheel backwards while taking readings, introducing gear backlash error.',
        'Misreading BTDC vs ATDC quadrants on the degree protractor.',
      ],
      troubleshooting: [
        { issue: 'Zero overlap computed in 4-stroke mode', cause: 'Both IVO and EVC set to 0°.', remedy: 'Set realistic lead/lag angles (e.g. IVO = 15°, EVC = 15°).' },
        { issue: 'Exhaust blowdown negative in 2-stroke mode', cause: 'TPO set larger than EPO.', remedy: 'Ensure Exhaust Port opens before Transfer Port (EPO > TPO).' },
      ],
      safetyGuidance: [
        'Ensure ignition switch and fuel supply are completely isolated before hand-cranking a cutaway or test engine.',
        'Keep fingers clear of exposed timing gears, rocker arms, and flywheel rim during rotation.',
      ],
      applications: [
        'Variable Valve Timing (VVT-i / VTEC) optimization across low-end torque and high-RPM power.',
        'Port design for small marine outboards, chainsaws, and two-wheeler 2-stroke engines.',
      ],
    },
    defaultConclusion:
      'The Valve Timing and Port Timing diagrams were successfully plotted. For the 4-stroke diesel engine, early valve opening and delayed closing produced a valve overlap of 30° CA, aiding scavenging and ram-charging. For the 2-stroke engine, symmetric port events around BDC demonstrated an exhaust blowdown period prior to transfer port opening.',
  },

  // ==========================================================================
  // EXP 2: DETERMINATION OF FLASH POINT AND FIRE POINT
  // ==========================================================================
  {
    id: 'flash-fire-point',
    code: 'EXP-02',
    title: 'Determination of Flash Point and Fire Point of Fuels & Lubricants',
    shortTitle: 'Flash & Fire Point',
    category: 'Fuel & Lubricant Characterization',
    difficulty: 'Diploma / UG',
    estimatedMinutes: 35,
    aim: 'To determine the Flash Point and Fire Point of various liquid fuels and lubricating oils using Pensky-Martens Closed Cup and Cleveland Open Cup apparatus.',
    introduction:
      'Flash point and fire point are fundamental thermal safety and volatility properties of petroleum fuels, biodiesel, transformer oils, and crankcase lubricants. The Flash Point is the lowest temperature at which a liquid gives off sufficient vapour to form an ignitable mixture with air near its surface and produces a momentary flash when a standard test flame is applied. The Fire Point is the lowest temperature at which the vapours continue to burn steadily for at least 5 seconds after ignition.',
    practicalRelevance:
      'These metrics determine safe storage, transportation hazard classifications (ASTM D93 / D92 / IS 1448), fuel volatility in IC engine cold-starting, and thermal degradation limits of engine lubricating oils.',
    objectives: [
      'Understand the operational difference between Closed Cup (Pensky-Martens) and Open Cup (Cleveland) flash point testers.',
      'Control sample heating rate and stirring uniformity while dipping the test flame at 1°C–2°C intervals.',
      'Identify the exact momentary Flash Point and sustained (≥5 s) Fire Point temperatures for Kerosene, Diesel, Biodiesel, Transformer Oil, and SAE 20W-40 oil.',
      'Compare observed experimental temperatures against ASTM/IS standard reference specifications.',
    ],
    theory: {
      principle:
        'As oil temperature increases, its saturation vapour pressure rises exponentially according to the Clausius-Clapeyron relation. Once the local fuel vapour-to-air concentration reaches the Lower Flammability Limit (LFL), introducing a pilot flame triggers combustion.',
      physicalInterpretation:
        'In a Closed Cup tester, vapours are trapped inside the brass lid space, reaching LFL at a lower bulk temperature (~5°C–10°C lower) than in an Open Cup tester where convection currents disperse surface vapour.',
      equations: [
        {
          id: 'eq2-1',
          title: 'Clausius-Clapeyron Vapour Pressure Relation',
          formula: 'ln(P_vap / P_0) = −(ΔH_vap / R) · (1/T − 1/T_0)',
          description: 'Governs exponential increase in hydrocarbon vapour pressure with absolute sample temperature T (K).',
        },
        {
          id: 'eq2-2',
          title: 'Flash-to-Fire Temperature Spread',
          formula: 'ΔT_ff = T_fire − T_flash',
          description: 'Thermal margin between transient flash and self-sustaining combustion (typically 6°C–18°C).',
        },
        {
          id: 'eq2-3',
          title: 'Percentage Deviation from Standard',
          formula: '% Error = ((T_observed − T_standard) / T_standard) × 100',
          description: 'Evaluates measurement accuracy against ASTM/IS reference values.',
        },
      ],
      variables: [
        { symbol: 'T_flash', name: 'Observed Flash Point Temperature', unit: '°C' },
        { symbol: 'T_fire', name: 'Observed Fire Point Temperature', unit: '°C' },
        { symbol: 'dT/dt', name: 'Controlled Sample Heating Rate (5–6 °C/min)', unit: '°C/min' },
        { symbol: 'P_vap', name: 'Hydrocarbon Surface Vapour Pressure', unit: 'kPa' },
      ],
      assumptions: [
        'Test conducted at standard atmospheric pressure (101.325 kPa).',
        'Sample is free of dissolved water moisture (water causes foaming and erratic flash readings).',
        'Uniform bulk temperature achieved when mechanical stirrer is engaged.',
      ],
      limitations:
        'This simulation models thermal ramp dynamics, vapour accumulation, and ignition thresholds mathematically rather than simulating turbulent gas-phase chemical kinetics.',
    },
    apparatus: [
      {
        name: 'Pensky-Martens Closed Cup Tester',
        role: 'Brass cup with shuttered cover, paddle stirrer, and dipping pilot flame for volatile fuels (Flash < 80°C).',
        specification: 'ASTM D93 / IS 1448 (P:21), Brass Cup 50.8 mm ID',
        category: 'Primary Unit',
      },
      {
        name: 'Cleveland Open Cup Tester',
        role: 'Open brass cup on heating plate for heavy lubricating oils and transformer oils (Flash > 79°C).',
        specification: 'ASTM D92, Open Heating Plate up to 400°C',
        category: 'Primary Unit',
      },
      {
        name: 'Calibrated Stem Thermometer / RTD Probe',
        role: 'Measures bulk sample oil temperature continuously during heating.',
        specification: 'Range 0°C–360°C, 0.5°C resolution',
        category: 'Instrumentation',
      },
      {
        name: 'Electric Regulator & Pilot Flame Assembly',
        role: 'Controls heating wattage and sweeps a 4 mm spherical test flame across the vapour zone.',
        specification: '500 W Variable Rheostat, 4 mm Flame Bead',
        category: 'Loading / Auxiliary',
      },
    ],
    procedure: [
      'Select the test fuel or lubricating oil (e.g., High-Speed Diesel, Kerosene, Biodiesel, or SAE 20W-40) and choose Closed Cup or Open Cup apparatus.',
      'Turn ON the Mechanical Stirrer (for Closed Cup) and set Heater Power to ramp sample temperature smoothly.',
      'Monitor the rising sample thermometer reading and vapour density indicator.',
      'Click "Dip Test Flame" periodically as the oil approaches its expected flash range.',
      'Note the exact temperature at which a distinct blue flash flickers across the oil surface — click "Log Flash Point".',
      'Continue heating steadily and dip the test flame at 1°C–2°C increments until the oil surface catches fire and sustains burning for ≥ 5 seconds — click "Log Fire Point" and extinguish the cup.',
      'Click "Record Trial Reading" to save the trial to the Observation Table and test another fuel/lubricant.',
    ],
    controls: [
      {
        key: 'fuelId',
        label: 'Test Fuel / Lubricant Sample',
        unit: '',
        type: 'select',
        defaultValue: 'diesel',
        options: [
          { label: 'Kerosene (Illuminating)', value: 'kerosene' },
          { label: 'High-Speed Diesel (HSD)', value: 'diesel' },
          { label: 'Biodiesel (B100)', value: 'biodiesel' },
          { label: 'Transformer Insulating Oil', value: 'transformer' },
          { label: 'SAE 20W-40 Engine Oil', value: 'sae20w40' },
          { label: 'SAE 40 Gear Oil', value: 'sae40' },
        ],
      },
      {
        key: 'apparatus',
        label: 'Test Apparatus Type',
        unit: '',
        type: 'select',
        defaultValue: 'pensky-martens',
        options: [
          { label: 'Pensky-Martens Closed Cup', value: 'pensky-martens' },
          { label: 'Cleveland Open Cup', value: 'cleveland-open' },
        ],
      },
      { key: 'heaterPower', label: 'Heater Regulator Power', unit: '%', type: 'slider', min: 10, max: 100, step: 5, defaultValue: 55 },
    ],
    observationColumns: [
      { key: 'fuelId', label: 'Sample ID', unit: '', kind: 'measured', editable: false },
      { key: 'apparatus', label: 'Apparatus', unit: '', kind: 'measured', editable: false },
      { key: 'obsFlashC', label: 'Obs. Flash Pt', unit: '°C', kind: 'measured', decimals: 1, editable: true, min: 15, max: 350 },
      { key: 'obsFireC', label: 'Obs. Fire Pt', unit: '°C', kind: 'measured', decimals: 1, editable: true, min: 20, max: 380 },
      { key: 'stdFlashC', label: 'Std. Flash Pt', unit: '°C', kind: 'calculated', decimals: 1 },
      { key: 'stdFireC', label: 'Std. Fire Pt', unit: '°C', kind: 'calculated', decimals: 1 },
      { key: 'diffFlashFire', label: 'Spread ΔT', unit: '°C', kind: 'calculated', decimals: 1 },
      { key: 'flashErrorPct', label: 'Flash Error', unit: '%', kind: 'calculated', decimals: 2 },
    ],
    graphs: [
      {
        id: 'fuel-flash-fire-comparison',
        title: 'Flash Point vs Fire Point Across Tested Samples',
        subtitle: 'Comparison of observed Flash and Fire temperatures by fuel / lubricant trial',
        type: 'bar',
        xKey: 'fuelId',
        xLabel: 'Fuel / Lubricant Sample',
        xUnit: '',
        yLabel: 'Temperature',
        yUnit: '°C',
        series: [
          { dataKey: 'obsFlashC', name: 'Observed Flash Point', color: '#0284c7', unit: '°C' },
          { dataKey: 'obsFireC', name: 'Observed Fire Point', color: '#dc2626', unit: '°C' },
          { dataKey: 'stdFlashC', name: 'ASTM Reference Flash', color: '#0d9488', unit: '°C' },
        ],
      },
      {
        id: 'spread-comparison',
        title: 'Flash-to-Fire Temperature Spread (ΔT)',
        subtitle: 'Difference between sustained combustion and transient flash across trials',
        type: 'line',
        xKey: 'trialNo',
        xLabel: 'Trial Number',
        xUnit: '#',
        yLabel: 'Temperature Spread',
        yUnit: '°C',
        series: [
          { dataKey: 'diffFlashFire', name: 'ΔT (Fire − Flash)', color: '#d97706', unit: '°C' },
        ],
      },
    ],
    vivaQuestions: [
      { id: 'v2-1', topic: 'Definitions', question: 'Differentiate clearly between Flash Point and Fire Point.', answer: 'Flash Point is the lowest temperature at which oil vapour ignites momentarily as a blue flash when exposed to a pilot flame, whereas Fire Point is the higher temperature at which vapours burn continuously for at least 5 seconds.' },
      { id: 'v2-2', topic: 'Apparatus', question: 'Why is Pensky-Martens Closed Cup used for diesel and kerosene instead of an Open Cup?', answer: 'Closed cup prevents volatile vapours from escaping into the ambient room air, yielding accurate, reproducible lower-temperature flash readings and preventing fire hazards.' },
      { id: 'v2-3', topic: 'Physics', question: 'Why is the Open Cup flash point always higher than the Closed Cup flash point for the same oil?', answer: 'In an open cup, rising vapours disperse continuously into ambient air by convection, so the liquid must be heated 5°C–10°C higher to reach the Lower Flammability Limit right above the cup surface.' },
      { id: 'v2-4', topic: 'Safety', question: 'Why is it unsafe to run an open-cup flash test on petrol (gasoline)?', answer: 'Petrol has a flash point around −43°C; at room temperature it already produces explosive vapour concentrations, making open-flame heating extremely hazardous.' },
      { id: 'v2-5', topic: 'Lubricants', question: 'What does a sudden drop in the flash point of used engine crankcase oil indicate?', answer: 'It indicates fuel dilution (unburnt diesel or petrol leaking past piston rings into the crankcase oil sump), which lowers oil viscosity and creates an explosion risk.' },
      { id: 'v2-6', topic: 'Procedure', question: 'Why must the sample be stirred continuously during a Pensky-Martens test?', answer: 'Stirring eliminates thermal stratification inside the brass cup so the thermometer reads the true uniform bulk temperature rather than a hot boundary layer.' },
      { id: 'v2-7', topic: 'Errors', question: 'How does moisture in an oil sample affect flash point readings?', answer: 'Trace water boils around 100°C, causing foaming and steam dilution of oil vapours, leading to erroneous high or sputtered flash observations.' },
      { id: 'v2-8', topic: 'Standards', question: 'What is the minimum flash point required for High-Speed Diesel in safe storage?', answer: 'Typically 52°C–55°C (ASTM D975 / IS 1460) so that diesel does not form ignitable vapours at ambient tank temperatures.' },
      { id: 'v2-9', topic: 'Combustion', question: 'Does flash point equal auto-ignition temperature?', answer: 'No. Flash point requires an external ignition source (pilot flame) and is around 55°C for diesel, whereas auto-ignition temperature is the self-ignition temperature without a spark (~210°C–260°C for diesel).' },
      { id: 'v2-10', topic: 'Transformer Oil', question: 'Why is flash point critical for transformer insulating oil?', answer: 'Transformer oil operates under high electrical heat; a minimum closed-cup flash point ≥ 140°C prevents fire during internal arcing or thermal overload.' },
    ],
    learningResources: {
      keyFormulas: [
        { title: 'Flash-Fire Spread', formula: 'ΔT = T_fire − T_flash', note: 'Typically 6°C–10°C for distillate fuels, 12°C–20°C for heavy lubricants.' },
        { title: 'Barometric Pressure Correction (ASTM D93)', formula: 'T_corr = T_obs + 0.25 × (101.3 − P_atm)', note: 'P_atm in kPa; corrects flash point for altitude.' },
      ],
      terminology: [
        { term: 'LFL (Lower Flammability Limit)', definition: 'Minimum fuel-vapour concentration in air capable of propagating flame.' },
        { term: 'Auto-Ignition Temperature', definition: 'Temperature at which fuel ignites spontaneously without an external flame.' },
        { term: 'Class II / III Liquids', definition: 'NFPA classification based on closed-cup flash point thresholds.' },
      ],
      commonErrors: [
        'Dipping the test flame too rapidly (> 6°C/min heating) causing overshoot of true flash point.',
        'Forgetting to switch off the stirrer immediately during the Closed Cup flame-dip moment.',
        'Confusing an initial flash with sustained 5-second fire point combustion.',
      ],
      troubleshooting: [
        { issue: 'Flame extinguishes when dipped before flash point', cause: 'Oxygen depletion or steam moisture inside closed cup.', remedy: 'Use dry sample and allow brief ventilation between dips.' },
      ],
      safetyGuidance: [
        'Keep the brass extinguisher cover plate ready beside the cup to smother the fire point flame immediately after recording.',
        'Never lean directly over the open cup while applying the pilot flame.',
      ],
      applications: [
        'Quality control of incoming diesel, aviation kerosene, and biodiesel blends.',
        'Condition monitoring of fleet engine lubricating oil for fuel dilution.',
      ],
    },
    defaultConclusion:
      'The Flash Point and Fire Point of the selected fuels and lubricants were determined. Lower-boiling distillates (Kerosene and Diesel) exhibited lower flash points in the Pensky-Martens Closed Cup, whereas heavy lubricants (SAE 20W-40) exhibited high flash and fire points above 215°C in the Cleveland Open Cup.',
  },

  // ==========================================================================
  // EXP 3: PERFORMANCE TEST ON 4-STROKE DIESEL ENGINE
  // ==========================================================================
  {
    id: 'diesel-performance',
    code: 'EXP-03',
    title: 'Performance Test on 4-Stroke Diesel Engine',
    shortTitle: '4-Stroke Diesel Performance',
    category: 'I.C. Engine Testing & Efficiency',
    difficulty: 'Undergraduate',
    estimatedMinutes: 45,
    imagePath: '/src/assets/images/apparatus_diesel_rig_1797495032680.jpg',
    has3DApparatus: true,
    aim: 'To conduct a load test on a single-cylinder 4-stroke water-cooled Diesel Engine and plot characteristic curves of Brake Thermal Efficiency, Mechanical Efficiency, and BSFC versus Brake Power.',
    introduction:
      'A performance test evaluates how effectively a Compression Ignition (Diesel) engine converts chemical fuel energy into useful mechanical shaft power across varying load conditions from no-load to full-load. Using a rope brake dynamometer, graduated fuel burette, and orifice air-box manometer, key metrics including Brake Power (BP), Indicated Power (IP), Brake Specific Fuel Consumption (BSFC), Mechanical Efficiency, and Volumetric Efficiency are quantified.',
    practicalRelevance:
      'Load performance curves establish the optimal economic operating point (minimum BSFC / peak thermal efficiency) for stationary power-generation diesel engines and agricultural/industrial prime movers.',
    objectives: [
      'Measure brake drum load, spring balance reading, engine RPM, 10 cc fuel consumption time, and air-box manometer head across multiple loads.',
      'Calculate Brake Torque, Brake Power (BP), Indicated Power (IP via Willans/friction model), and Mechanical Efficiency.',
      'Determine Brake Specific Fuel Consumption (BSFC), Brake Thermal Efficiency (η_bth), Air-Fuel Ratio, and Volumetric Efficiency.',
      'Plot engine performance curves against Brake Power and interpret peak efficiency and BSFC trends.',
    ],
    theory: {
      principle:
        'A diesel engine runs unthrottled with nearly constant air intake at constant speed; increasing brake load causes the governor to inject more fuel per cycle. At higher loads, mechanical friction stays relatively constant while BP rises, driving Mechanical Efficiency and Brake Thermal Efficiency upward until rich-mixture combustion limits peak efficiency near 80–90% rated load.',
      physicalInterpretation:
        'At no load, BP = 0 so mechanical and brake thermal efficiencies are 0% and BSFC approaches infinity. As load increases, BSFC drops sharply to a minimum sweet spot before rising slightly near overload due to incomplete air-fuel mixing.',
      equations: [
        {
          id: 'eq3-1',
          title: 'Brake Power (Rope Brake Dynamometer)',
          formula: 'BP = [ 2π · N · (W − S) · g · R_eff ] / 60000',
          description: 'Shaft power output in kW for net brake load (W − S) kg and effective drum radius R_eff = 0.16 m.',
        },
        {
          id: 'eq3-2',
          title: 'Fuel Mass Flow Rate & BSFC',
          formula: 'ṁ_f = (V_f × ρ_f) / t_f ,   BSFC = (ṁ_f × 3600) / BP',
          description: 'Fuel mass flow rate (kg/s) and Brake Specific Fuel Consumption (kg/kWh).',
        },
        {
          id: 'eq3-3',
          title: 'Brake Thermal Efficiency',
          formula: 'η_bth = [ BP / (ṁ_f × CV) ] × 100',
          description: 'Ratio of useful shaft work to fuel chemical heat energy supplied (CV = 42,500 kJ/kg).',
        },
        {
          id: 'eq3-4',
          title: 'Air Mass Flow via Orifice Meter',
          formula: 'V_a = C_d · A_o · √(2g · (h_w/1000) · (ρ_w / ρ_a))',
          description: 'Actual volume flow of intake air (m³/s) from U-tube water manometer deflection h_w (mm).',
        },
      ],
      variables: [
        { symbol: 'W, S', name: 'Dead Weight Load & Spring Balance Reading', unit: 'kg' },
        { symbol: 'N', name: 'Engine Crankshaft Speed', unit: 'RPM' },
        { symbol: 'R_eff', name: 'Effective Brake Drum Radius (R_drum + r_rope)', unit: 'm' },
        { symbol: 't_f', name: 'Time for 10 cc Fuel Consumption', unit: 's' },
        { symbol: 'h_w', name: 'U-Tube Water Manometer Head', unit: 'mm H₂O' },
      ],
      assumptions: [
        'Steady-state thermal operating condition at each discrete load setting.',
        'Constant diesel Lower Heating Value (CV = 42,500 kJ/kg) and density (830 kg/m³).',
        'Frictional Power estimated via Willans line intercept (~1.32 kW at 1500 RPM).',
      ],
      limitations:
        'Combustion heat release and friction power are computed using calibrated empirical engine curves for a 3.7 kW single-cylinder diesel rig rather than solving cylinder-pressure Navier-Stokes equations.',
    },
    apparatus: [
      {
        name: 'Single-Cylinder 4-Stroke Water-Cooled Diesel Engine',
        role: 'Prime mover mounted on heavy cast-iron bedplate with mechanical centrifugal governor.',
        specification: 'Bore 87.5 mm, Stroke 110 mm, CR 17.5:1, Rated 3.7 kW @ 1500 RPM',
        category: 'Primary Unit',
      },
      {
        name: 'Rope Brake Drum Dynamometer',
        role: 'Applies controlled mechanical braking torque via dead weights and water-cooled drum.',
        specification: 'R_eff = 0.16 m, 0–25 kg dead weight hanger + spring balance',
        category: 'Loading / Auxiliary',
      },
      {
        name: 'Graduated Glass Fuel Burette & Stopcock',
        role: 'Measures exact time taken to consume 10 cc of diesel fuel.',
        specification: '100 ml borosilicate burette, 0.1 ml graduation',
        category: 'Instrumentation',
      },
      {
        name: 'Air Surge Tank with Orifice & U-Tube Manometer',
        role: 'Damps intake pulsations and measures air suction pressure differential.',
        specification: 'Orifice d_o = 20 mm, C_d = 0.62, Water column 0–150 mm',
        category: 'Instrumentation',
      },
    ],
    procedure: [
      'Ensure cooling water circulation is ON and the rope brake drum is completely unloaded (W = 0 kg).',
      'Start the engine at rated speed (1500 RPM) and allow it to warm up.',
      'Set the Brake Load slider from 0 kg to 18 kg in steps of 4 kg (e.g., 0, 4, 8, 12, 16 kg).',
      'Observe the burette meniscus drop, air-box manometer head difference, tachometer speed, and torque dial.',
      'At each stabilized load step, click "Record Trial Reading" to log W, S, N, time for 10 cc fuel, and manometer head h_w into the Observation Table.',
      'Inspect the Calculation Breakdown and Performance Characteristic Curves (η_bth, η_mech, and BSFC vs Brake Power).',
    ],
    controls: [
      { key: 'loadKg', label: 'Dynamometer Dead Weight (W)', unit: 'kg', type: 'slider', min: 0, max: 20, step: 1, defaultValue: 8 },
      { key: 'ratedRpm', label: 'Governor No-Load Set Speed', unit: 'RPM', type: 'slider', min: 1350, max: 1650, step: 50, defaultValue: 1500 },
    ],
    observationColumns: [
      { key: 'loadKg', label: 'Load W', unit: 'kg', kind: 'measured', decimals: 1, editable: true, min: 0, max: 25 },
      { key: 'springKg', label: 'Spring S', unit: 'kg', kind: 'measured', decimals: 2, editable: true, min: 0, max: 5 },
      { key: 'rpm', label: 'Speed N', unit: 'RPM', kind: 'measured', decimals: 0, editable: true, min: 800, max: 2200 },
      { key: 'time10ccSec', label: 't (10 cc)', unit: 's', kind: 'measured', decimals: 2, editable: true, min: 5, max: 200 },
      { key: 'hwMm', label: 'Manometer h_w', unit: 'mm', kind: 'measured', decimals: 1, editable: true, min: 0, max: 150 },
      { key: 'bpKw', label: 'Brake Power', unit: 'kW', kind: 'calculated', decimals: 3 },
      { key: 'ipKw', label: 'Indicated Power', unit: 'kW', kind: 'calculated', decimals: 3 },
      { key: 'mechEff', label: 'η_mech', unit: '%', kind: 'calculated', decimals: 2 },
      { key: 'bsfc', label: 'BSFC', unit: 'kg/kWh', kind: 'calculated', decimals: 3 },
      { key: 'bthEff', label: 'η_bth', unit: '%', kind: 'calculated', decimals: 2 },
      { key: 'afRatio', label: 'A/F Ratio', unit: ':1', kind: 'calculated', decimals: 2 },
    ],
    graphs: [
      {
        id: 'efficiency-vs-bp',
        title: 'Thermal & Mechanical Efficiencies vs Brake Power',
        subtitle: 'Variation of η_bth, η_ith, and η_mech across engine load',
        type: 'line',
        xKey: 'bpKw',
        xLabel: 'Brake Power (BP)',
        xUnit: 'kW',
        yLabel: 'Efficiency',
        yUnit: '%',
        series: [
          { dataKey: 'mechEff', name: 'Mechanical Efficiency (η_mech)', color: '#0284c7', unit: '%' },
          { dataKey: 'bthEff', name: 'Brake Thermal Eff. (η_bth)', color: '#0d9488', unit: '%' },
          { dataKey: 'ithEff', name: 'Indicated Thermal Eff. (η_ith)', color: '#7c3aed', unit: '%', dashed: true },
        ],
      },
      {
        id: 'bsfc-fuel-vs-bp',
        title: 'Fuel Consumption & BSFC vs Brake Power',
        subtitle: 'Willans fuel rate (kg/h) and specific fuel consumption curve',
        type: 'line',
        xKey: 'bpKw',
        xLabel: 'Brake Power (BP)',
        xUnit: 'kW',
        yLabel: 'Fuel Rate / BSFC',
        yUnit: 'kg/h | kg/kWh',
        series: [
          { dataKey: 'mfKgPerHr', name: 'Fuel Mass Rate (kg/h)', color: '#0f294a', unit: 'kg/h' },
          { dataKey: 'bsfc', name: 'BSFC (kg/kWh)', color: '#d97706', unit: 'kg/kWh' },
        ],
      },
    ],
    vivaQuestions: [
      { id: 'v3-1', topic: 'Performance', question: 'Why does Brake Thermal Efficiency increase with load up to ~80–90% rated load?', answer: 'Because engine frictional power stays nearly constant with speed while useful Brake Power rises proportionally with load, reducing the fractional energy lost to friction and heat rejection.' },
      { id: 'v3-2', topic: 'Fuel', question: 'Why is BSFC very high at low loads?', answer: 'At low load, fuel is still burned to overcome internal engine friction (FP) while BP is very small, making the ratio ṁ_f / BP extremely large.' },
      { id: 'v3-3', topic: 'Apparatus', question: 'Why is water sprayed inside the rope brake dynamometer drum?', answer: 'To absorb and dissipate the intense frictional heat generated between the brake rope and rotating cast-iron drum so the rope does not char or slip erratically.' },
      { id: 'v3-4', topic: 'Instrumentation', question: 'What is the function of the air surge tank (air box) before the intake manifold?', answer: 'A single-cylinder engine draws air intermittently during the suction stroke; the large air box damps pressure pulsations so the U-tube manometer shows a steady average head.' },
      { id: 'v3-5', topic: 'Governing', question: 'How is power controlled in a diesel engine compared to a petrol engine?', answer: 'A diesel engine uses quality governing (air intake remains unthrottled and only injected fuel quantity varies), whereas a petrol engine uses quantity governing via a throttle butterfly valve.' },
      { id: 'v3-6', topic: 'Willans Line', question: 'What is the Willans Line method?', answer: 'Plotting fuel consumption rate (kg/h) versus Brake Power (kW) at constant speed yields a nearly straight line whose negative x-intercept estimates the engine Frictional Power (FP).' },
      { id: 'v3-7', topic: 'Air-Fuel Ratio', question: 'How does the Air-Fuel Ratio of a diesel engine vary from no-load to full-load?', answer: 'Since air mass flow is nearly constant while fuel flow increases with load, the A/F ratio decreases from very lean (~60:1 at no load) to around 18:1–22:1 at full load.' },
      { id: 'v3-8', topic: 'Calculations', question: 'Why must the spring balance reading S be subtracted from dead weight W?', answer: 'S represents tension on the slack side of the rope opposing braking friction; therefore net tangential braking force is (W − S)·g.' },
      { id: 'v3-9', topic: 'Volumetric', question: 'Why is volumetric efficiency slightly below 100% in naturally aspirated diesel engines?', answer: 'Due to intake restriction losses across the air filter/orifice/valve, heating of incoming air by hot cylinder walls, and residual exhaust gas pressure.' },
      { id: 'v3-10', topic: 'Emissions', question: 'What happens if the engine is overloaded beyond its rated load?', answer: 'Too much fuel is injected for the available air (low A/F ratio), causing incomplete combustion, black soot smoke, high exhaust temperature, and rising BSFC.' },
    ],
    learningResources: {
      keyFormulas: [
        { title: 'Brake Power', formula: 'BP = (2π N T) / 60000 kW', note: 'T = (W − S) × 9.81 × R_eff in N·m.' },
        { title: 'Mechanical Efficiency', formula: 'η_mech = (BP / IP) × 100%', note: 'Typically 75%–85% at full load.' },
        { title: 'Air-Fuel Ratio', formula: 'A/F = ṁ_a / ṁ_f', note: 'Diesel runs lean overall (18:1 to 65:1).' },
      ],
      terminology: [
        { term: 'BSFC', definition: 'Brake Specific Fuel Consumption: mass of fuel consumed per kWh of shaft work.' },
        { term: 'Willans Line', definition: 'Linear plot of fuel consumption vs BP used to extrapolate Frictional Power.' },
        { term: 'Calorific Value (LCV)', definition: 'Heat energy released per kg of fuel burned completely (~42,500 kJ/kg for diesel).' },
      ],
      commonErrors: [
        'Forgetting to open the fuel burette stopcock to isolate the main tank during the 10 cc timing measurement.',
        'Forgetting to add half the rope diameter to the drum radius when computing R_eff.',
        'Mixing kJ/s (kW) and kJ/min units in thermal efficiency equations.',
      ],
      troubleshooting: [
        { issue: 'BSFC appears abnormally high at low load', cause: 'Expected physical behavior as BP approaches 0.', remedy: 'Test across 25%, 50%, 75%, and 100% load to inspect the full curve.' },
      ],
      safetyGuidance: [
        'Always verify brake drum cooling water flow before applying dead-weight loads.',
        'Keep loose clothing and hair away from the rotating flywheel and rope brake drum.',
      ],
      applications: [
        'Diesel generator set efficiency certification and fuel economy benchmarking.',
        'Agricultural pump-set and marine auxiliary engine performance rating.',
      ],
    },
    defaultConclusion:
      'The performance test on the 4-stroke single-cylinder diesel engine was completed across 0–16 kg brake loads. As load increased, Mechanical Efficiency and Brake Thermal Efficiency rose steadily while BSFC decreased to an optimal minimum near 75–90% load, confirming quality-governed CI engine behavior.',
  },

  // ==========================================================================
  // EXP 4: HEAT BALANCE TEST ON 4-STROKE DIESEL ENGINE
  // ==========================================================================
  {
    id: 'diesel-heat-balance',
    code: 'EXP-04',
    title: 'Heat Balance Test on 4-Stroke Diesel Engine',
    shortTitle: 'Diesel Heat Balance',
    category: 'Engine Thermodynamics & Energy Audit',
    difficulty: 'Undergraduate',
    estimatedMinutes: 45,
    imagePath: '/src/assets/images/apparatus_diesel_rig_1797495032680.jpg',
    has3DApparatus: true,
    aim: 'To account for the complete distribution of fuel chemical energy supplied to a 4-stroke diesel engine into Brake Power, Cooling Water, Exhaust Gas, and Unaccounted Losses.',
    introduction:
      'Only about 25%–35% of the chemical energy released by fuel inside an internal combustion engine is converted into useful shaft Brake Power. The remainder is rejected to the cylinder jacket cooling water, carried away as enthalpy in hot exhaust gases, or lost via convection, radiation, and incomplete combustion. A Heat Balance Test applies the First Law of Thermodynamics across the engine and an exhaust gas calorimeter to quantify every energy stream on both a kJ/min and percentage basis.',
    practicalRelevance:
      'Heat balance sheets guide cooling radiator sizing, exhaust waste-heat recovery (turbocharging / ORC), and engine thermal efficiency optimization.',
    objectives: [
      'Measure brake power, fuel consumption rate, cooling water flow rates, and inlet/outlet temperatures across the engine jacket and exhaust gas calorimeter.',
      'Calculate Q_f (Heat Supplied), Q_bp (Heat equivalent to BP), Q_w (Heat to Cooling Water), Q_ex (Heat to Exhaust Gases), and Q_un (Unaccounted Losses).',
      'Construct a complete Heat Balance Sheet in kJ/min and percentage (%) at steady load.',
      'Analyze how load and coolant flow rate alter fractional energy distribution.',
    ],
    theory: {
      principle:
        'By conservation of energy (First Law for a steady-flow control volume), total chemical energy supplied by fuel per minute equals the sum of shaft power output, cooling jacket heat transfer, exhaust gas sensible enthalpy, and ambient radiation/unaccounted losses.',
      physicalInterpretation:
        'Because exhaust gas specific heat C_pg varies slightly with composition and temperature, a shell-and-tube exhaust gas calorimeter transfers heat from the exhaust stream to a measured water stream so that ṁ_g·C_pg can be determined directly by energy balance.',
      equations: [
        {
          id: 'eq4-1',
          title: 'Total Heat Supplied by Fuel (Q_f)',
          formula: 'Q_f = ṁ_f (kg/min) × CV (kJ/kg)',
          description: '100% baseline thermal input per minute.',
        },
        {
          id: 'eq4-2',
          title: 'Heat Equivalent to Brake Power (Q_bp)',
          formula: 'Q_bp = BP (kW) × 60  [kJ/min]',
          description: 'Useful mechanical shaft work converted to kJ/min.',
        },
        {
          id: 'eq4-3',
          title: 'Heat Carried by Jacket Cooling Water (Q_w)',
          formula: 'Q_w = ṁ_w · C_pw · (T_w2 − T_w1)',
          description: 'C_pw = 4.187 kJ/kg·K; T_w1, T_w2 are jacket inlet/outlet temperatures.',
        },
        {
          id: 'eq4-4',
          title: 'Heat Carried Away by Exhaust Gases (Q_ex)',
          formula: 'Q_ex = ṁ_g · C_pg · (T_g1 − T_amb),  where ṁ_g·C_pg = [ṁ_c·C_pw·(T_c2−T_c1)] / (T_g1−T_g2)',
          description: 'Calorimeter heat balance eliminates uncertainty in exhaust C_pg.',
        },
      ],
      variables: [
        { symbol: 'ṁ_w, ṁ_c', name: 'Jacket & Calorimeter Water Mass Flow Rates', unit: 'kg/min' },
        { symbol: 'T_w1, T_w2', name: 'Jacket Water Inlet / Outlet Temp', unit: '°C' },
        { symbol: 'T_c1, T_c2', name: 'Calorimeter Water Inlet / Outlet Temp', unit: '°C' },
        { symbol: 'T_g1, T_g2', name: 'Exhaust Gas Temp Entering / Leaving Calorimeter', unit: '°C' },
      ],
      assumptions: [
        'Steady-state thermal equilibrium (constant water and exhaust temperatures at each load).',
        'Negligible heat loss from insulated shell of the exhaust gas calorimeter.',
        'Water density = 1.0 kg/L and C_pw = 4.187 kJ/kg·K.',
      ],
      limitations:
        'Unburnt hydrocarbon chemical enthalpy and transient cylinder wall conduction are lumped into Q_un rather than resolved via 3D conjugate heat transfer.',
    },
    apparatus: [
      {
        name: '4-Stroke Diesel Engine with Rope Brake Dynamometer',
        role: 'Generates shaft power and thermal load under controlled braking torque.',
        specification: '3.7 kW @ 1500 RPM, R_eff = 0.16 m',
        category: 'Primary Unit',
      },
      {
        name: 'Shell-and-Tube Exhaust Gas Calorimeter',
        role: 'Transfers exhaust sensible heat to measured water flow to determine exhaust heat flux.',
        specification: 'Stainless steel counter-flow heat exchanger',
        category: 'Primary Unit',
      },
      {
        name: 'Rotameters / Flow Meters (Jacket & Calorimeter)',
        role: 'Measures volumetric cooling water flow rates in LPM.',
        specification: '0–15 LPM calibrated glass-tube rotameters',
        category: 'Instrumentation',
      },
      {
        name: '6-Channel K-Type Thermocouple Digital Scanner',
        role: 'Displays T_w1, T_w2, T_c1, T_c2, T_g1, and T_g2 simultaneously.',
        specification: '0–800°C range, 0.1°C resolution',
        category: 'Instrumentation',
      },
    ],
    procedure: [
      'Start the engine and establish steady cooling water flow rates through both the Engine Jacket and Exhaust Calorimeter.',
      'Set a steady Brake Load (e.g., 4, 8, 12, 16 kg) and wait until temperatures T_w2, T_c2, T_g1, and T_g2 stabilize.',
      'Observe the live thermal Sankey distribution and temperature scanner values.',
      'Click "Record Trial Reading" to capture fuel time, brake load, water flows, and all 6 temperatures into the Heat Balance Observation Table.',
      'Repeat at 3–4 load conditions and inspect the Percentage Heat Balance breakdown charts.',
    ],
    controls: [
      { key: 'loadKg', label: 'Dynamometer Brake Load (W)', unit: 'kg', type: 'slider', min: 2, max: 18, step: 1, defaultValue: 10 },
      { key: 'jacketFlowLpm', label: 'Jacket Cooling Water Flow (ṁ_w)', unit: 'LPM', type: 'slider', min: 2.5, max: 10, step: 0.5, defaultValue: 5.5 },
      { key: 'calFlowLpm', label: 'Calorimeter Water Flow (ṁ_c)', unit: 'LPM', type: 'slider', min: 2.0, max: 8, step: 0.5, defaultValue: 4.0 },
      { key: 'tInletC', label: 'Supply Water Temp (T_in)', unit: '°C', type: 'slider', min: 18, max: 35, step: 1, defaultValue: 26 },
    ],
    observationColumns: [
      { key: 'loadKg', label: 'Load W', unit: 'kg', kind: 'measured', decimals: 1, editable: true, min: 0, max: 25 },
      { key: 'time10ccSec', label: 't (10 cc)', unit: 's', kind: 'measured', decimals: 2, editable: true, min: 5, max: 150 },
      { key: 'jacketFlowLpm', label: 'ṁ_w', unit: 'LPM', kind: 'measured', decimals: 1, editable: true, min: 1, max: 15 },
      { key: 'twOutC', label: 'T_w2', unit: '°C', kind: 'measured', decimals: 1, editable: true, min: 20, max: 95 },
      { key: 'tgInC', label: 'T_g1', unit: '°C', kind: 'measured', decimals: 1, editable: true, min: 100, max: 650 },
      { key: 'qFuelKjMin', label: 'Q_f', unit: 'kJ/min', kind: 'calculated', decimals: 1 },
      { key: 'pctBp', label: 'Q_bp %', unit: '%', kind: 'calculated', decimals: 2 },
      { key: 'pctJacket', label: 'Q_w %', unit: '%', kind: 'calculated', decimals: 2 },
      { key: 'pctExhaust', label: 'Q_ex %', unit: '%', kind: 'calculated', decimals: 2 },
      { key: 'pctUnaccounted', label: 'Q_un %', unit: '%', kind: 'calculated', decimals: 2 },
    ],
    graphs: [
      {
        id: 'heat-balance-kJ',
        title: 'Heat Distribution vs Brake Load (kJ/min)',
        subtitle: 'Energy partitioning across Brake Power, Jacket Water, Exhaust, and Losses',
        type: 'bar',
        xKey: 'loadKg',
        xLabel: 'Brake Load (W)',
        xUnit: 'kg',
        yLabel: 'Heat Rate',
        yUnit: 'kJ/min',
        series: [
          { dataKey: 'qBpKjMin', name: 'Brake Power (Q_bp)', color: '#0284c7', unit: 'kJ/min' },
          { dataKey: 'qJacketKjMin', name: 'Jacket Water (Q_w)', color: '#0d9488', unit: 'kJ/min' },
          { dataKey: 'qExhaustKjMin', name: 'Exhaust Gas (Q_ex)', color: '#d97706', unit: 'kJ/min' },
          { dataKey: 'qUnaccountedKjMin', name: 'Unaccounted (Q_un)', color: '#64748b', unit: 'kJ/min' },
        ],
      },
      {
        id: 'heat-balance-pct',
        title: 'Percentage Heat Balance Curves vs Load',
        subtitle: 'Fractional percentage of fuel energy converted or rejected',
        type: 'line',
        xKey: 'loadKg',
        xLabel: 'Brake Load (W)',
        xUnit: 'kg',
        yLabel: 'Percentage of Q_f',
        yUnit: '%',
        series: [
          { dataKey: 'pctBp', name: 'Brake Power %', color: '#0284c7', unit: '%' },
          { dataKey: 'pctJacket', name: 'Cooling Water %', color: '#0d9488', unit: '%' },
          { dataKey: 'pctExhaust', name: 'Exhaust Gas %', color: '#dc2626', unit: '%' },
          { dataKey: 'pctUnaccounted', name: 'Unaccounted %', color: '#64748b', unit: '%', dashed: true },
        ],
      },
    ],
    vivaQuestions: [
      { id: 'v4-1', topic: 'First Law', question: 'What is a Heat Balance Sheet and which thermodynamic law does it represent?', answer: 'It is a tabular energy audit accounting for 100% of fuel heat input into Brake Power, Cooling Water, Exhaust Gas, and Radiation/Unaccounted Losses, directly applying the First Law of Thermodynamics (conservation of energy).' },
      { id: 'v4-2', topic: 'Calorimeter', question: 'Why is an exhaust gas calorimeter needed in a heat balance test?', answer: 'Exhaust gas specific heat C_pg varies with temperature and combustion gas composition. By transferring heat to water in a calorimeter, we directly solve for ṁ_g·C_pg without assuming an inaccurate constant.' },
      { id: 'v4-3', topic: 'Losses', question: 'What components make up "Unaccounted Heat Losses" (Q_un)?', answer: 'Convective and radiative heat transfer from hot engine surfaces, lubricating oil heat rejection, friction dissipation to ambient air, and chemical energy of trace unburnt fuel/CO.' },
      { id: 'v4-4', topic: 'Cooling', question: 'Why must the cooling water flow rate not be too high or too low?', answer: 'Too high a flow yields a tiny ΔT (T_w2 − T_w1) increasing thermometer percentage error; too low a flow risks cylinder overheating and nucleate boiling.' },
      { id: 'v4-5', topic: 'Heat Recovery', question: 'Which two waste heat streams carry the largest share of energy in a diesel engine?', answer: 'Exhaust gas enthalpy (~28%–33%) and jacket cooling water (~25%–30%), together accounting for nearly 60% of fuel energy.' },
      { id: 'v4-6', topic: 'Comparison', question: 'How does frictional power appear in a heat balance sheet?', answer: 'Frictional power is converted into heat that is absorbed by the jacket coolant, lubricating oil, and ambient radiation; it is not added separately alongside Q_bp to avoid double-counting.' },
      { id: 'v4-7', topic: 'Thermodynamics', question: 'Why can a diesel engine never convert 100% of Q_f into Brake Power?', answer: 'By the Second Law of Thermodynamics (Carnot limit), a cyclic heat engine must reject heat to a low-temperature sink; irreversibilities in combustion, friction, and finite-time heat transfer further cap efficiency.' },
      { id: 'v4-8', topic: 'Procedure', question: 'Why should T_g2 (exhaust leaving calorimeter) stay above ~100°C if possible?', answer: 'If exhaust cools below the dew point of water vapour (~55°C–60°C), steam condenses inside the calorimeter and releases latent heat, skewing sensible heat calculations.' },
      { id: 'v4-9', topic: 'Units', question: 'How do you convert Brake Power in kW into kJ/min?', answer: 'Since 1 kW = 1 kJ/s, multiplying BP (kW) by 60 seconds/minute converts it directly into kJ/min.' },
      { id: 'v4-10', topic: 'Application', question: 'Name two industrial methods used to recover exhaust gas heat.', answer: 'Turbocharging (using exhaust turbine to compress intake air) and Organic Rankine Cycle / Waste Heat Recovery Boilers in marine and cogeneration plants.' },
    ],
    learningResources: {
      keyFormulas: [
        { title: 'Fuel Heat Input', formula: 'Q_f = ṁ_f (kg/min) × 42,500 kJ/kg', note: 'Reference 100% baseline.' },
        { title: 'Jacket Water Heat', formula: 'Q_w = ṁ_w × 4.187 × (T_w2 − T_w1)', note: '1 LPM water ≈ 1 kg/min.' },
        { title: 'Exhaust Heat', formula: 'Q_ex = ṁ_g × C_pg × (T_g1 − T_amb)', note: 'Determined via calorimeter heat exchange.' },
      ],
      terminology: [
        { term: 'Shell-and-Tube Calorimeter', definition: 'Heat exchanger measuring exhaust enthalpy via chilled water temperature rise.' },
        { term: 'Sankey Diagram', definition: 'Proportional flow diagram showing energy branching from fuel input to outputs and losses.' },
      ],
      commonErrors: [
        'Taking readings before jacket outlet temperature T_w2 reaches thermal steady state.',
        'Including Frictional Power (FP) separately in the sum, which double-counts heat already in Q_w and Q_un.',
      ],
      troubleshooting: [
        { issue: 'Q_un turns negative in manual entry', cause: 'Overestimated exhaust or coolant ΔT, or under-recorded fuel flow time.', remedy: 'Verify steady-state temperatures and fuel burette stopwatch timing.' },
      ],
      safetyGuidance: [
        'Do not touch uninsulated exhaust manifold or calorimeter inlet piping (exceeds 300°C).',
        'Verify continuous water flow through the exhaust calorimeter before running at high load.',
      ],
      applications: [
        'Combined Heat and Power (CHP) cogeneration system sizing.',
        'Automotive radiator thermal capacity design.',
      ],
    },
    defaultConclusion:
      'The Heat Balance Test was successfully performed on the 4-stroke diesel engine. At medium-to-high load, approximately 28%–31% of supplied fuel energy was converted to useful Brake Power, ~27% rejected to jacket cooling water, ~29% carried away by exhaust gases, and ~13% accounted for by radiation and convective losses.',
  },
];
