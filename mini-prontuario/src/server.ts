/**
 * ============================================================
 * Mini-Prontuario - Servidor HTTP
 * ============================================================
 * Esta semana o servidor e PROPOSITALMENTE simples:
 * um unico arquivo, sem camadas, sem arquitetura.
 * O objetivo e enxergar o HTTP acontecendo.
 *
 * A separacao em camadas chega na Semana 03. Ate la, o que
 * queremos e que voce saiba exatamente o que cada linha faz.
 */
import express from "express";
import { db } from "./database";

const app = express();
const PORT = 3000;

// ------------------------------------------------------------
// MIDDLEWARES - executam ANTES das rotas, em ordem
// ------------------------------------------------------------

app.use(express.json());
app.use(express.static("public"));

// ------------------------------------------------------------
// FUNCOES AUXILIARES DE VALIDACAO
// ------------------------------------------------------------

function parsePatientId(rawId: string): number | null {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) return null;
  return id;
}

function isValidStartedAt(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return false;

  const [datePart, timePart] = value.split("T");
  if (!datePart || !timePart) return false;

  const [yearStr, monthStr, dayStr] = datePart.split("-");
  const [hourStr, minuteStr] = timePart.split(":");
  if (!yearStr || !monthStr || !dayStr || !hourStr || !minuteStr) {
    return false;
  }

  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const hour = Number(hourStr);
  const minute = Number(minuteStr);

  const parsed = new Date(Date.UTC(year, month - 1, day, hour, minute));

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day &&
    parsed.getUTCHours() === hour &&
    parsed.getUTCMinutes() === minute
  );
}

// ------------------------------------------------------------
// ROTAS
// ------------------------------------------------------------

/** Rota de saude: serve para saber se o servidor esta de pe. */
app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

/** Lista os atendimentos (encounters) de um paciente. */
app.get("/api/patients/:id/encounters", (request, response) => {
  const patientId = parsePatientId(request.params.id);
  if (!patientId) {
    return response.status(404).json({ error: "Paciente não encontrado" });
  }

  const patient = db
    .prepare("SELECT id FROM patients WHERE id = ?")
    .get(patientId);

  if (!patient) {
    return response.status(404).json({ error: "Paciente não encontrado" });
  }

  const encounters = db
    .prepare(
      `SELECT
         id,
         patient_id AS patientId,
         started_at AS startedAt,
         chief_complaint AS chiefComplaint,
         notes
       FROM encounters
       WHERE patient_id = ?
       ORDER BY started_at DESC, id DESC`
    )
    .all(patientId);

  return response.status(200).json(encounters);
});

/** Cria um novo atendimento (encounter) para um paciente. */
app.post("/api/patients/:id/encounters", (request, response) => {
  const patientId = parsePatientId(request.params.id);
  if (!patientId) {
    return response.status(404).json({ error: "Paciente não encontrado" });
  }

  const patient = db
    .prepare("SELECT id FROM patients WHERE id = ?")
    .get(patientId);

  if (!patient) {
    return response.status(404).json({ error: "Paciente não encontrado" });
  }

  const { startedAt, chiefComplaint, notes } = request.body ?? {};

  if (typeof chiefComplaint !== "string" || chiefComplaint.trim().length === 0) {
    return response
      .status(400)
      .json({ error: "chiefComplaint é obrigatório e não pode ser vazio" });
  }

  if (!isValidStartedAt(startedAt)) {
    return response
      .status(400)
      .json({ error: "startedAt deve seguir o formato AAAA-MM-DDTHH:MM" });
  }

  const normalizedNotes =
    typeof notes === "string" && notes.trim().length > 0 ? notes.trim() : null;

  const result = db
    .prepare(
      `INSERT INTO encounters (patient_id, started_at, chief_complaint, notes)
       VALUES (?, ?, ?, ?)`
    )
    .run(patientId, startedAt, chiefComplaint.trim(), normalizedNotes);

  const createdEncounter = db
    .prepare(
      `SELECT
         id,
         patient_id AS patientId,
         started_at AS startedAt,
         chief_complaint AS chiefComplaint,
         notes
       FROM encounters
       WHERE id = ?`
    )
    .get(result.lastInsertRowid);

  return response.status(201).json(createdEncounter);
});

// ------------------------------------------------------------
app.listen(PORT, () => {
  console.log(`Mini-Prontuario no ar em http://localhost:${PORT}`);
});