/**
 * ============================================================
 * TODO 6 -- Service de Encounter
 * ============================================================
 * Migre para ca: a verificacao patientExists, a query de list
 * (ordenada por started_at DESC), a validacao + insert de
 * create, e a funcao toEncounterJson.
 *
 *   export const encountersService = {
 *     list(patientId: string) { ... },
 *     create(patientId: string, data: { startedAt: string; chiefComplaint: string; notes?: string }) { ... },
 *   };
 * ============================================================
 */

import { db } from "../db/database.ts";

export type EncounterRow = {
  id: number;
  patient_id: number;
  started_at: string;
  chief_complaint: string;
  notes: string | null;
};

export type EncounterDTO = {
  id: number;
  patientId: number;
  startedAt: string;
  chiefComplaint: string;
  notes: string | null;
};

function toEncounterJson(row: EncounterRow): EncounterDTO {
  return {
    id: row.id,
    patientId: row.patient_id,
    startedAt: row.started_at,
    chiefComplaint: row.chief_complaint,
    notes: row.notes,
  };
}

function isBlank(value: unknown): boolean {
  return typeof value !== "string" || value.trim() === "";
}

export const encountersService = {
  patientExists(id: string): boolean {
    return db.prepare("SELECT 1 FROM patients WHERE id = ?").get(id) !== undefined;
  },

  findByPatientId(patientId: string): EncounterDTO[] {
    const rows = db
      .prepare(
        `SELECT id, patient_id, started_at, chief_complaint, notes
           FROM encounters
          WHERE patient_id = ?
          ORDER BY started_at DESC`
      )
      .all(patientId) as EncounterRow[];

    return rows.map(toEncounterJson);
  },

  create(
    patientId: string,
    data: { startedAt: string; chiefComplaint: string; notes?: string | null }
  ): EncounterDTO {
    const result = db
      .prepare(
        `INSERT INTO encounters (patient_id, started_at, chief_complaint, notes)
         VALUES (?, ?, ?, ?)`
      )
      .run(
        patientId,
        data.startedAt,
        data.chiefComplaint.trim(),
        isBlank(data.notes) ? null : data.notes!.trim()
      );

    const created = db
      .prepare(
        `SELECT id, patient_id, started_at, chief_complaint, notes
           FROM encounters WHERE id = ?`
      )
      .get(result.lastInsertRowid) as EncounterRow;

    return toEncounterJson(created);
  },
};