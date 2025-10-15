// src/controllers/DepartmentController.ts
import { Request, Response } from 'express';
import DepartmentModel from '../models/DepartmentModel';
import { Department } from '../types/Department';

// Handle Department
export const createDepartment = async (req: Request, res: Response): Promise<void> => {

    const {
      department_name,
      department_desc
    } = req.body;

    try {
      const newDepartment: Department = {
        department_name: department_name,
        department_desc: department_desc
      };

      DepartmentModel.createDepartment(newDepartment, (err, result) => {
        if (err) {
          console.error('DB Insert Error:', err);
          res.status(500).json({ error: 'Failed to save department info.' });
        }
        res.status(201).json({
          message: 'department saved successfully.',
          result: {
            id: result.insertId,
            ...newDepartment,
          },
        });
      });
    } catch (error) {
      console.error('DB Insert Error:', error);
      res.status(500).json({ error: 'Failed to save department info.' });
    }
};

// Get all Department
export const getAllDepartments = (req: Request, res: Response) => {
  DepartmentModel.getAllDepartments((err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to retrieve department.' });
    }
    res.json(results);
  });
};

// Delete Department
export const deleteDepartment = (req: Request, res: Response) => {
  const id = Number(req.params.id);
  DepartmentModel.deleteDepartment(id, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to delete Department.' });
    }
    res.json(results);
  });
};

// Update Department
export const updateDepartment = (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { department_name, department_desc } = req.body;
  const departmentData = {
    department_id: id,
    department_name: department_name,
    department_desc: department_desc,
  };

  DepartmentModel.updateDepartment(departmentData, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to update department.' });
    }
    res.json(results);
  });
};

