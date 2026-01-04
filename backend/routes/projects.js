const express = require('express');
const router = express.Router();
const { Project, Skill, ProjectRequiredSkill, Personnel, PersonnelSkill } = require('../models');
const { body, validationResult } = require('express-validator');

// GET all projects
router.get('/', async (req, res) => {
  try {
    const projects = await Project.findAll({
      include: [{
        model: Skill,
        as: 'requiredSkills',
        through: {
          attributes: ['minProficiencyLevel']
        },
        attributes: ['id', 'name', 'category']
      }],
      order: [['createdAt', 'DESC']]
    });
    
    const transformed = projects.map(project => ({
      _id: project.id,
      name: project.name,
      description: project.description,
      startDate: project.startDate,
      endDate: project.endDate,
      status: project.status,
      requiredSkills: project.requiredSkills.map(skill => ({
        skill: {
          _id: skill.id,
          name: skill.name,
          category: skill.category
        },
        minProficiencyLevel: skill.ProjectRequiredSkill.minProficiencyLevel
      })),
      createdAt: project.createdAt,
      updatedAt: project.updatedAt
    }));
    
    res.json(transformed);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Proficiency level hierarchy for comparison
const proficiencyLevels = {
  'Beginner': 1,
  'Intermediate': 2,
  'Advanced': 3,
  'Expert': 4
};

// Helper function to check if proficiency meets minimum requirement
function meetsProficiencyLevel(userLevel, requiredLevel) {
  return proficiencyLevels[userLevel] >= proficiencyLevels[requiredLevel];
}

// GET skill gap analysis for a project (must be before /:id route)
router.get('/:projectId/skill-gap-analysis', async (req, res) => {
  try {
    const projectId = req.params.projectId;
    
    // Fetch project with required skills
    const project = await Project.findByPk(projectId, {
      include: [{
        model: Skill,
        as: 'requiredSkills',
        through: {
          attributes: ['minProficiencyLevel']
        },
        attributes: ['id', 'name', 'category']
      }]
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Edge case: No required skills
    if (!project.requiredSkills || project.requiredSkills.length === 0) {
      return res.json({
        project: {
          id: project.id,
          _id: project.id, // For consistency with frontend
          name: project.name
        },
        fullyMatched: [],
        nearMatches: [],
        criticalSkillGaps: [],
        message: 'No required skills defined for this project'
      });
    }

    // Fetch all personnel with their skills
    const allPersonnel = await Personnel.findAll({
      include: [{
        model: Skill,
        as: 'skills',
        through: {
          attributes: ['proficiencyLevel']
        },
        attributes: ['id', 'name', 'category']
      }]
    });

    // Edge case: No personnel
    if (!allPersonnel || allPersonnel.length === 0) {
      const criticalGaps = project.requiredSkills.map(reqSkill => ({
        skill: reqSkill.name,
        requiredLevel: reqSkill.ProjectRequiredSkill.minProficiencyLevel,
        availablePersonnel: 0
      }));

      return res.json({
        project: {
          id: project.id,
          _id: project.id, // For consistency with frontend
          name: project.name
        },
        fullyMatched: [],
        nearMatches: [],
        criticalSkillGaps: criticalGaps
      });
    }

    const fullyMatched = [];
    const nearMatches = [];
    const skillAvailabilityMap = {}; // Track how many personnel have each skill at required level

    // Initialize skill availability map
    project.requiredSkills.forEach(reqSkill => {
      skillAvailabilityMap[reqSkill.id] = {
        skillName: reqSkill.name,
        requiredLevel: reqSkill.ProjectRequiredSkill.minProficiencyLevel,
        count: 0
      };
    });

    // Analyze each personnel
    for (const person of allPersonnel) {
      const matchedSkillsCount = [];
      const missingSkills = [];
      const underQualifiedSkills = [];

      // Check each required skill
      for (const requiredSkill of project.requiredSkills) {
        const personSkill = person.skills.find(
          s => s.id === requiredSkill.id
        );

        if (personSkill) {
          const personProficiency = personSkill.PersonnelSkill.proficiencyLevel;
          const requiredProficiency = requiredSkill.ProjectRequiredSkill.minProficiencyLevel;

          if (meetsProficiencyLevel(personProficiency, requiredProficiency)) {
            matchedSkillsCount.push(requiredSkill.id);
            // Count this person as having the skill at required level
            skillAvailabilityMap[requiredSkill.id].count++;
          } else {
            // Person has skill but below required level
            underQualifiedSkills.push({
              skill: requiredSkill.name,
              requiredLevel: requiredProficiency,
              currentLevel: personProficiency
            });
          }
        } else {
          // Person doesn't have this skill at all
          missingSkills.push({
            skill: requiredSkill.name,
            requiredLevel: requiredSkill.ProjectRequiredSkill.minProficiencyLevel,
            currentLevel: null
          });
        }
      }

      const totalRequiredSkills = project.requiredSkills.length;
      const matchPercentage = totalRequiredSkills > 0
        ? Math.round((matchedSkillsCount.length / totalRequiredSkills) * 100)
        : 0;

      // Generate training recommendations
      const trainingRecommendations = [];
      
      // Add recommendations for missing skills
      missingSkills.forEach(missing => {
        trainingRecommendations.push(
          `Acquire ${missing.skill} skill at ${missing.requiredLevel} level`
        );
      });

      // Add recommendations for under-qualified skills
      underQualifiedSkills.forEach(underQualified => {
        trainingRecommendations.push(
          `Upgrade ${underQualified.skill} from ${underQualified.currentLevel} to ${underQualified.requiredLevel}`
        );
      });

      const personnelData = {
        personId: person.id,
        name: person.name,
        role: person.role,
        matchPercentage,
        matchedSkillsCount: matchedSkillsCount.length,
        totalRequiredSkills,
        missingSkills,
        underQualifiedSkills,
        trainingRecommendations
      };

      // Classify personnel
      if (matchedSkillsCount.length === totalRequiredSkills) {
        // Fully matched: has all required skills with sufficient proficiency
        fullyMatched.push(personnelData);
      } else if (matchPercentage >= 50) {
        // Near match: has at least 50% of required skills
        nearMatches.push(personnelData);
      }
      // Below 50% threshold - not eligible, not included in response
    }

    // Identify critical skill gaps (skills with 0 available personnel)
    const criticalSkillGaps = [];
    for (const skillId in skillAvailabilityMap) {
      const skillInfo = skillAvailabilityMap[skillId];
      if (skillInfo.count === 0) {
        criticalSkillGaps.push({
          skill: skillInfo.skillName,
          requiredLevel: skillInfo.requiredLevel,
          availablePersonnel: 0
        });
      }
    }

    // Sort near matches by match percentage (descending)
    nearMatches.sort((a, b) => b.matchPercentage - a.matchPercentage);

    res.json({
      project: {
        id: project.id,
        _id: project.id, // For consistency with frontend
        name: project.name
      },
      fullyMatched,
      nearMatches,
      criticalSkillGaps
    });
  } catch (error) {
    console.error('Error in skill gap analysis:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET single project by ID
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id, {
      include: [{
        model: Skill,
        as: 'requiredSkills',
        through: {
          attributes: ['minProficiencyLevel']
        },
        attributes: ['id', 'name', 'category', 'description']
      }]
    });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    const transformed = {
      _id: project.id,
      name: project.name,
      description: project.description,
      startDate: project.startDate,
      endDate: project.endDate,
      status: project.status,
      requiredSkills: project.requiredSkills.map(skill => ({
        skill: {
          _id: skill.id,
          name: skill.name,
          category: skill.category,
          description: skill.description
        },
        minProficiencyLevel: skill.ProjectRequiredSkill.minProficiencyLevel
      })),
      createdAt: project.createdAt,
      updatedAt: project.updatedAt
    };
    
    res.json(transformed);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create new project
router.post('/', [
  body('name').trim().notEmpty().withMessage('Project name is required'),
  body('startDate').isISO8601().withMessage('Valid start date is required'),
  body('endDate').isISO8601().withMessage('Valid end date is required'),
  body('status').optional().isIn(['Planning', 'Active', 'Completed']).withMessage('Invalid status')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, description, startDate, endDate, status } = req.body;
    
    if (new Date(endDate) < new Date(startDate)) {
      return res.status(400).json({ error: 'End date must be after start date' });
    }
    
    const project = await Project.create({
      name,
      description: description || '',
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      status: status || 'Planning'
    });

    const result = await Project.findByPk(project.id, {
      include: [{
        model: Skill,
        as: 'requiredSkills',
        through: {
          attributes: ['minProficiencyLevel']
        },
        attributes: ['id', 'name', 'category']
      }]
    });

    const transformed = {
      _id: result.id,
      name: result.name,
      description: result.description,
      startDate: result.startDate,
      endDate: result.endDate,
      status: result.status,
      requiredSkills: result.requiredSkills.map(skill => ({
        skill: {
          _id: skill.id,
          name: skill.name,
          category: skill.category
        },
        minProficiencyLevel: skill.ProjectRequiredSkill.minProficiencyLevel
      })),
      createdAt: result.createdAt,
      updatedAt: result.updatedAt
    };
    
    res.status(201).json(transformed);
  } catch (error) {
    if (error.message.includes('End date must be after start date')) {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: error.message });
  }
});

// PUT update project
router.put('/:id', [
  body('name').optional().trim().notEmpty().withMessage('Project name cannot be empty'),
  body('startDate').optional().isISO8601().withMessage('Valid start date is required'),
  body('endDate').optional().isISO8601().withMessage('Valid end date is required'),
  body('status').optional().isIn(['Planning', 'Active', 'Completed']).withMessage('Invalid status')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, description, startDate, endDate, status } = req.body;
    
    const project = await Project.findByPk(req.params.id);

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    if (name) project.name = name;
    if (description !== undefined) project.description = description;
    if (startDate) project.startDate = new Date(startDate);
    if (endDate) project.endDate = new Date(endDate);
    if (status) project.status = status;

    if (project.endDate < project.startDate) {
      return res.status(400).json({ error: 'End date must be after start date' });
    }

    await project.save();

    const result = await Project.findByPk(project.id, {
      include: [{
        model: Skill,
        as: 'requiredSkills',
        through: {
          attributes: ['minProficiencyLevel']
        },
        attributes: ['id', 'name', 'category']
      }]
    });

    const transformed = {
      _id: result.id,
      name: result.name,
      description: result.description,
      startDate: result.startDate,
      endDate: result.endDate,
      status: result.status,
      requiredSkills: result.requiredSkills.map(skill => ({
        skill: {
          _id: skill.id,
          name: skill.name,
          category: skill.category
        },
        minProficiencyLevel: skill.ProjectRequiredSkill.minProficiencyLevel
      })),
      createdAt: result.createdAt,
      updatedAt: result.updatedAt
    };

    res.json(transformed);
  } catch (error) {
    if (error.message.includes('End date must be after start date')) {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: error.message });
  }
});

// DELETE project
router.delete('/:id', async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    await project.destroy();

    res.json({ message: 'Project deleted successfully', id: project.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST add required skill to project
router.post('/:id/required-skills', [
  body('skillId').notEmpty().withMessage('Skill ID is required'),
  body('minProficiencyLevel').isIn(['Beginner', 'Intermediate', 'Advanced', 'Expert']).withMessage('Invalid proficiency level')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { skillId, minProficiencyLevel } = req.body;
    const project = await Project.findByPk(req.params.id);

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Check if skill already required, update or create
    const [projectSkill, created] = await ProjectRequiredSkill.findOrCreate({
      where: {
        projectId: req.params.id,
        skillId: skillId
      },
      defaults: {
        projectId: req.params.id,
        skillId: skillId,
        minProficiencyLevel: minProficiencyLevel
      }
    });

    if (!created) {
      projectSkill.minProficiencyLevel = minProficiencyLevel;
      await projectSkill.save();
    }

    const result = await Project.findByPk(req.params.id, {
      include: [{
        model: Skill,
        as: 'requiredSkills',
        through: {
          attributes: ['minProficiencyLevel']
        },
        attributes: ['id', 'name', 'category', 'description']
      }]
    });

    const transformed = {
      _id: result.id,
      name: result.name,
      description: result.description,
      startDate: result.startDate,
      endDate: result.endDate,
      status: result.status,
      requiredSkills: result.requiredSkills.map(skill => ({
        skill: {
          _id: skill.id,
          name: skill.name,
          category: skill.category,
          description: skill.description
        },
        minProficiencyLevel: skill.ProjectRequiredSkill.minProficiencyLevel
      })),
      createdAt: result.createdAt,
      updatedAt: result.updatedAt
    };

    res.json(transformed);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE required skill from project
router.delete('/:id/required-skills/:skillId', async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    await ProjectRequiredSkill.destroy({
      where: {
        projectId: req.params.id,
        skillId: req.params.skillId
      }
    });

    const result = await Project.findByPk(req.params.id, {
      include: [{
        model: Skill,
        as: 'requiredSkills',
        through: {
          attributes: ['minProficiencyLevel']
        },
        attributes: ['id', 'name', 'category']
      }]
    });

    const transformed = {
      _id: result.id,
      name: result.name,
      description: result.description,
      startDate: result.startDate,
      endDate: result.endDate,
      status: result.status,
      requiredSkills: result.requiredSkills.map(skill => ({
        skill: {
          _id: skill.id,
          name: skill.name,
          category: skill.category
        },
        minProficiencyLevel: skill.ProjectRequiredSkill.minProficiencyLevel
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
