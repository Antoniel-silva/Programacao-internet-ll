/**
 * ============================================================
 * TODO 5 -- Controller de Encounter
 * ============================================================
 * Mesma regra do TODO 2: traduz HTTP <-> dominio, chama o
 * Service (TODO 6), nunca acessa o banco diretamente.
 *
 * Repare que aqui o id do paciente vem de req.params.id (por
 * causa do mergeParams no TODO 4) -- e nao de um :patientId
 * separado.
 *
 *   import { encountersService } from "../services/encounters.service.ts";
 *
 *   export const encountersController = {
 *     list(req, res) { ... },
 *     create(req, res) { ... },
 *   };
 * ============================================================
 */

import { Request, Response } from "express";
import { encountersService } from "../services/encounters.service.ts";

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

function isBlank(value: unknown): boolean {
  return typeof value !== "string" || value.trim() === "";
}

export const encountersController = {
  getByPatientId(req: Request, res: Response) {
    const patientId = String(req.params.id);

    if (!encountersService.patientExists(patientId)) {
      res.status(404).json({ error: "Paciente nao encontrado." });
      return;
    }

    const encounters = encountersService.findByPatientId(patientId);
    res.status(200).json(encounters);
  },

  create(req: Request, res: Response) {
    const patientId = String(req.params.id);

    if (!encountersService.patientExists(patientId)) {
      res.status(404).json({ error: "Paciente nao encontrado." });
      return;
    }

    const { startedAt, chiefComplaint, notes } = req.body ?? {};

    if (isBlank(chiefComplaint)) {
      res.status(400).json({ error: "O campo 'chiefComplaint' e obrigatorio." });
      return;
    }

    if (isBlank(startedAt) || !ISO_DATE_TIME.test(startedAt)) {
      res
        .status(400)
        .json({ error: "O campo 'startedAt' e obrigatorio no formato AAAA-MM-DDTHH:MM." });
      return;
    }

    const created = encountersService.create(patientId, {
      startedAt,
      chiefComplaint,
      notes,
    });

    res.status(201).json(created);
  },
};