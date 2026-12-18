/**
 * ============================================================
 * TODO 2 -- Controller de Patient
 * ============================================================
 * O controller traduz HTTP <-> dominio. Ele:
 *   - le req.params / req.body
 *   - chama o Service (que ainda nao existe -- e o TODO 3)
 *   - formata a resposta (res.status().json())
 *
 * O controller NUNCA:
 *   - chama db.prepare diretamente
 *   - contem "if" de regra de negocio (ex.: "CNS ja existe?")
 *
 * Migre a LOGICA DE TRADUCAO HTTP das 3 rotas de patients que
 * estao em server.ts (list, getById, create) para ca. A
 * validacao de formato e a checagem de duplicidade vao para o
 * Service, no TODO 3.
 *
 * Dica de assinatura:
 *   import { patientsService } from "../services/patients.service.ts";
 *
 *   export const patientsController = {
 *     list(req, res) { ... },
 *     getById(req, res) { ... },
 *     create(req, res) { ... },
 *   };
 * ============================================================
 */

/**
 * ============================================================
 * TODO 13 (Encontro 2, continuacao) -- Controller de upload
 * ============================================================
 * uploadPhoto(req, res):
 *   - se !req.file -> throw new UnprocessableEntityError()
 *   - chama patientsService.setPhoto(req.params.id, req.file.filename)
 *   - responde 200 com o paciente atualizado
 * ============================================================
 */

import { Request, Response } from "express";
import { patientsService } from "../services/patients.service.ts";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isBlank(value: unknown): boolean {
  return typeof value !== "string" || value.trim() === "";
}

function validatePatientInput(body: any): string | null {
  if (isBlank(body?.name)) {
    return "O campo 'name' e obrigatorio e nao pode ser vazio.";
  }
  if (isBlank(body?.birthDate) || !ISO_DATE.test(body.birthDate)) {
    return "O campo 'birthDate' e obrigatorio e deve estar no formato AAAA-MM-DD.";
  }
  if (isBlank(body?.nationalId)) {
    return "O campo 'nationalId' e obrigatorio.";
  }
  return null;
}

export const patientsController = {
  getAll(_req: Request, res: Response) {
    const patients = patientsService.findAll();
    res.status(200).json(patients);
  },

  getById(req: Request, res: Response) {
    // Usamos String() para garantir que o ID seja sempre do tipo string
    const patient = patientsService.findById(String(req.params.id));

    if (!patient) {
      res.status(404).json({ error: "Paciente nao encontrado." });
      return;
    }

    res.status(200).json(patient);
  },

  create(req: Request, res: Response) {
    const problem = validatePatientInput(req.body);

    if (problem) {
      res.status(400).json({ error: problem });
      return;
    }

    try {
      const created = patientsService.create(req.body);
      res.status(201).json(created);
    } catch (err: any) {
      if (err.statusCode === 409) {
        res.status(409).json({ error: err.message });
        return;
      }
      throw err;
    }
  }
};
