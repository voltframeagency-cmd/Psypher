import {
  MODULAR_REGISTRY,
  type PsychometricModuleDefinition,
} from "@/lib/psychology/modular/registry";

export interface ModularDimensionResult {
  id: string;
  label: string;
  status: "directly_assessed" | "insufficient_information";
  score: number | null; // 0-100 or null when missing data prevents scoring
  answeredCount: number;
  expectedCount: number;
  completionRatio: number;
}

export interface ModularScoreSnapshot {
  moduleId: PsychometricModuleDefinition["id"];
  moduleVersion: string;
  scoringKeyVersion: string;
  licenseStatus: PsychometricModuleDefinition["licenseStatus"];
  overallStatus: "complete" | "partial" | "insufficient_information";
  dimensions: ModularDimensionResult[];
  invalidItems: string[];
  reproducibilityDigest: string;
}

export interface ModularProgressRecord {
  schemaVersion: "1.0.0";
  moduleId: PsychometricModuleDefinition["id"];
  moduleVersion: string;
  responses: Record<string, number>;
  updatedAtIso: string;
}

function stableHash(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

/**
 * Deterministic, missing-data-safe scorer for experimental modular assessments.
 * Never imputes neutral midpoints (50) for missing responses.
 */
export function scoreModularResponses(
  moduleId: PsychometricModuleDefinition["id"],
  responses: Record<string, number>
): ModularScoreSnapshot {
  const def = MODULAR_REGISTRY[moduleId];
  const validKeys = new Set<string>();
  for (const dim of def.dimensions) {
    dim.plusItems.forEach((k) => validKeys.add(k));
    dim.minusItems.forEach((k) => validKeys.add(k));
  }

  const invalidItems: string[] = [];
  for (const [key, val] of Object.entries(responses)) {
    if (!validKeys.has(key)) {
      invalidItems.push(key);
      continue;
    }
    if (
      typeof val !== "number" ||
      !Number.isInteger(val) ||
      val < def.scaleMin ||
      val > def.scaleMax
    ) {
      invalidItems.push(key);
    }
  }

  const dimensions: ModularDimensionResult[] = def.dimensions.map((dim) => {
    const allItems = [...dim.plusItems, ...dim.minusItems];
    const expectedCount = allItems.length;
    let sum = 0;
    let answeredCount = 0;

    for (const key of dim.plusItems) {
      const v = responses[key];
      if (Number.isInteger(v) && v >= def.scaleMin && v <= def.scaleMax) {
        sum += v;
        answeredCount++;
      }
    }
    for (const key of dim.minusItems) {
      const v = responses[key];
      if (Number.isInteger(v) && v >= def.scaleMin && v <= def.scaleMax) {
        sum += def.scaleMax + def.scaleMin - v;
        answeredCount++;
      }
    }

    const completionRatio = expectedCount > 0 ? answeredCount / expectedCount : 0;
    if (completionRatio < dim.minCompletionRatio || answeredCount === 0) {
      return {
        id: dim.id,
        label: dim.label,
        status: "insufficient_information",
        score: null,
        answeredCount,
        expectedCount,
        completionRatio: Number(completionRatio.toFixed(2)),
      };
    }

    const mean = sum / answeredCount;
    const span = Math.max(1, def.scaleMax - def.scaleMin);
    const normalized = Math.round(((mean - def.scaleMin) / span) * 100);

    return {
      id: dim.id,
      label: dim.label,
      status: "directly_assessed",
      score: Math.max(0, Math.min(100, normalized)),
      answeredCount,
      expectedCount,
      completionRatio: Number(completionRatio.toFixed(2)),
    };
  });

  const completeDims = dimensions.filter((d) => d.status === "directly_assessed").length;
  const overallStatus: ModularScoreSnapshot["overallStatus"] =
    dimensions.length === 0 || completeDims === 0
      ? "insufficient_information"
      : completeDims === dimensions.length
        ? "complete"
        : "partial";

  const canonicalEntries = Object.keys(responses)
    .sort()
    .map((k) => `${k}=${responses[k]}`)
    .join("&");

  const reproducibilityDigest = stableHash(
    `${def.id}@${def.version}#${def.scoringKeyVersion}|${canonicalEntries}`
  );

  return {
    moduleId: def.id,
    moduleVersion: def.version,
    scoringKeyVersion: def.scoringKeyVersion,
    licenseStatus: def.licenseStatus,
    overallStatus,
    dimensions,
    invalidItems,
    reproducibilityDigest,
  };
}

const STORAGE_PREFIX = "psypher_modular_progress_v1_";

export interface MinimalStorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function saveModuleProgress(
  moduleId: PsychometricModuleDefinition["id"],
  responses: Record<string, number>,
  storage: MinimalStorageAdapter | undefined = typeof window !== "undefined"
    ? window.localStorage
    : undefined
): ModularProgressRecord | null {
  if (!storage) return null;
  const def = MODULAR_REGISTRY[moduleId];
  const record: ModularProgressRecord = {
    schemaVersion: "1.0.0",
    moduleId,
    moduleVersion: def.version,
    responses: { ...responses },
    updatedAtIso: new Date().toISOString(),
  };
  storage.setItem(`${STORAGE_PREFIX}${moduleId}`, JSON.stringify(record));
  return record;
}

export function loadModuleProgress(
  moduleId: PsychometricModuleDefinition["id"],
  storage: MinimalStorageAdapter | undefined = typeof window !== "undefined"
    ? window.localStorage
    : undefined
): ModularProgressRecord | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(`${STORAGE_PREFIX}${moduleId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ModularProgressRecord;
    const def = MODULAR_REGISTRY[moduleId];
    if (
      parsed.schemaVersion !== "1.0.0" ||
      parsed.moduleId !== moduleId ||
      parsed.moduleVersion !== def.version ||
      typeof parsed.responses !== "object" ||
      parsed.responses === null
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearModuleProgress(
  moduleId: PsychometricModuleDefinition["id"],
  storage: MinimalStorageAdapter | undefined = typeof window !== "undefined"
    ? window.localStorage
    : undefined
): void {
  if (!storage) return;
  storage.removeItem(`${STORAGE_PREFIX}${moduleId}`);
}
