const express = require('express');
const router = express.Router();
const { Personnel, Skill, PersonnelSkill } = require('../models');
const { body, validationResult } = require('express-validator');
const { Op } = require('sequelize');

// GET all personnel
router.get('/', async (req, res) => {
  try {
    const personnel = await Personnel.findAll({
      include: [{
        model: Skill,
        as: 'skills',
        through: {
          attributes: ['proficiencyLevel']
        },
        attributes: ['id', 'name', 'category', 'description']
      }],
      order: [['createdAt', 'DESC']]
    });
    
    // Transform data to match frontend expectations
    const transformedPersonnel = personnel.map(person => ({
      _id: person.id,
      name: person.name,
      email: person.email,
      role: person.role,
      experienceLevel: person.experienceLevel,
      skills: person.skills.map(skill => ({
        skill: {
          _id: skill.id,
          name: skill.name,
          category: skill.category,
          description: skill.description
        },
        proficiencyLevel: skill.PersonnelSkill.proficiencyLevel
      })),
      createdAt: person.createdAt,
      updatedAt: person.updatedAt
    }));
    
    res.json(transformedPersonnel);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET single personnel by ID
router.get('/:id', async (req, res) => {
  try {
    const personnel = await Personnel.findByPk(req.params.id, {
      include: [{
        model: Skill,
        as: 'skills',
        through: {
          attributes: ['proficiencyLevel']
        },
        attributes: ['id', 'name', 'category', 'description']
      }]
    });
    
    if (!personnel) {
      return res.status(404).json({ error: 'Personnel not found' });
    }
    
    const transformed = {
      _id: personnel.id,
      name: personnel.name,
      email: personnel.email,
      role: personnel.role,
      experienceLevel: personnel.experienceLevel,
      skills: personnel.skills.map(skill => ({
        skill: {
          _id: skill.id,
          name: skill.name,
          category: skill.category,
          description: skill.description
        },
        proficiencyLevel: skill.PersonnelSkill.proficiencyLevel
      })),
      createdAt: personnel.createdAt,
      updatedAt: personnel.updatedAt
    };
    
    res.json(transformed);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create new personnel
router.post('/', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('role').trim().notEmpty().withMessage('Role/Title is required'),
  body('experienceLevel').isIn(['Junior', 'Mid-Level', 'Senior']).withMessage('Invalid experience level')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, role, experienceLevel } = req.body;
    
    const personnel = await Personnel.create({
      name,
      email,
      role,
      experienceLevel
    });

    const result = await Personnel.findByPk(personnel.id, {
      include: [{
        model: Skill,
        as: 'skills',
        through: {
          attributes: ['proficiencyLevel']
        },
        attributes: ['id', 'name', 'category']
      }]
    });

    const transformed = {
      _id: result.id,
      name: result.name,
      email: result.email,
      role: result.role,
      experienceLevel: result.experienceLevel,
      skills: result.skills.map(skill => ({
        skill: {
          _id: skill.id,
          name: skill.name,
          category: skill.category
        },
        proficiencyLevel: skill.PersonnelSkill.proficiencyLevel
      })),
      createdAt: result.createdAt,
      updatedAt: result.updatedAt
    };
    
    res.status(201).json(transformed);
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// PUT update personnel
router.put('/:id', [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('email').optional().isEmail().withMessage('Please provide a valid email'),
  body('experienceLevel').optional().isIn(['Junior', 'Mid-Level', 'Senior']).withMessage('Invalid experience level')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, role, experienceLevel } = req.body;
    
    const personnel = await Personnel.findByPk(req.params.id);
    if (!personnel) {
      return res.status(404).json({ error: 'Personnel not found' });
    }

    if (name) personnel.name = name;
    if (email) personnel.email = email;
    if (role) personnel.role = role;
    if (experienceLevel) personnel.experienceLevel = experienceLevel;

    await personnel.save();

    const result = await Personnel.findByPk(personnel.id, {
      include: [{
        model: Skill,
        as: 'skills',
        through: {
          attributes: ['proficiencyLevel']
        },
        attributes: ['id', 'name', 'category']
      }]
    });

    const transformed = {
      _id: result.id,
      name: result.name,
      email: result.email,
      role: result.role,
      experienceLevel: result.experienceLevel,
      skills: result.skills.map(skill => ({
        skill: {
          _id: skill.id,
          name: skill.name,
          category: skill.category
        },
        proficiencyLevel: skill.PersonnelSkill.proficiencyLevel
      })),
      createdAt: result.createdAt,
      updatedAt: result.updatedAt
    };

    res.json(transformed);
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// DELETE personnel
router.delete('/:id', async (req, res) => {
  try {
    const personnel = await Personnel.findByPk(req.params.id);
    
    if (!personnel) {
      return res.status(404).json({ error: 'Personnel not found' });
    }

    await personnel.destroy();

    res.json({ message: 'Personnel deleted successfully', id: personnel.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST assign skill to personnel
router.post('/:id/skills', [
  body('skillId').notEmpty().withMessage('Skill ID is required'),
  body('proficiencyLevel').isIn(['Beginner', 'Intermediate', 'Advanced', 'Expert']).withMessage('Invalid proficiency level')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { skillId, proficiencyLevel } = req.body;
    const personnel = await Personnel.findByPk(req.params.id);

    if (!personnel) {
      return res.status(404).json({ error: 'Personnel not found' });
    }

    // Check if skill already assigned, update or create
    const [personnelSkill, created] = await PersonnelSkill.findOrCreate({
      where: {
        personnelId: req.params.id,
        skillId: skillId
      },
      defaults: {
        personnelId: req.params.id,
        skillId: skillId,
        proficiencyLevel: proficiencyLevel
      }
    });

    if (!created) {
      personnelSkill.proficiencyLevel = proficiencyLevel;
      await personnelSkill.save();
    }

    const result = await Personnel.findByPk(req.params.id, {
      include: [{
        model: Skill,
        as: 'skills',
        through: {
          attributes: ['proficiencyLevel']
        },
        attributes: ['id', 'name', 'category', 'description']
      }]
    });

    const transformed = {
      _id: result.id,
      name: result.name,
      email: result.email,
      role: result.role,
      experienceLevel: result.experienceLevel,
      skills: result.skills.map(skill => ({
        skill: {
          _id: skill.id,
          name: skill.name,
          category: skill.category,
          description: skill.description
        },
        proficiencyLevel: skill.PersonnelSkill.proficiencyLevel
      })),
      createdAt: result.createdAt,
      updatedAt: result.updatedAt
    };

    res.json(transformed);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE skill from personnel
router.delete('/:id/skills/:skillId', async (req, res) => {
  try {
    const personnel = await Personnel.findByPk(req.params.id);

    if (!personnel) {
      return res.status(404).json({ error: 'Personnel not found' });
    }

    await PersonnelSkill.destroy({
      where: {
        personnelId: req.params.id,
        skillId: req.params.skillId
      }
    });

    const result = await Personnel.findByPk(req.params.id, {
      include: [{
        model: Skill,
        as: 'skills',
        through: {
          attributes: ['proficiencyLevel']
        },
        attributes: ['id', 'name', 'category']
      }]
    });

    const transformed = {
      _id: result.id,
      name: result.name,
      email: result.email,
      role: result.role,
      experienceLevel: result.experienceLevel,
      skills: result.skills.map(skill => ({
        skill: {
          _id: skill.id,
          name: skill.name,
          category: skill.category
        },
        proficiencyLevel: skill.PersonnelSkill.proficiencyLevel
      })),
      createdAt: result.createdAt,
      updatedAt: result.updatedAt
    };

    res.json(transformed);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
