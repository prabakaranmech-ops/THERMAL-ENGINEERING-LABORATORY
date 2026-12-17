import { CalculationStep, ExperimentId, ObservationRow } from '../types/lab';

// ============================================================================
// CONSTANTS & FUEL PROPERTIES
// ============================================================================
export const ENGINE_SPECS = {
  // Single-cylinder 4-stroke water-cooled Diesel Engine (Kirloskar AV1 / TV1 lab rig)
  boreMm: 87.5,
  strokeMm: 110,
  cr: 17.5,
  drumRadiusM: 0.16, // Effective brake drum radius (R_drum + r_rope)
  dieselCV: 42500, // kJ/kg
  dieselDensity: 830, // kg/m^3
  orificeDiaMm: 20,
  cdOrifice: 0.62,
  cpWater: 4.187, // kJ/kg·K
  cpGas: 1.005, // kJ/kg·K
  airDensity: 1.17, // kg/m^3 at ~28°C
  waterDensity: 1000, // kg/m^3
  g: 9.81,
};

export interface FuelSpec {
  id: string;
  name: string;
  flashClosedC: number;
  flashOpenC: number;
  firePointC: number;
  specificGravity: number;
  category: string;
  volatilityNote: string;
}

export const FUEL_SPECS: Record<string, FuelSpec> = {
  kerosene: {
    id: 'kerosene',
    name: 'Kerosene (Illuminating / Aviation)',
    flashClosedC: 38,
    flashOpenC: 43,
    firePointC: 48,
    specificGravity: 0.8,
    category: 'Class II Combustible Liquid',
    volatilityNote: 'Volatile distillate; requires Pensky-Martens closed cup protocol.',
  },
  diesel: {
    id: 'diesel',
    name: 'High-Speed Diesel (HSD)',
    flashClosedC: 56,
    flashOpenC: 62,
    firePointC: 68,
    specificGravity: 0.83,
    category: 'Class II/IIIA Fuel',
    volatilityNote: 'Safe compression-ignition fuel handling above 52°C closed cup.',
  },
  biodiesel: {
    id: 'biodiesel',
    name: 'Biodiesel (B100 FAME)',
    flashClosedC: 142,
    flashOpenC: 149,
    firePointC: 158,
    specificGravity: 0.88,
    category: 'Class IIIB Renewable Fuel',
    volatilityNote: 'High flash point ensures low storage fire hazard.',
  },
  transformer: {
    id: 'transformer',
    name: 'Transformer Insulating Oil',
    flashClosedC: 145,
    flashOpenC: 152,
    firePointC: 164,
    specificGravity: 0.86,
    category: 'Dielectric Mineral Oil',
    volatilityNote: 'Tested per ASTM D93 / IS 1448 to verify thermal stability.',
  },
  sae20w40: {
    id: 'sae20w40',
    name: 'SAE 20W-40 Engine Lubricant',
    flashClosedC: 214,
    flashOpenC: 222,
    firePointC: 238,
    specificGravity: 0.89,
    category: 'Multigrade Crankcase Lubricant',
    volatilityNote: 'Cleveland Open Cup standard; high fire point resists piston-ring vaporization.',
  },
  sae40: {
    id: 'sae40',
    name: 'SAE 40 Heavy Gear / Engine Oil',
    flashClosedC: 228,
    flashOpenC: 236,
    firePointC: 254,
    specificGravity: 0.9,
    category: 'High-Viscosity Lubricant',
    volatilityNote: 'High thermal threshold suitable for heavy-duty thermal bearings.',
  },
};

// ============================================================================
// EXP 1: VALVE TIMING & PORT TIMING DIAGRAMS
// ============================================================================
export function computeExp1Derived(values: Record<string, number | string>): Record<string, number | string> {
  const mode = String(values.engineType ?? '4-stroke-diesel');
  if (mode === '2-stroke-petrol') {
    const ipo = Number(values.ipo ?? 45); // deg BTDC (open/close symmetric)
    const ipc = Number(values.ipc ?? 45); // deg ATDC
    const epo = Number(values.epo ?? 55); // deg BBDC
    const epc = Number(values.epc ?? 55); // deg ABDC
    const tpo = Number(values.tpo ?? 40); // deg BBDC
    const tpc = Number(values.tpc ?? 40); // deg ABDC
    const ign = Number(values.ign ?? 18); // deg BTDC

    const inletDuration = ipo + ipc;
    const exhaustDuration = epo + epc;
    const transferDuration = tpo + tpc;
    const blowdownAngle = Math.max(0, epo - tpo);
    const crankCompression = Math.max(0, 360 - inletDuration - transferDuration);
    const powerAngle = Math.max(0, 180 - epo);

    return {
      engineType: mode,
      inletDuration: Number(inletDuration.toFixed(1)),
      exhaustDuration: Number(exhaustDuration.toFixed(1)),
      exhaustAngle: Number(exhaustDuration.toFixed(1)),
      transferDuration: Number(transferDuration.toFixed(1)),
      blowdownAngle: Number(blowdownAngle.toFixed(1)),
      powerAngle: Number(powerAngle.toFixed(1)),
      crankCompression: Number(crankCompression.toFixed(1)),
      overlapAngle: 0,
      suctionAngle: inletDuration,
      compressionAngle: Number((180 - epc).toFixed(1)),
      ignitionAngle: ign,
    };
  }

  // 4-Stroke Diesel or Petrol
  const ivo = Number(values.ivo ?? 15); // deg BTDC
  const ivc = Number(values.ivc ?? 35); // deg ABDC
  const fio = Number(values.fio ?? 22); // deg BTDC (Fuel injection or Spark)
  const evo = Number(values.evo ?? 45); // deg BBDC
  const evc = Number(values.evc ?? 15); // deg ATDC

  const suctionAngle = ivo + 180 + ivc;
  const compressionAngle = 180 - ivc;
  const powerAngle = 180 - evo;
  const exhaustAngle = evo + 180 + evc;
  const overlapAngle = ivo + evc;

  return {
    engineType: mode,
    suctionAngle: Number(suctionAngle.toFixed(1)),
    compressionAngle: Number(compressionAngle.toFixed(1)),
    powerAngle: Number(powerAngle.toFixed(1)),
    exhaustAngle: Number(exhaustAngle.toFixed(1)),
    overlapAngle: Number(overlapAngle.toFixed(1)),
    ignitionAngle: fio,
    inletDuration: suctionAngle,
    exhaustDuration: exhaustAngle,
    transferDuration: 0,
    blowdownAngle: evo,
    crankCompression: 0,
  };
}

