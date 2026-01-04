const express = require('express');
const router = express.Router();
const { Personnel, Project, Skill } = require('../models');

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

// GET match personnel for a project
router.get('/project/:projectId', async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.projectId, {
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

    if (!project.requiredSkills || project.requiredSkills.length === 0) {
      return res.json({
        project: {
          id: project.id,
          name: project.name,
          requiredSkills: []
        },
        matches: [],
        message: 'No required skills defined for this project'
      });
    }

    // Get all personnel with their skills populated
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

    const matches = [];

    // Check each personnel
    for (const person of allPersonnel) {
      const matchedSkills = [];
      let allSkillsMatched = true;
      let totalMatchScore = 0;
      let maxPossibleScore = 0;

      // Check each required skill
      for (const requiredSkill of project.requiredSkills) {
        maxPossibleScore += proficiencyLevels[requiredSkill.ProjectRequiredSkill.minProficiencyLevel];
        
        // Find if person has this skill
        const personSkill = person.skills.find(
          s => s.id === requiredSkill.id
        );

        if (personSkill) {
          const personProficiency = personSkill.PersonnelSkill.proficiencyLevel;
          const requiredProficiency = requiredSkill.ProjectRequiredSkill.minProficiencyLevel;
          
          // Check if proficiency level meets requirement
          if (meetsProficiencyLevel(personProficiency, requiredProficiency)) {
            matchedSkills.push({
              skillId: requiredSkill.id,
              skillName: requiredSkill.name,
              requiredLevel: requiredProficiency,
              personLevel: personProficiency,
              matched: true
            });
            totalMatchScore += proficiencyLevels[personProficiency];
          } else {
            matchedSkills.push({
              skillId: requiredSkill.id,
              skillName: requiredSkill.name,
              requiredLevel: requiredProficiency,
              personLevel: personProficiency,
              matched: false
            });
            allSkillsMatched = false;
            totalMatchScore += proficiencyLevels[personProficiency];
          }
        } else {
          matchedSkills.push({
            skillId: requiredSkill.id,
            skillName: requiredSkill.name,
            requiredLevel: requiredSkill.ProjectRequiredSkill.minProficiencyLevel,
            personLevel: null,
            matched: false
          });
          allSkillsMatched = false;
        }
      }

      // Calculate match percentage
      const matchPercentage = maxPossibleScore > 0 
        ? Math.round((totalMatchScore / maxPossibleScore) * 100)
        : 0;

      matches.push({
        personnel: {
          id: person.id,
          name: person.name,
          email: person.email,
          role: person.role,
          experienceLevel: person.experienceLevel
        },
        matchedSkills,
        allSkillsMatched,
        matchPercentage,
        matchScore: totalMatchScore,
        maxPossibleScore
      });
    }

    // Sort by: allSkillsMatched first, then by matchPercentage descending
    matches.sort((a, b) => {
      if (a.allSkillsMatched !== b.allSkillsMatched) {
        return b.allSkillsMatched - a.allSkillsMatched;
      }
      return b.matchPercentage - a.matchPercentage;
    });

    res.json({
      project: {
        id: project.id,
        name: project.name,
        description: project.description,
        status: project.status,
        requiredSkills: project.requiredSkills.map(rs => ({
          skillId: rs.id,
          skillName: rs.name,
          minProficiencyLevel: rs.ProjectRequiredSkill.minProficiencyLevel
        }))
      },
      matches,
      totalMatches: matches.length,
      perfectMatches: matches.filter(m => m.allSkillsMatched).length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST custom matching with specific requirements
router.post('/custom', async (req, res) => {
  try {
    const { requiredSkills } = req.body;

    if (!requiredSkills || !Array.isArray(requiredSkills) || requiredSkills.length === 0) {
      return res.status(400).json({ error: 'Required skills array is required' });
    }

    // Get all personnel with their skills populated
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

    const matches = [];

    for (const person of allPersonnel) {
      const matchedSkills = [];
      let allSkillsMatched = true;
      let totalMatchScore = 0;
      let maxPossibleScore = 0;

      for (const requiredSkill of requiredSkills) {
        const skillId = requiredSkill.skillId || requiredSkill.skill;
        const minLevel = requiredSkill.minProficiencyLevel || requiredSkill.minLevel;

        if (!skillId || !minLevel) {
          continue;
        }

        maxPossibleScore += proficiencyLevels[minLevel];

        const personSkill = person.skills.find(
          s => s.id === parseInt(skillId)
        );

        if (personSkill) {
          const personProficiency = personSkill.PersonnelSkill.proficiencyLevel;
          if (meetsProficiencyLevel(personProficiency, minLevel)) {
            matchedSkills.push({
              skillId: personSkill.id,
              skillName: personSkill.name,
              requiredLevel: minLevel,
              personLevel: personProficiency,
              matched: true
            });
            totalMatchScore += proficiencyLevels[personProficiency];
          } else {
            matchedSkills.push({
              skillId: personSkill.id,
              skillName: personSkill.name,
              requiredLevel: minLevel,
              personLevel: personProficiency,
              matched: false
            });
            allSkillsMatched = false;
            totalMatchScore += proficiencyLevels[personProficiency];
          }
        } else {
          matchedSkills.push({
            skillId: parseInt(skillId),
            skillName: 'Unknown',
            requiredLevel: minLevel,
            personLevel: null,
            matched: false
          });
          allSkillsMatched = false;
        }
      }

      const matchPercentage = maxPossibleScore > 0 
        ? Math.round((totalMatchScore / maxPossibleScore) * 100)
        : 0;

      matches.push({
        personnel: {
          id: person.id,
          name: person.name,
          email: person.email,
          role: person.role,
          experienceLevel: person.experienceLevel
        },
        matchedSkills,
        allSkillsMatched,
        matchPercentage,
        matchScore: totalMatchScore,
        maxPossibleScore
      });
    }

    matches.sort((a, b) => {
      if (a.allSkillsMatched !== b.allSkillsMatched) {
        return b.allSkillsMatched - a.allSkillsMatched;
      }
      return b.matchPercentage - a.matchPercentage;
    });

    res.json({
      requiredSkills,
      matches,
      totalMatches: matches.length,
      perfectMatches: matches.filter(m => m.allSkillsMatched).length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
