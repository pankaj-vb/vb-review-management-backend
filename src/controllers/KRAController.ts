// src/controllers/KRAController.ts
import { Request, Response } from 'express';
import KRAModel from '../models/KraModel';
import { KRA } from '../types/KRA';

// Handle KRA
export const createKRA = async (req: Request, res: Response): Promise<void> => {
  const {
    department_id,
    grade_id,
    kra_desc,
  } = req.body;

  try {
    const newKRA: KRA = {
      department_id,
      grade_id,
      kra_desc,
    };

    // First validate if KRA already exists
    KRAModel.getDeparmentGradeKRAs(department_id, grade_id, (err, results) => {
      if (err) {
        console.error('DB Query Error:', err);
        return res.status(500).json({ error: 'Failed to check existing KRA.' });
      }

      if (results.length > 0) {
        return res.status(409).json({ error: 'KRA already exists.' });
      }

      // If not exists, create a new one
      KRAModel.createKRA(newKRA, (err, result) => {
        if (err) {
          console.error('DB Insert Error:', err);
          return res.status(500).json({ error: 'Failed to save KRA info.' }); //
        }

        return res.status(201).json({
          message: 'KRA saved successfully.',
          result: {
            id: result.insertId,
            ...newKRA,
          },
        });
      });
    });

  } catch (error) {
    console.error('Unexpected Error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
};



// update KRA
export const editKRA = async (req: Request, res: Response): Promise<void> => {
  const {
    id,
    department_id,
    grade_id,
    kra_desc,
  } = req.body;

  try {
    const updateKRA: KRA = {
      id: id,
      department_id: department_id,
      grade_id: grade_id,
      kra_desc: kra_desc,
    };

    KRAModel.editKRA(updateKRA, (err, result) => {
      if (err) {
        console.error('DB updated Error:', err);
        res.status(500).json({ error: 'Failed to update KRA info.' });
      }
      res.status(201).json({
        message: 'KRA updated successfully.',
        result: {
          id: result.insertId,
          ...updateKRA,
        },
      });
    });
  } catch (error) {
    console.error('DB Insert Error:', error);
    res.status(500).json({ error: 'Failed to save KRA info.' });
  }
};

// Delete KRA
export const deleteKRA = (req: Request, res: Response) => {
  const id = Number(req.params.id);
  KRAModel.deleteKRA(id, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to delete KRAs.' });
    }
    res.json(results);
  });
};

// Get all KRAs
export const getAllKRAs = (req: Request, res: Response) => {
  KRAModel.getAllKRAs((err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to retrieve KRAs.' });
    }
    res.json(results);
  });
};

// Get all Grades
export const getAllGrades = (req: Request, res: Response) => {
  KRAModel.getAllGrades((err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to retrieve Grades.' });
    }
    res.json(results);
  });
};

// Get KRAs based on the Department
export const getDeparmentKRAs = (req: Request, res: Response) => {
  const department_id = Number(req.params.id);
  KRAModel.getDeparmentKRAs(department_id, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to retrieve KRAs.' });
    }
    res.json(results);
  });
};