// ============================================================================
// EXP 2: FLASH POINT & FIRE POINT
// ============================================================================
export function computeExp2Derived(values: Record<string, number | string>) {
  const fuelId = String(values.fuelId ?? 'diesel');
  const apparatus = String(values.apparatus ?? 'pensky-martens');
  const fuel = FUEL_SPECS[fuelId] ?? FUEL_SPECS.diesel;

  const expectedFlash = apparatus === 'cleveland-open' ? fuel.flashOpenC : fuel.flashClosedC;
  const expectedFire = apparatus === 'cleveland-open' ? fuel.firePointC : fuel.firePointC - 4;

  const obsFlash = Number(values.obsFlashC ?? expectedFlash);
  const obsFire = Number(values.obsFireC ?? expectedFire);
  const diffFlashFire = Math.max(0, obsFire - obsFlash);
  const flashErrorPct = expectedFlash > 0 ? ((obsFlash - expectedFlash) / expectedFlash) * 100 : 0;
  const fireErrorPct = expectedFire > 0 ? ((obsFire - expectedFire) / expectedFire) * 100 : 0;

  return {
    stdFlashC: expectedFlash,
    stdFireC: expectedFire,
    diffFlashFire: Number(diffFlashFire.toFixed(1)),
    flashErrorPct: Number(flashErrorPct.toFixed(2)),
    fireErrorPct: Number(fireErrorPct.toFixed(2)),
  };
}

// ============================================================================
// EXP 3: PERFORMANCE TEST ON 4-STROKE DIESEL ENGINE
// ============================================================================
export function simulateDieselPerformanceState(loadKg: number, ratedRpm: number) {
  // Realistic single-cylinder 4-stroke Kirloskar-type 3.7 kW (5 HP) engine model
  // Speed drops slightly with load (governor droop ~ 3.5%)
  const rpm = Math.max(1200, ratedRpm - loadKg * 2.6);
  const springS = Number((loadKg * 0.08 + 0.15).toFixed(2)); // Small slack-side spring balance reading
  const netLoadKg = Math.max(0, loadKg - springS);
  const torqueNm = netLoadKg * ENGINE_SPECS.g * ENGINE_SPECS.drumRadiusM;
  const bpKw = (2 * Math.PI * rpm * torqueNm) / 60000;

  // Frictional Power ~ 1.32 kW at 1500 RPM (scales modestly with speed^1.3)
  const fpKw = 1.32 * Math.pow(rpm / 1500, 1.3);
  const ipKw = bpKw + fpKw;

  // Willans line + realistic slight high-load fuel enrichment
  // Base fuel rate at no-load ~ 0.115 g/s (~0.414 kg/h), slope ~ 0.062 g/s per kW BP
  const mfKgPerSec = (0.112 + 0.061 * bpKw + 0.0018 * Math.pow(bpKw, 2)) / 1000;
  // Time for 10 cc fuel consumption
  const fuelVolCc = 10;
  const fuelMass10ccKg = (fuelVolCc * 1e-6) * ENGINE_SPECS.dieselDensity;
  const time10ccSec = fuelMass10ccKg / mfKgPerSec;

  // Air intake: Swept volume V_s = (pi/4) * D^2 * L
  const D = ENGINE_SPECS.boreMm / 1000;
  const L = ENGINE_SPECS.strokeMm / 1000;
  const vsM3 = (Math.PI / 4) * D * D * L;
  const etaVol = 0.84 - 0.002 * loadKg;
  const vaActualM3PerSec = vsM3 * (rpm / (60 * 2)) * etaVol;
  const maKgPerSec = vaActualM3PerSec * ENGINE_SPECS.airDensity;

  // Manometer head hw (mm of H2O) from orifice formula:
  // Q_a = Cd * Ao * sqrt(2 * g * h_air), where h_air = (hw/1000) * (rho_w / rho_a)
  const ao = (Math.PI / 4) * Math.pow(ENGINE_SPECS.orificeDiaMm / 1000, 2);
  const vOrifice = vaActualM3PerSec / (ENGINE_SPECS.cdOrifice * ao);
  const hAirM = (vOrifice * vOrifice) / (2 * ENGINE_SPECS.g);
  const hwMm = (hAirM * ENGINE_SPECS.airDensity / ENGINE_SPECS.waterDensity) * 1000;

  return {
    loadKg,
    springS: Number(springS.toFixed(2)),
    rpm: Number(rpm.toFixed(0)),
    time10ccSec: Number(time10ccSec.toFixed(2)),
    hwMm: Number(hwMm.toFixed(1)),
    torqueNm: Number(torqueNm.toFixed(2)),
    bpKw: Number(bpKw.toFixed(3)),
    fpKw: Number(fpKw.toFixed(3)),
    ipKw: Number(ipKw.toFixed(3)),
    maKgPerSec: Number(maKgPerSec.toFixed(5)),
  };
}

