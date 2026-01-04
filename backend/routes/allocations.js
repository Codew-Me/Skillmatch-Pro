const express = require('express');
const router = express.Router();
const { PersonnelProjectAllocation, Personnel, Project } = require('../models');
const { body, validationResult } = require('express-validator');

// GET all allocations
router.get('/', async (req, res) => {
  try {
    const allocations = await PersonnelProjectAllocation.findAll({
      include: [
        {
          model: Personnel,
          attributes: ['id', 'name', 'role']
        },
        {
          model: Project,
          attributes: ['id', 'name']
        }
      ],
      order: [['allocationStartDate', 'ASC']]
    });

    const transformed = allocations.map(alloc => ({
      id: alloc.id,
      personnelId: alloc.personnelId,
      projectId: alloc.projectId,
      personnel: {
        id: alloc.Personnel.id,
        name: alloc.Personnel.name,
        role: alloc.Personnel.role
      },
      project: {
        id: alloc.Project.id,
        name: alloc.Project.name
      },
      allocationStartDate: alloc.allocationStartDate,
      allocationEndDate: alloc.allocationEndDate,
      allocationPercentage: alloc.allocationPercentage,
      createdAt: alloc.createdAt,
      updatedAt: alloc.updatedAt
    }));

    res.json(transformed);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create new allocation
router.post('/', [
  body('personnelId').notEmpty().withMessage('Personnel ID is required'),
  body('projectId').notEmpty().withMessage('Project ID is required'),
  body('allocationStartDate').isISO8601().withMessage('Valid start date is required'),
  body('allocationEndDate').isISO8601().withMessage('Valid end date is required'),
  body('allocationPercentage').isInt({ min: 0, max: 100 }).withMessage('Allocation percentage must be between 0 and 100')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { personnelId, projectId, allocationStartDate, allocationEndDate, allocationPercentage } = req.body;

    // Validate dates
    if (new Date(allocationEndDate) < new Date(allocationStartDate)) {
      return res.status(400).json({ error: 'Allocation end date must be after start date' });
    }

    // Verify personnel exists
    const personnel = await Personnel.findByPk(personnelId);
    if (!personnel) {
      return res.status(404).json({ error: 'Personnel not found' });
    }

    // Verify project exists
    const project = await Project.findByPk(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const allocation = await PersonnelProjectAllocation.create({
      personnelId,
      projectId,
      allocationStartDate: new Date(allocationStartDate),
      allocationEndDate: new Date(allocationEndDate),
      allocationPercentage
    });

    const result = await PersonnelProjectAllocation.findByPk(allocation.id, {
      include: [
        {
          model: Personnel,
          attributes: ['id', 'name', 'role']
        },
        {
          model: Project,
          attributes: ['id', 'name']
        }
      ]
    });

    res.status(201).json({
      id: result.id,
      personnelId: result.personnelId,
      projectId: result.projectId,
      personnel: {
        id: result.Personnel.id,
        name: result.Personnel.name,
        role: result.Personnel.role
      },
      project: {
        id: result.Project.id,
        name: result.Project.name
      },
      allocationStartDate: result.allocationStartDate,
      allocationEndDate: result.allocationEndDate,
      allocationPercentage: result.allocationPercentage,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE allocation
router.delete('/:id', async (req, res) => {
  try {
    const allocation = await PersonnelProjectAllocation.findByPk(req.params.id);
    
    if (!allocation) {
      return res.status(404).json({ error: 'Allocation not found' });
    }

    await allocation.destroy();

    res.json({ message: 'Allocation deleted successfully', id: allocation.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

