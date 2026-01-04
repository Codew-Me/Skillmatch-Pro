const express = require('express');
const router = express.Router();
const { Personnel, Project, Skill, PersonnelSkill, ProjectRequiredSkill } = require('../models');
const { Op } = require('sequelize');

// Helper functions
function proficiencyToNumber(level) {
  const levels = { 'Beginner': 1, 'Intermediate': 2, 'Advanced': 3, 'Expert': 4 };
  return levels[level] || 0;
}

// GET resource planning dashboard data
router.get('/dashboard', async (req, res) => {
  try {
    console.log('Fetching resource planning dashboard data...');
    // Get all active and planning projects
    const projects = await Project.findAll({
      where: {
        status: {
          [Op.in]: ['Active', 'Planning']
        }
      },
      include: [{
        model: Skill,
        as: 'requiredSkills',
        through: {
          attributes: ['minProficiencyLevel']
        },
        attributes: ['id', 'name', 'category']
      }],
      order: [['startDate', 'ASC']]
    });

    // Get all personnel with their skills and assigned projects
    const allPersonnel = await Personnel.findAll({
      include: [
        {
          model: Skill,
          as: 'skills',
          through: {
            attributes: ['proficiencyLevel']
          },
          attributes: ['id', 'name', 'category']
        }
      ]
    });

    // Calculate matching projects for each personnel
    const personnelWorkload = [];
    
    for (const person of allPersonnel) {
      // Find projects where this person is a good match
      const matchingProjects = [];

      for (const project of projects) {
        let matchCount = 0;
        let totalRequired = project.requiredSkills.length;
        let hasAllSkills = true;

        for (const requiredSkill of project.requiredSkills) {
          const personSkill = person.skills.find(s => s.id === requiredSkill.id);
          if (personSkill) {
            const personLevel = proficiencyToNumber(personSkill.PersonnelSkill.proficiencyLevel);
            const requiredLevel = proficiencyToNumber(requiredSkill.ProjectRequiredSkill.minProficiencyLevel);
            if (personLevel >= requiredLevel) {
              matchCount++;
            } else {
              hasAllSkills = false;
            }
          } else {
            hasAllSkills = false;
          }
        }

        if (matchCount > 0) {
          const matchPercentage = (matchCount / totalRequired) * 100;
          const isPerfectMatch = hasAllSkills && matchCount === totalRequired;
          
          matchingProjects.push({
            projectId: project.id,
            projectName: project.name,
            status: project.status,
            startDate: project.startDate,
            endDate: project.endDate,
            matchPercentage: Math.round(matchPercentage),
            isPerfectMatch,
            requiredSkillsCount: totalRequired,
            matchedSkillsCount: matchCount
          });
        }
      }

      personnelWorkload.push({
        personnel: {
          id: person.id,
          name: person.name,
          email: person.email,
          role: person.role,
          experienceLevel: person.experienceLevel
        },
        matchingProjects,
        projectCount: matchingProjects.length
      });
    }

    // Calculate overall statistics
    const stats = {
      totalActiveProjects: projects.filter(p => p.status === 'Active').length,
      totalPlanningProjects: projects.filter(p => p.status === 'Planning').length,
      totalPersonnel: allPersonnel.length
    };

    console.log('Dashboard data prepared successfully');
    res.json({
      stats,
      personnelWorkload: personnelWorkload.sort((a, b) => b.projectCount - a.projectCount)
    });
  } catch (error) {
    console.error('Error in resource planning dashboard:', error);
    res.status(500).json({ 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// GET utilization data for next 3 months
router.get('/utilization', async (req, res) => {
  try {
    const projects = await Project.findAll({
      where: {
        status: {
          [Op.in]: ['Active', 'Planning']
        }
      },
      include: [{
        model: Skill,
        as: 'requiredSkills',
        through: {
          attributes: ['minProficiencyLevel']
        },
        attributes: ['id', 'name']
      }]
    });

    const allPersonnel = await Personnel.findAll({
      include: [{
        model: Skill,
        as: 'skills',
        through: {
          attributes: ['proficiencyLevel']
        },
        attributes: ['id', 'name']
      }]
    });

    // Calculate 3 months from now
    const today = new Date();
    const threeMonthsLater = new Date();
    threeMonthsLater.setMonth(threeMonthsLater.getMonth() + 3);
    const totalDays = Math.ceil((threeMonthsLater - today) / (1000 * 60 * 60 * 24));

    const personnelUtilization = [];

    for (const person of allPersonnel) {
      let allocatedDays = 0;
      const projectAllocations = [];

      for (const project of projects) {
        // Check if person matches project requirements
        let matchCount = 0;
        let totalRequired = project.requiredSkills.length;

        for (const requiredSkill of project.requiredSkills) {
          const personSkill = person.skills.find(s => s.id === requiredSkill.id);
          if (personSkill) {
            const personLevel = proficiencyToNumber(personSkill.PersonnelSkill.proficiencyLevel);
            const requiredLevel = proficiencyToNumber(requiredSkill.ProjectRequiredSkill.minProficiencyLevel);
            if (personLevel >= requiredLevel) {
              matchCount++;
            }
          }
        }

        // If person matches at least 50% of requirements, consider them allocated
        if (matchCount > 0 && (matchCount / totalRequired) >= 0.5) {
          const projectStart = new Date(project.startDate);
          const projectEnd = new Date(project.endDate);
          
          // Calculate overlap with next 3 months
          const overlapStart = new Date(Math.max(today, projectStart));
          const overlapEnd = new Date(Math.min(threeMonthsLater, projectEnd));
          
          if (overlapStart <= overlapEnd) {
            const projectDays = Math.ceil((overlapEnd - overlapStart) / (1000 * 60 * 60 * 24));
            allocatedDays += projectDays;
            projectAllocations.push({
              projectName: project.name,
              days: projectDays,
              matchPercentage: Math.round((matchCount / totalRequired) * 100)
            });
          }
        }
      }

      const utilizationPercentage = totalDays > 0 ? (allocatedDays / totalDays) * 100 : 0;

      personnelUtilization.push({
        personnel: {
          id: person.id,
          name: person.name,
          email: person.email,
          role: person.role,
          experienceLevel: person.experienceLevel
        },
        allocatedDays,
        totalDays,
        utilizationPercentage,
        projectAllocations
      });
    }

    // Calculate summary statistics
    const totalCapacityDays = allPersonnel.length * totalDays;
    const totalAllocatedDays = personnelUtilization.reduce((sum, p) => sum + p.allocatedDays, 0);
    const averageUtilization = personnelUtilization.length > 0
      ? personnelUtilization.reduce((sum, p) => sum + p.utilizationPercentage, 0) / personnelUtilization.length
      : 0;
    const overAllocated = personnelUtilization.filter(p => p.utilizationPercentage >= 100).length;
    const available = personnelUtilization.filter(p => p.utilizationPercentage < 50).length;

    res.json({
      period: {
        startDate: today.toISOString().split('T')[0],
        endDate: threeMonthsLater.toISOString().split('T')[0],
        totalDays
      },
      personnelUtilization: personnelUtilization.sort((a, b) => b.utilizationPercentage - a.utilizationPercentage),
      summary: {
        totalCapacityDays,
        totalAllocatedDays,
        averageUtilization,
        overAllocated,
        available,
        totalPersonnel: allPersonnel.length
      }
    });
  } catch (error) {
    console.error('Error in utilization endpoint:', error);
    res.status(500).json({ 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

module.exports = router;