export function computeExp3Derived(values: Record<string, number | string>) {
  const loadKg = Number(values.loadKg ?? 0);
  const springKg = Number(values.springKg ?? 0);
  const rpm = Math.max(100, Number(values.rpm ?? 1500));
  const time10ccSec = Math.max(1, Number(values.time10ccSec ?? 60));
  const hwMm = Math.max(0, Number(values.hwMm ?? 25));

  const netLoadKg = Math.max(0, loadKg - springKg);
  const torqueNm = netLoadKg * ENGINE_SPECS.g * ENGINE_SPECS.drumRadiusM;
  const bpKw = (2 * Math.PI * rpm * torqueNm) / 60000;
  const fpKw = 1.32 * Math.pow(rpm / 1500, 1.3);
  const ipKw = bpKw + fpKw;

  const mechEff = ipKw > 0 ? (bpKw / ipKw) * 100 : 0;

  // Mass flow rate of fuel (10 cc)
  const fuelMass10ccKg = (10 * 1e-6) * ENGINE_SPECS.dieselDensity;
  const mfKgPerSec = fuelMass10ccKg / time10ccSec;
  const mfKgPerHr = mfKgPerSec * 3600;
  const bsfc = bpKw > 0.05 ? mfKgPerHr / bpKw : 0;
  const heatInputKw = mfKgPerSec * ENGINE_SPECS.dieselCV;
  const bthEff = heatInputKw > 0 ? (bpKw / heatInputKw) * 100 : 0;
  const ithEff = heatInputKw > 0 ? (ipKw / heatInputKw) * 100 : 0;

  // Air mass flow via orifice
  const ao = (Math.PI / 4) * Math.pow(ENGINE_SPECS.orificeDiaMm / 1000, 2);
  const hAirM = (hwMm / 1000) * (ENGINE_SPECS.waterDensity / ENGINE_SPECS.airDensity);
  const vaActual = ENGINE_SPECS.cdOrifice * ao * Math.sqrt(2 * ENGINE_SPECS.g * hAirM);
  const maKgPerSec = vaActual * ENGINE_SPECS.airDensity;
  const afRatio = mfKgPerSec > 0 ? maKgPerSec / mfKgPerSec : 0;

  // Volumetric efficiency
  const D = ENGINE_SPECS.boreMm / 1000;
  const L = ENGINE_SPECS.strokeMm / 1000;
  const vsM3 = (Math.PI / 4) * D * D * L;
  const vaTheo = vsM3 * (rpm / (60 * 2));
  const volEff = vaTheo > 0 ? (vaActual / vaTheo) * 100 : 0;

  return {
    torqueNm: Number(torqueNm.toFixed(2)),
    bpKw: Number(bpKw.toFixed(3)),
    fpKw: Number(fpKw.toFixed(3)),
    ipKw: Number(ipKw.toFixed(3)),
    mechEff: Number(mechEff.toFixed(2)),
    mfKgPerHr: Number(mfKgPerHr.toFixed(3)),
    bsfc: Number(bsfc.toFixed(3)),
    bthEff: Number(bthEff.toFixed(2)),
    ithEff: Number(ithEff.toFixed(2)),
    afRatio: Number(afRatio.toFixed(2)),
    volEff: Number(volEff.toFixed(2)),
  };
}

// ============================================================================
// EXP 4: HEAT BALANCE TEST ON 4-STROKE DIESEL ENGINE
// ============================================================================
export function simulateHeatBalanceState(
  loadKg: number,
  jacketFlowLpm: number,
  calFlowLpm: number,
  tInletC: number
) {
  const perf = simulateDieselPerformanceState(loadKg, 1500);
  const fuelMass10ccKg = (10 * 1e-6) * ENGINE_SPECS.dieselDensity;
  const mfKgPerSec = fuelMass10ccKg / perf.time10ccSec;
  const mfKgPerMin = mfKgPerSec * 60;
  const qFuelKjMin = mfKgPerMin * ENGINE_SPECS.dieselCV;

  const qBpKjMin = perf.bpKw * 60;
  // Realistic fraction splits: Cooling jacket ~ 27%, Exhaust ~ 29%, Radiation/unaccounted ~ balance
  const targetQw = qFuelKjMin * (0.29 - 0.002 * loadKg);
  const mwKgMin = jacketFlowLpm; // ~ 1 kg/L
  const twOutC = tInletC + targetQw / (Math.max(0.5, mwKgMin) * ENGINE_SPECS.cpWater);

  // Exhaust gas temperature leaving engine rises with load (~210°C at low load to ~430°C at full load)
  const tgInC = 195 + loadKg * 12.5;
  const mgKgMin = (perf.maKgPerSec + mfKgPerSec) * 60;
  const qExTotal = mgKgMin * ENGINE_SPECS.cpGas * (tgInC - tInletC);
  // Calorimeter captures ~62-75% of exhaust sensible heat depending on cal flow
  const calEffectiveness = Math.min(0.82, 0.48 + 0.045 * calFlowLpm);
  const tgOutC = tgInC - calEffectiveness * (tgInC - tInletC - 18);
  const qExCalKjMin = mgKgMin * ENGINE_SPECS.cpGas * (tgInC - tgOutC);
  const tcOutC = tInletC + qExCalKjMin / (Math.max(0.5, calFlowLpm) * ENGINE_SPECS.cpWater);

  return {
    loadKg,
    springKg: perf.springS,
    rpm: perf.rpm,
    time10ccSec: perf.time10ccSec,
    hwMm: perf.hwMm,
    jacketFlowLpm,
    calFlowLpm,
    twInC: tInletC,
    twOutC: Number(twOutC.toFixed(1)),
    tcInC: tInletC,
    tcOutC: Number(tcOutC.toFixed(1)),
    tgInC: Number(tgInC.toFixed(1)),
    tgOutC: Number(tgOutC.toFixed(1)),
    qFuelKjMin,
    qBpKjMin,
    qExTotal,
  };
}

