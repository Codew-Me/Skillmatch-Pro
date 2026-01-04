const express = require('express');
const router = express.Router();
const { Skill } = require('../models');
const { body, validationResult } = require('express-validator');

// GET all skills
router.get('/', async (req, res) => {
  try {
    const skills = await Skill.findAll({
      order: [['name', 'ASC']]
    });
    
    const transformed = skills.map(skill => ({
      _id: skill.id,
      name: skill.name,
      category: skill.category,
      description: skill.description,
      createdAt: skill.createdAt,
      updatedAt: skill.updatedAt
    }));
    
    res.json(transformed);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET single skill by ID
router.get('/:id', async (req, res) => {
  try {
    const skill = await Skill.findByPk(req.params.id);
    
    if (!skill) {
      return res.status(404).json({ error: 'Skill not found' });
    }
    
    const transformed = {
      _id: skill.id,
      name: skill.name,
      category: skill.category,
      description: skill.description,
      createdAt: skill.createdAt,
      updatedAt: skill.updatedAt
    };
    
    res.json(transformed);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create new skill
router.post('/', [
  body('name').trim().notEmpty().withMessage('Skill name is required'),
  body('category').isIn(['Programming Language', 'Framework', 'Tool', 'Soft Skill', 'Database', 'Cloud Platform']).withMessage('Invalid category')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, category, description } = req.body;
    
    const skill = await Skill.create({
      name,
      category,
      description: description || ''
    });

    const transformed = {
      _id: skill.id,
      name: skill.name,
      category: skill.category,
      description: skill.description,
      createdAt: skill.createdAt,
      updatedAt: skill.updatedAt
    };

    res.status(201).json(transformed);
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ error: 'Skill name already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// PUT update skill
router.put('/:id', [
  body('name').optional().trim().notEmpty().withMessage('Skill name cannot be empty'),
  body('category').optional().isIn(['Programming Language', 'Framework', 'Tool', 'Soft Skill', 'Database', 'Cloud Platform']).withMessage('Invalid category')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, category, description } = req.body;
    
    const skill = await Skill.findByPk(req.params.id);

    if (!skill) {
      return res.status(404).json({ error: 'Skill not found' });
    }

    if (name) skill.name = name;
    if (category) skill.category = category;
    if (description !== undefined) skill.description = description;

    await skill.save();

    const transformed = {
      _id: skill.id,
      name: skill.name,
      category: skill.category,
      description: skill.description,
      createdAt: skill.createdAt,
      updatedAt: skill.updatedAt
    };

    res.json(transformed);
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ error: 'Skill name already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// DELETE skill
router.delete('/:id', async (req, res) => {
  try {
    const skill = await Skill.findByPk(req.params.id);
    
    if (!skill) {
      return res.status(404).json({ error: 'Skill not found' });
    }

    await skill.destroy();

    res.json({ message: 'Skill deleted successfully', id: skill.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
