const express = require('express');
const router = express.Router();
const { Personnel, PersonnelProjectAllocation, Project } = require('../models');
const { Op } = require('sequelize');

// Helper function to calculate days between two dates
function daysBetween(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

// Helper function to calculate day index (0 = startDate, 1 = startDate + 1 day, etc.)
function getDayIndex(startDate, targetDate) {
  const start = new Date(startDate);
  const target = new Date(targetDate);
  start.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  const diffTime = target - start;
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
}

// Helper function to calculate overlap between two date ranges
function calculateOverlap(start1, end1, start2, end2) {
  const overlapStart = new Date(Math.max(new Date(start1).getTime(), new Date(start2).getTime()));
  const overlapEnd = new Date(Math.min(new Date(end1).getTime(), new Date(end2).getTime()));
  
  if (overlapStart > overlapEnd) {
    return 0; // No overlap
  }
  
  return daysBetween(overlapStart, overlapEnd);
}

// Helper function to merge overlapping allocations
function mergeAllocations(allocations) {
  if (allocations.length === 0) return [];
  
  // Sort by start date
  const sorted = [...allocations].sort((a, b) => 
    new Date(a.allocationStartDate) - new Date(b.allocationStartDate)
  );
  
  const merged = [];
  let current = { ...sorted[0] };
  
  for (let i = 1; i < sorted.length; i++) {
    const next = sorted[i];
    const currentEnd = new Date(current.allocationEndDate);
    const nextStart = new Date(next.allocationStartDate);
    
    // Check if allocations overlap
    if (nextStart <= currentEnd) {
      // Merge: extend end date and sum percentages (capped at 100)
      current.allocationEndDate = new Date(Math.max(currentEnd, new Date(next.allocationEndDate)));
      current.allocationPercentage = Math.min(100, current.allocationPercentage + next.allocationPercentage);
    } else {
      // No overlap, save current and start new
      merged.push(current);
      current = { ...next };
    }
  }
  
  merged.push(current);
  return merged;
}

// GET utilization data
router.get('/', async (req, res) => {
  try {
    // Get months parameter (default to 3)
    const months = parseInt(req.query.months) || 3;
    
    if (months < 1 || months > 12) {
      return res.status(400).json({ 
        error: 'Months parameter must be between 1 and 12' 
      });
    }

    // Calculate date range
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endDate = new Date(today);
    endDate.setMonth(endDate.getMonth() + months);
    
    // Get all personnel
    const allPersonnel = await Personnel.findAll({
      order: [['name', 'ASC']]
    });

    if (!allPersonnel || allPersonnel.length === 0) {
      return res.json([]);
    }

    // Get all allocations within the date range
    const allocations = await PersonnelProjectAllocation.findAll({
      where: {
        allocationStartDate: {
          [Op.lte]: endDate
        },
        allocationEndDate: {
          [Op.gte]: today
        }
      },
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

    // Calculate total available days in the period
    const totalAvailableDays = daysBetween(today, endDate);

    // Group allocations by personnel and calculate utilization
    const utilizationData = [];

    for (const person of allPersonnel) {
      // Get all allocations for this person
      const personAllocations = allocations.filter(
        alloc => alloc.personnelId === person.id
      );

      if (personAllocations.length === 0) {
        // No allocations - 0% utilization
        utilizationData.push({
          personnelId: person.id,
          name: person.name,
          role: person.role,
          allocatedDays: 0,
          utilizationPercentage: 0
        });
        continue;
      }

      // Process allocations: calculate effective allocated days
      // We need to handle overlapping allocations correctly
      // Strategy: Calculate day-by-day allocation percentage, then sum
      
      // Create an array to track allocation percentage for each day in the period
      const dailyAllocation = new Array(totalAvailableDays).fill(0);
      
      for (const alloc of personAllocations) {
        // Get the actual date range for this allocation within our period
        const allocStart = new Date(Math.max(new Date(alloc.allocationStartDate), today));
        const allocEnd = new Date(Math.min(new Date(alloc.allocationEndDate), endDate));
        
        // Skip if no overlap
        if (allocStart > allocEnd) continue;
        
        // Calculate which days in our period this allocation covers
        // Day 0 = today, Day 1 = tomorrow, etc.
        const startDayIndex = getDayIndex(today, allocStart);
        const endDayIndex = Math.min(totalAvailableDays - 1, getDayIndex(today, allocEnd));
        
        // Add this allocation's percentage to each day it covers
        // If multiple allocations overlap on the same day, sum them (capped at 100%)
        for (let dayIndex = startDayIndex; dayIndex <= endDayIndex; dayIndex++) {
          if (dayIndex >= 0 && dayIndex < totalAvailableDays) {
            dailyAllocation[dayIndex] = Math.min(100, dailyAllocation[dayIndex] + alloc.allocationPercentage);
          }
        }
      }
      
      // Calculate total allocated days: sum of (daily percentage / 100) for all days
      // Example: If a day has 80% allocation, that's 0.8 allocated days
      let totalAllocatedDays = 0;
      for (let i = 0; i < dailyAllocation.length; i++) {
        totalAllocatedDays += dailyAllocation[i] / 100;
      }

      // Calculate utilization percentage
      const utilizationPercentage = totalAvailableDays > 0
        ? Math.round((totalAllocatedDays / totalAvailableDays) * 100)
        : 0;

      utilizationData.push({
        personnelId: person.id,
        name: person.name,
        role: person.role,
        allocatedDays: Math.round(totalAllocatedDays * 10) / 10, // Round to 1 decimal
        utilizationPercentage: Math.min(100, utilizationPercentage) // Cap at 100%
      });
    }

    // Sort by utilization percentage (descending)
    utilizationData.sort((a, b) => b.utilizationPercentage - a.utilizationPercentage);

    res.json(utilizationData);
  } catch (error) {
    console.error('Error in utilization endpoint:', error);
    res.status(500).json({ 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

module.exports = router;