export function computeExp4Derived(values: Record<string, number | string>) {
  const loadKg = Number(values.loadKg ?? 8);
  const springKg = Number(values.springKg ?? 0.8);
  const rpm = Number(values.rpm ?? 1480);
  const time10ccSec = Math.max(1, Number(values.time10ccSec ?? 36));
  const hwMm = Number(values.hwMm ?? 26);
  const jacketFlowLpm = Math.max(0.1, Number(values.jacketFlowLpm ?? 5));
  const calFlowLpm = Math.max(0.1, Number(values.calFlowLpm ?? 4));
  const twInC = Number(values.twInC ?? 25);
  const twOutC = Number(values.twOutC ?? 48);
  const tcInC = Number(values.tcInC ?? 25);
  const tcOutC = Number(values.tcOutC ?? 42);
  const tgInC = Number(values.tgInC ?? 295);
  const tgOutC = Number(values.tgOutC ?? 110);

  const netLoadKg = Math.max(0, loadKg - springKg);
  const torqueNm = netLoadKg * ENGINE_SPECS.g * ENGINE_SPECS.drumRadiusM;
  const bpKw = (2 * Math.PI * rpm * torqueNm) / 60000;

  const fuelMass10ccKg = (10 * 1e-6) * ENGINE_SPECS.dieselDensity;
  const mfKgPerMin = (fuelMass10ccKg / time10ccSec) * 60;
  const qFuelKjMin = mfKgPerMin * ENGINE_SPECS.dieselCV;
  const qBpKjMin = bpKw * 60;
  const qJacketKjMin = jacketFlowLpm * ENGINE_SPECS.cpWater * Math.max(0, twOutC - twInC);

  // Air mass flow
  const ao = (Math.PI / 4) * Math.pow(ENGINE_SPECS.orificeDiaMm / 1000, 2);
  const hAirM = (hwMm / 1000) * (ENGINE_SPECS.waterDensity / ENGINE_SPECS.airDensity);
  const vaActual = ENGINE_SPECS.cdOrifice * ao * Math.sqrt(2 * ENGINE_SPECS.g * hAirM);
  const maKgPerMin = vaActual * ENGINE_SPECS.airDensity * 60;
  const mgKgPerMin = maKgPerMin + mfKgPerMin;

  // Exhaust gas heat using calorimeter energy balance: mg*Cpg*(tgIn - tgOut) = mc*Cpw*(tcOut - tcIn)
  // Thus Q_ex total above ambient twInC:
  const qCalWater = calFlowLpm * ENGINE_SPECS.cpWater * Math.max(0, tcOutC - tcInC);
  const tempDrop = Math.max(1, tgInC - tgOutC);
  const cpgEff = qCalWater / (mgKgPerMin * tempDrop); // apparent or standard 1.005
  const qExhaustKjMin = mgKgPerMin * (cpgEff > 0.5 && cpgEff < 1.6 ? cpgEff : ENGINE_SPECS.cpGas) * Math.max(0, tgInC - twInC);

  const qUnaccountedKjMin = Math.max(0, qFuelKjMin - (qBpKjMin + qJacketKjMin + qExhaustKjMin));

  const pctBp = qFuelKjMin > 0 ? (qBpKjMin / qFuelKjMin) * 100 : 0;
  const pctJacket = qFuelKjMin > 0 ? (qJacketKjMin / qFuelKjMin) * 100 : 0;
  const pctExhaust = qFuelKjMin > 0 ? (qExhaustKjMin / qFuelKjMin) * 100 : 0;
  const pctUnaccounted = qFuelKjMin > 0 ? (qUnaccountedKjMin / qFuelKjMin) * 100 : 0;

  return {
    bpKw: Number(bpKw.toFixed(3)),
    qFuelKjMin: Number(qFuelKjMin.toFixed(1)),
    qBpKjMin: Number(qBpKjMin.toFixed(1)),
    qJacketKjMin: Number(qJacketKjMin.toFixed(1)),
    qExhaustKjMin: Number(qExhaustKjMin.toFixed(1)),
    qUnaccountedKjMin: Number(qUnaccountedKjMin.toFixed(1)),
    pctBp: Number(pctBp.toFixed(2)),
    pctJacket: Number(pctJacket.toFixed(2)),
    pctExhaust: Number(pctExhaust.toFixed(2)),
    pctUnaccounted: Number(pctUnaccounted.toFixed(2)),
  };
}

// ============================================================================
// EXP 5: MORSE TEST ON MULTI-CYLINDER PETROL ENGINE
// ============================================================================
export function simulateMorseState(
  throttlePct: number,
  targetRpm: number,
  cylActive: [boolean, boolean, boolean, boolean]
) {
  // 4-cylinder 4-stroke petrol engine rated ~24 kW @ 3000 RPM, ~15 kW @ 2000 RPM
  const baseCylinderIp = 3.85 * (throttlePct / 100) * (targetRpm / 2000);
  // Subtle realistic cylinder-to-cylinder volumetric distribution differences
  const cylinderFactors = [1.0, 0.96, 1.03, 0.97];
  const cylIp = cylinderFactors.map((f) => baseCylinderIp * f);

  // Frictional power depends predominantly on engine speed (and slightly pumping)
  const fpKw = 2.65 * Math.pow(targetRpm / 2000, 1.4);

  const activeIp = cylIp.reduce((acc, val, idx) => (cylActive[idx] ? acc + val : acc), 0);
  const bpKw = Math.max(0, activeIp - fpKw);
  // Hydraulic dynamometer equation: BP = W * N / C, where C = 2000 (standard lab hydraulic dyne constant)
  const dyneConstant = 2000;
  const dyneLoadKg = (bpKw * dyneConstant) / targetRpm;

  return {
    rpm: targetRpm,
    dyneLoadKg: Number(dyneLoadKg.toFixed(2)),
    bpKw: Number(bpKw.toFixed(3)),
    cylIp: cylIp.map((v) => Number(v.toFixed(3))),
    fpKw: Number(fpKw.toFixed(3)),
    activeCount: cylActive.filter(Boolean).length,
  };
}

export function computeExp5Derived(values: Record<string, number | string>) {
  const rpm = Number(values.rpm ?? 2000);
  const dyneConstant = 2000; // BP (kW) = W * N / 2000
  const wTotal = Number(values.wTotalKg ?? 12.2);
  const w1Cut = Number(values.w1CutKg ?? 8.5);
  const w2Cut = Number(values.w2CutKg ?? 8.65);
  const w3Cut = Number(values.w3CutKg ?? 8.38);
  const w4Cut = Number(values.w4CutKg ?? 8.6);

  const bpTotal = (wTotal * rpm) / dyneConstant;
  const bp1Cut = (w1Cut * rpm) / dyneConstant;
  const bp2Cut = (w2Cut * rpm) / dyneConstant;
  const bp3Cut = (w3Cut * rpm) / dyneConstant;
  const bp4Cut = (w4Cut * rpm) / dyneConstant;

  const ip1 = Math.max(0, bpTotal - bp1Cut);
  const ip2 = Math.max(0, bpTotal - bp2Cut);
  const ip3 = Math.max(0, bpTotal - bp3Cut);
  const ip4 = Math.max(0, bpTotal - bp4Cut);

  const totalIp = ip1 + ip2 + ip3 + ip4;
  const fpKw = Math.max(0, totalIp - bpTotal);
  const mechEff = totalIp > 0 ? (bpTotal / totalIp) * 100 : 0;

  return {
    bpTotal: Number(bpTotal.toFixed(3)),
    ip1: Number(ip1.toFixed(3)),
    ip2: Number(ip2.toFixed(3)),
    ip3: Number(ip3.toFixed(3)),
    ip4: Number(ip4.toFixed(3)),
    totalIp: Number(totalIp.toFixed(3)),
    fpKw: Number(fpKw.toFixed(3)),
    mechEff: Number(mechEff.toFixed(2)),
  };
}

// ============================================================================
// EXP 6: RETARDATION TEST ON A DIESEL ENGINE
// ============================================================================
export function simulateRetardationPhysics(
  n1Rpm: number,
  n2Rpm: number,
  brakeLoadKg: number,
  flywheelInertiaKgM2: number
) {
  // True friction torque around ~ 8.4 N·m at mean speed
  const trueTfNm = 8.4;
  const springS = brakeLoadKg > 0 ? Number((brakeLoadKg * 0.09 + 0.1).toFixed(2)) : 0;
  const tbNm = Math.max(0, brakeLoadKg - springS) * ENGINE_SPECS.g * ENGINE_SPECS.drumRadiusM;

  const omega1 = (2 * Math.PI * n1Rpm) / 60;
  const omega2 = (2 * Math.PI * n2Rpm) / 60;
  const dOmega = Math.max(0.1, omega1 - omega2);

  // t = I * dOmega / T_resisting
  const t1NoLoadSec = (flywheelInertiaKgM2 * dOmega) / trueTfNm;
  const t2LoadedSec = (flywheelInertiaKgM2 * dOmega) / (trueTfNm + tbNm);

  return {
    springS,
    tbNm: Number(tbNm.toFixed(2)),
    t1NoLoadSec: Number(t1NoLoadSec.toFixed(2)),
    t2LoadedSec: Number(t2LoadedSec.toFixed(2)),
    trueTfNm,
  };
}

export function computeExp6Derived(values: Record<string, number | string>) {
  const n1Rpm = Number(values.n1Rpm ?? 1500);
  const n2Rpm = Number(values.n2Rpm ?? 1000);
  const loadKg = Number(values.loadKg ?? 6);
  const springKg = Number(values.springKg ?? 0.64);
  const t1Sec = Math.max(0.2, Number(values.t1Sec ?? 16.2));
  const t2Sec = Math.max(0.1, Number(values.t2Sec ?? 7.4));

  const netLoadKg = Math.max(0, loadKg - springKg);
  const tbNm = netLoadKg * ENGINE_SPECS.g * ENGINE_SPECS.drumRadiusM;
  const denom = Math.max(0.1, t1Sec - t2Sec);
  const tfNm = tbNm * (t2Sec / denom);

  const nMean = (n1Rpm + n2Rpm) / 2;
  const fpKw = (2 * Math.PI * nMean * tfNm) / 60000;

  const omega1 = (2 * Math.PI * n1Rpm) / 60;
  const omega2 = (2 * Math.PI * n2Rpm) / 60;
  const dOmega = Math.max(0.1, omega1 - omega2);
  const inertiaKgM2 = (tfNm * t1Sec) / dOmega;

  return {
    tbNm: Number(tbNm.toFixed(2)),
    tfNm: Number(tfNm.toFixed(2)),
    fpKw: Number(fpKw.toFixed(3)),
    inertiaKgM2: Number(inertiaKgM2.toFixed(3)),
    nMean: Number(nMean.toFixed(0)),
  };
}

// ============================================================================
// EXP 7: DETERMINATION OF COP OF A REFRIGERATION SYSTEM (VCRS - R134a)
// ============================================================================
export function simulateRefrigerationState(
  heaterLoadW: number,
  condenserFanSpeed: string,
  evapWaterMassKg: number,
  ambientTempC: number
) {
  // Condenser saturation temp depends on ambient + fan cooling capacity
  const fanDelta = condenserFanSpeed === 'high' ? 10 : condenserFanSpeed === 'medium' ? 15 : 22;
  const tCondC = ambientTempC + fanDelta;
  // Approximate R134a saturation pressure (bar abs)
  const pCondBar = 2.93 * Math.exp(0.032 * tCondC);

  // Evaporator saturation temp depends on heater load
  const tEvapC = -4 + (heaterLoadW / 1000) * 9;
  const pEvapBar = 2.93 * Math.exp(0.032 * tEvapC);

  // Thermodynamic states (R134a simplified property model)
  const t1C = tEvapC + 5.5; // Slightly superheated suction
  const h1 = 398 + 0.62 * tEvapC + 0.85 * 5.5; // ~ 400 kJ/kg

  // Compression work (isentropic + compressor efficiency ~ 0.78)
  const pressureRatio = Math.max(1.5, pCondBar / pEvapBar);
  const deltaHIsen = 21 * Math.log(pressureRatio);
  const deltaHActual = deltaHIsen / 0.78;
  const h2 = h1 + deltaHActual;
  const t2C = tCondC + 18 + 8 * pressureRatio;

  const t3C = tCondC - 3.5; // Subcooled liquid leaving condenser
  const h3 = 200 + 1.42 * t3C; // Liquid enthalpy R134a
  const h4 = h3; // Isenthalpic expansion
  const t4C = tEvapC;

  // Mass flow rate of R134a (kg/s) ~ 0.0085 - 0.011 kg/s
  const mRefKgSec = 0.0092 * (1 + (heaterLoadW - 500) / 4000);
  const qeKw = (mRefKgSec * (h1 - h4)); // Net refrigerating effect in kW
  const wcKw = (mRefKgSec * (h2 - h1)) / 0.88; // Motor electrical power input (kW)

  // Time for 10 revolutions of energy meter (EMC = 3200 rev/kWh)
  const emc = 3200;
  const time10RevSec = (10 * 3600) / (emc * wcKw);

  // Water temperature drop in 10 minutes (600 s) with heater load applied
  const dtSec = 600;
  const netCoolingWaterKw = Math.max(0.05, qeKw - heaterLoadW / 1000 * 0.45);
  const twInitialC = 24;
  const twFinalC = Math.max(4, twInitialC - (netCoolingWaterKw * dtSec) / (evapWaterMassKg * ENGINE_SPECS.cpWater));

  return {
    pEvapBar: Number(pEvapBar.toFixed(2)),
    pCondBar: Number(pCondBar.toFixed(2)),
    t1C: Number(t1C.toFixed(1)),
    t2C: Number(t2C.toFixed(1)),
    t3C: Number(t3C.toFixed(1)),
    t4C: Number(t4C.toFixed(1)),
    h1: Number(h1.toFixed(1)),
    h2: Number(h2.toFixed(1)),
    h3: Number(h3.toFixed(1)),
    h4: Number(h4.toFixed(1)),
    twInitialC: Number(twInitialC.toFixed(1)),
    twFinalC: Number(twFinalC.toFixed(1)),
    heaterLoadW,
    evapWaterMassKg,
    dtSec,
    time10RevSec: Number(time10RevSec.toFixed(2)),
    qeKw: Number(qeKw.toFixed(3)),
    wcKw: Number(wcKw.toFixed(3)),
  };
}

export function computeExp7Derived(values: Record<string, number | string>) {
  const mWaterKg = Number(values.evapWaterMassKg ?? 15);
  const twInitial = Number(values.twInitialC ?? 24);
  const twFinal = Number(values.twFinalC ?? 15.2);
  const dtSec = Math.max(10, Number(values.dtSec ?? 600));
  const heaterLoadW = Number(values.heaterLoadW ?? 400);
  const time10RevSec = Math.max(1, Number(values.time10RevSec ?? 22.5));
  const t1C = Number(values.t1C ?? 3.5);
  const t3C = Number(values.t3C ?? 38.5);
  const t4C = Number(values.t4C ?? -2);

  // Actual Refrigerating Effect (Water cooling + steady electric heater load balance)
  const qWaterKw = (mWaterKg * ENGINE_SPECS.cpWater * Math.max(0, twInitial - twFinal)) / dtSec;
  const qHeaterKw = (heaterLoadW / 1000) * 0.45;
  const qeKw = qWaterKw + qHeaterKw;

  // Compressor Power via Energy Meter (EMC = 3200 rev/kWh, n = 10 rev)
  const emc = 3200;
  const wcKw = (10 * 3600) / (emc * time10RevSec);

  const actualCop = wcKw > 0 ? qeKw / wcKw : 0;

  // Carnot COP using Evaporator T_L (T4) and Condenser T_H (T3 + 3.5K)
  const tlK = t4C + 273.15;
  const thK = Math.max(tlK + 5, t3C + 3.5 + 273.15);
  const carnotCop = tlK / (thK - tlK);

  const relCopPct = carnotCop > 0 ? (actualCop / carnotCop) * 100 : 0;
  const tonOfRef = qeKw / 3.517;

  return {
    qeKw: Number(qeKw.toFixed(3)),
    wcKw: Number(wcKw.toFixed(3)),
    actualCop: Number(actualCop.toFixed(2)),
    carnotCop: Number(carnotCop.toFixed(2)),
    relCopPct: Number(relCopPct.toFixed(1)),
    tonOfRef: Number(tonOfRef.toFixed(3)),
    tSuctionC: Number(t1C.toFixed(1)),
  };
}

// ============================================================================
// UNIFIED ROW ENRICHMENT & CALCULATION BREAKDOWN
// ============================================================================
export function enrichObservationRow(
  expId: ExperimentId,
  rawValues: Record<string, number | string>
): Record<string, number | string> {
  let derived: Record<string, number | string> = {};
  switch (expId) {
    case 'valve-port-timing':
      derived = computeExp1Derived(rawValues);
      break;
    case 'flash-fire-point':
      derived = computeExp2Derived(rawValues);
      break;
    case 'diesel-performance':
      derived = computeExp3Derived(rawValues);
      break;
    case 'diesel-heat-balance':
      derived = computeExp4Derived(rawValues);
      break;
    case 'morse-test':
      derived = computeExp5Derived(rawValues);
      break;
    case 'retardation-test':
      derived = computeExp6Derived(rawValues);
      break;
    case 'refrigeration-cop':
      derived = computeExp7Derived(rawValues);
      break;
  }
  return { ...rawValues, ...derived };
}

export function getCalculationBreakdown(
  expId: ExperimentId,
  row: ObservationRow | undefined
): CalculationStep[] {
  if (!row) return [];
  const v = row.values;

  switch (expId) {
    case 'valve-port-timing': {
      const mode = String(v.engineType ?? '4-stroke-diesel');
      if (mode === '2-stroke-petrol') {
        return [
          {
            label: 'Exhaust Port Duration',
            formula: 'θ_exh = EPO + EPC',
            substitution: `${v.epo} + ${v.epc}`,
            result: `${v.exhaustDuration}`,
            unit: 'deg CA',
          },
          {
            label: 'Transfer Port Duration',
            formula: 'θ_tr = TPO + TPC',
            substitution: `${v.tpo} + ${v.tpc}`,
            result: `${v.transferDuration}`,
            unit: 'deg CA',
          },
          {
            label: 'Exhaust Blowdown Angle',
            formula: 'θ_bd = EPO − TPO',
            substitution: `${v.epo} − ${v.tpo}`,
            result: `${v.blowdownAngle}`,
            unit: 'deg CA',
          },
          {
            label: 'Inlet Port Duration',
            formula: 'θ_in = IPO + IPC',
            substitution: `${v.ipo} + ${v.ipc}`,
            result: `${v.inletDuration}`,
            unit: 'deg CA',
          },
        ];
      }
      return [
        {
          label: 'Suction Stroke Crank Angle',
          formula: 'θ_suc = IVO + 180° + IVC',
          substitution: `${v.ivo} + 180 + ${v.ivc}`,
          result: `${v.suctionAngle}`,
          unit: 'deg CA',
        },
        {
          label: 'Effective Compression Angle',
          formula: 'θ_comp = 180° − IVC',
          substitution: `180 − ${v.ivc}`,
          result: `${v.compressionAngle}`,
          unit: 'deg CA',
        },
        {
          label: 'Effective Expansion Angle',
          formula: 'θ_exp = 180° − EVO',
          substitution: `180 − ${v.evo}`,
          result: `${v.powerAngle}`,
          unit: 'deg CA',
        },
        {
          label: 'Valve Overlap Duration',
          formula: 'θ_ov = IVO + EVC',
          substitution: `${v.ivo} + ${v.evc}`,
          result: `${v.overlapAngle}`,
          unit: 'deg CA',
        },
      ];
    }

    case 'flash-fire-point':
      return [
        {
          label: 'Flash-to-Fire Temperature Spread',
          formula: 'ΔT = T_fire − T_flash',
          substitution: `${v.obsFireC} − ${v.obsFlashC}`,
          result: `${v.diffFlashFire}`,
          unit: '°C',
        },
        {
          label: 'Flash Point Deviation',
          formula: '% Error = ((T_obs − T_std) / T_std) × 100',
          substitution: `((${v.obsFlashC} − ${v.stdFlashC}) / ${v.stdFlashC}) × 100`,
          result: `${v.flashErrorPct}`,
          unit: '%',
        },
        {
          label: 'Fire Point Deviation',
          formula: '% Error = ((T_fire,obs − T_fire,std) / T_fire,std) × 100',
          substitution: `((${v.obsFireC} − ${v.stdFireC}) / ${v.stdFireC}) × 100`,
          result: `${v.fireErrorPct}`,
          unit: '%',
        },
      ];

    case 'diesel-performance':
      return [
        {
          label: 'Brake Torque',
          formula: 'T = (W − S) × g × R_eff',
          substitution: `(${v.loadKg} − ${v.springKg}) × 9.81 × 0.16`,
          result: `${v.torqueNm}`,
          unit: 'N·m',
        },
        {
          label: 'Brake Power (BP)',
          formula: 'BP = (2π × N × T) / 60000',
          substitution: `(2π × ${v.rpm} × ${v.torqueNm}) / 60000`,
          result: `${v.bpKw}`,
          unit: 'kW',
        },
        {
          label: 'Indicated Power (IP = BP + FP)',
          formula: 'IP = BP + FP',
          substitution: `${v.bpKw} + ${v.fpKw}`,
          result: `${v.ipKw}`,
          unit: 'kW',
        },
        {
          label: 'Mechanical Efficiency',
          formula: 'η_mech = (BP / IP) × 100',
          substitution: `(${v.bpKw} / ${v.ipKw}) × 100`,
          result: `${v.mechEff}`,
          unit: '%',
        },
        {
          label: 'Brake Specific Fuel Consumption',
          formula: 'BSFC = ṁ_f(kg/h) / BP',
          substitution: `${v.mfKgPerHr} / ${v.bpKw}`,
          result: `${v.bsfc}`,
          unit: 'kg/kWh',
        },
        {
          label: 'Brake Thermal Efficiency',
          formula: 'η_bth = (BP × 3600) / (ṁ_f × CV) × 100',
          substitution: `(${v.bpKw} × 3600) / (${v.mfKgPerHr} × 42500) × 100`,
          result: `${v.bthEff}`,
          unit: '%',
        },
      ];

    case 'diesel-heat-balance':
      return [
        {
          label: 'Total Heat Supplied by Fuel (Q_f)',
          formula: 'Q_f = ṁ_f(kg/min) × CV',
          substitution: `((10×10⁻⁶ × 830 / ${v.time10ccSec}) × 60) × 42500`,
          result: `${v.qFuelKjMin}`,
          unit: 'kJ/min',
        },
        {
          label: 'Heat Equivalent to Brake Power (Q_bp)',
          formula: 'Q_bp = BP × 60',
          substitution: `${v.bpKw} × 60`,
          result: `${v.qBpKjMin}`,
          unit: 'kJ/min',
        },
        {
          label: 'Heat to Jacket Cooling Water (Q_w)',
          formula: 'Q_w = ṁ_w × C_pw × (T_w2 − T_w1)',
          substitution: `${v.jacketFlowLpm} × 4.187 × (${v.twOutC} − ${v.twInC})`,
          result: `${v.qJacketKjMin}`,
          unit: 'kJ/min',
        },
        {
          label: 'Heat Carried Away by Exhaust (Q_ex)',
          formula: 'Q_ex = ṁ_g × C_pg × (T_g1 − T_amb)',
          substitution: `Exhaust calorimeter energy balance @ T_g1=${v.tgInC}°C`,
          result: `${v.qExhaustKjMin}`,
          unit: 'kJ/min',
        },
        {
          label: 'Unaccounted & Radiation Losses (Q_un)',
          formula: 'Q_un = Q_f − (Q_bp + Q_w + Q_ex)',
          substitution: `${v.qFuelKjMin} − (${v.qBpKjMin} + ${v.qJacketKjMin} + ${v.qExhaustKjMin})`,
          result: `${v.qUnaccountedKjMin}`,
          unit: 'kJ/min',
        },
      ];

    case 'morse-test':
      return [
        {
          label: 'Total Brake Power (All 4 Firing)',
          formula: 'BP_total = (W_total × N) / C_dyne',
          substitution: `(${v.wTotalKg} × ${v.rpm}) / 2000`,
          result: `${v.bpTotal}`,
          unit: 'kW',
        },
        {
          label: 'Cylinder 1 Indicated Power',
          formula: 'IP_1 = BP_total − BP_1(cut)',
          substitution: `${v.bpTotal} − ((${v.w1CutKg} × ${v.rpm})/2000)`,
          result: `${v.ip1}`,
          unit: 'kW',
        },
        {
          label: 'Total Indicated Power (Σ IP_i)',
          formula: 'IP = IP_1 + IP_2 + IP_3 + IP_4',
          substitution: `${v.ip1} + ${v.ip2} + ${v.ip3} + ${v.ip4}`,
          result: `${v.totalIp}`,
          unit: 'kW',
        },
        {
          label: 'Engine Frictional Power',
          formula: 'FP = IP − BP_total',
          substitution: `${v.totalIp} − ${v.bpTotal}`,
          result: `${v.fpKw}`,
          unit: 'kW',
        },
        {
          label: 'Mechanical Efficiency',
          formula: 'η_mech = (BP_total / IP) × 100',
          substitution: `(${v.bpTotal} / ${v.totalIp}) × 100`,
          result: `${v.mechEff}`,
          unit: '%',
        },
      ];

    case 'retardation-test':
      return [
        {
          label: 'Applied Brake Torque (T_b)',
          formula: 'T_b = (W − S) × g × R_eff',
          substitution: `(${v.loadKg} − ${v.springKg}) × 9.81 × 0.16`,
          result: `${v.tbNm}`,
          unit: 'N·m',
        },
        {
          label: 'Frictional Torque (T_f)',
          formula: 'T_f = T_b × [ t₂ / (t₁ − t₂) ]',
          substitution: `${v.tbNm} × [${v.t2Sec} / (${v.t1Sec} − ${v.t2Sec})]`,
          result: `${v.tfNm}`,
          unit: 'N·m',
        },
        {
          label: 'Frictional Power at Mean Speed',
          formula: 'FP = (2π × N_mean × T_f) / 60000',
          substitution: `(2π × ${v.nMean} × ${v.tfNm}) / 60000`,
          result: `${v.fpKw}`,
          unit: 'kW',
        },
        {
          label: 'Flywheel Moment of Inertia (I)',
          formula: 'I = (T_f × t₁) / (ω₁ − ω₂)',
          substitution: `(${v.tfNm} × ${v.t1Sec}) / (2π(${v.n1Rpm}−${v.n2Rpm})/60)`,
          result: `${v.inertiaKgM2}`,
          unit: 'kg·m²',
        },
      ];

    case 'refrigeration-cop':
      return [
        {
          label: 'Actual Refrigerating Effect (Q_e)',
          formula: 'Q_e = [m_w·C_pw·(T_wi − T_wf)/Δt] + Q_heater',
          substitution: `[${v.evapWaterMassKg}×4.187×(${v.twInitialC}−${v.twFinalC})/${v.dtSec}] + ${((Number(v.heaterLoadW) / 1000) * 0.45).toFixed(3)}`,
          result: `${v.qeKw}`,
          unit: 'kW',
        },
        {
          label: 'Compressor Power Input (W_c)',
          formula: 'W_c = (n_rev × 3600) / (EMC × t_rev)',
          substitution: `(10 × 3600) / (3200 × ${v.time10RevSec})`,
          result: `${v.wcKw}`,
          unit: 'kW',
        },
        {
          label: 'Actual Coefficient of Performance',
          formula: 'COP_act = Q_e / W_c',
          substitution: `${v.qeKw} / ${v.wcKw}`,
          result: `${v.actualCop}`,
          unit: '—',
        },
        {
          label: 'Carnot Theoretical COP',
          formula: 'COP_Carnot = T_L / (T_H − T_L)',
          substitution: `(${Number(v.t4C) + 273.15}) / ((${Number(v.t3C) + 3.5 + 273.15}) − (${Number(v.t4C) + 273.15}))`,
          result: `${v.carnotCop}`,
          unit: '—',
        },
        {
          label: 'Relative COP',
          formula: 'COP_rel = (COP_act / COP_Carnot) × 100',
          substitution: `(${v.actualCop} / ${v.carnotCop}) × 100`,
          result: `${v.relCopPct}`,
          unit: '%',
        },
      ];
  }
}

// ============================================================================
// SAMPLE LAB TRIAL GENERATORS (Clearly tagged as sample lab trials when loaded)
// ============================================================================
export function generateSampleTrials(expId: ExperimentId): ObservationRow[] {
  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const makeRow = (idx: number, raw: Record<string, number | string>): ObservationRow => ({
    id: `sample-${expId}-${idx}-${Date.now()}`,
    trialNo: idx,
    timestamp: now,
    isSample: true,
    values: enrichObservationRow(expId, raw),
  });

  switch (expId) {
    case 'valve-port-timing':
      return [
        makeRow(1, { engineType: '4-stroke-diesel', ivo: 15, ivc: 35, fio: 22, evo: 45, evc: 15 }),
        makeRow(2, { engineType: '4-stroke-petrol', ivo: 12, ivc: 40, fio: 18, evo: 42, evc: 10 }),
        makeRow(3, { engineType: '2-stroke-petrol', ipo: 45, ipc: 45, epo: 58, epc: 58, tpo: 42, tpc: 42, ign: 18 }),
      ];

    case 'flash-fire-point':
      return [
        makeRow(1, { fuelId: 'kerosene', apparatus: 'pensky-martens', obsFlashC: 39, obsFireC: 45 }),
        makeRow(2, { fuelId: 'diesel', apparatus: 'pensky-martens', obsFlashC: 57, obsFireC: 65 }),
        makeRow(3, { fuelId: 'biodiesel', apparatus: 'cleveland-open', obsFlashC: 148, obsFireC: 157 }),
        makeRow(4, { fuelId: 'sae20w40', apparatus: 'cleveland-open', obsFlashC: 221, obsFireC: 237 }),
      ];

    case 'diesel-performance':
      return [0, 4, 8, 12, 16].map((load, i) => {
        const sim = simulateDieselPerformanceState(load, 1500);
        return makeRow(i + 1, {
          loadKg: sim.loadKg,
          springKg: sim.springS,
          rpm: sim.rpm,
          time10ccSec: sim.time10ccSec,
          hwMm: sim.hwMm,
        });
      });

    case 'diesel-heat-balance':
      return [4, 8, 12, 16].map((load, i) => {
        const sim = simulateHeatBalanceState(load, 5.2, 4.0, 26);
        return makeRow(i + 1, {
          loadKg: sim.loadKg,
          springKg: sim.springKg,
          rpm: sim.rpm,
          time10ccSec: sim.time10ccSec,
          hwMm: sim.hwMm,
          jacketFlowLpm: sim.jacketFlowLpm,
          calFlowLpm: sim.calFlowLpm,
          twInC: sim.twInC,
          twOutC: sim.twOutC,
          tcInC: sim.tcInC,
          tcOutC: sim.tcOutC,
          tgInC: sim.tgInC,
          tgOutC: sim.tgOutC,
        });
      });

    case 'morse-test':
      return [50, 75, 95].map((thr, i) => {
        const rpm = 1800;
        const all = simulateMorseState(thr, rpm, [true, true, true, true]);
        const c1 = simulateMorseState(thr, rpm, [false, true, true, true]);
        const c2 = simulateMorseState(thr, rpm, [true, false, true, true]);
        const c3 = simulateMorseState(thr, rpm, [true, true, false, true]);
        const c4 = simulateMorseState(thr, rpm, [true, true, true, false]);
        return makeRow(i + 1, {
          throttlePct: thr,
          rpm,
          wTotalKg: all.dyneLoadKg,
          w1CutKg: c1.dyneLoadKg,
          w2CutKg: c2.dyneLoadKg,
          w3CutKg: c3.dyneLoadKg,
          w4CutKg: c4.dyneLoadKg,
        });
      });

    case 'retardation-test':
      return [4, 6, 8, 10].map((load, i) => {
        const sim = simulateRetardationPhysics(1500, 1000, load, 0.34);
        return makeRow(i + 1, {
          n1Rpm: 1500,
          n2Rpm: 1000,
          loadKg: load,
          springKg: sim.springS,
          t1Sec: sim.t1NoLoadSec,
          t2Sec: sim.t2LoadedSec,
        });
      });

    case 'refrigeration-cop':
      return [250, 450, 650, 850].map((loadW, i) => {
        const sim = simulateRefrigerationState(loadW, 'medium', 15, 28);
        return makeRow(i + 1, {
          heaterLoadW: sim.heaterLoadW,
          evapWaterMassKg: sim.evapWaterMassKg,
          dtSec: sim.dtSec,
          twInitialC: sim.twInitialC,
          twFinalC: sim.twFinalC,
          time10RevSec: sim.time10RevSec,
          pEvapBar: sim.pEvapBar,
          pCondBar: sim.pCondBar,
          t1C: sim.t1C,
          t2C: sim.t2C,
          t3C: sim.t3C,
          t4C: sim.t4C,
        });
      });
  }
}
