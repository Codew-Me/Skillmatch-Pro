# SkillMatch Pro

A full-stack web application for managing personnel skills and matching them to project requirements. This system helps consultancies track team capabilities, identify skill gaps, and optimize resource allocation.

##  Core Features

### 1. Personnel Management
- Create, Read, Update, and Delete personnel records
- Track name, email, role/title, and experience level (Junior, Mid-Level, Senior)
- Assign multiple skills to each personnel with proficiency levels (Beginner, Intermediate, Advanced, Expert)
- Search and filter personnel by name, email, role, experience level, and skills

### 2. Skill Management
- Create, Read, Update, and Delete skills
- Organize skills by categories:
  - Programming Language
  - Framework
  - Tool
  - Soft Skill
  - Database
  - Cloud Platform
- Optional descriptions for each skill

### 3. Project Management
- Create projects with name, description, start/end dates, and status
- Define required skills for each project with minimum proficiency levels
- Track project status (Planning, Active, Completed)
- Manage project required skills dynamically

### 4. Intelligent Matching Algorithm
- Match personnel to projects based on required skills
- Filter by minimum proficiency levels
- Display match percentage and scores
- Highlight perfect matches (100% skill match)
- Sort results by match quality


### 5. Personnel Utilization Visualization

**Problem Solved:** Tracks how personnel are allocated across projects over time, helping managers optimize resource allocation and prevent overutilization or underutilization.

**Key Capabilities:**
- **Real-time Utilization Calculation**: Calculates utilization percentage for each personnel over configurable time periods (1, 3, 6, 12 months)
- **Visual Bar Chart**: Interactive Chart.js visualization with color-coded utilization levels
- **Detailed Statistics**: Summary cards showing:
  - Total personnel count
  - Underutilized personnel count (<50%)
  - Optimal utilization count (50-80%)
  - Overutilized personnel count (>80%)
  - Average utilization percentage
- **Allocation Tracking**: Handles overlapping project allocations correctly
- **Percentage-based Allocations**: Supports partial allocations (e.g., 50% allocation to a project)

**Utilization Categories:**
- **Underutilized (<50%)**: Personnel with low allocation, may need more work
- **Optimal (50-80%)**: Personnel with balanced workload
- **Overutilized (>80%)**: Personnel at risk of burnout, may need workload reduction

**How Utilization is Calculated:**
1. **Time Period**: Select a period (1, 3, 6, or 12 months) from today forward
2. **Allocation Days**: Sum all allocated days for each personnel within the selected period
   - Accounts for allocation percentage (e.g., 50% allocation = 0.5 days per calendar day)
   - Handles overlapping allocations correctly by merging date ranges
   - Daily allocation percentages are summed (capped at 100% per day)
3. **Total Available Days**: Total calendar days in the selected period
4. **Utilization Percentage**: `(Allocated Days / Total Available Days) × 100`

##  Additional Feature

### Skill Gap Analysis

**Problem Solved:** Identifies missing or under-qualified skills for projects and provides actionable training recommendations.

**Key Capabilities:**
- **Fully Matched Personnel**: Lists personnel who meet all project requirements with sufficient proficiency levels
- **Near Matches**: Shows personnel who match at least 50% of required skills, with detailed breakdown:
  - Missing skills (skills they don't have)
  - Under-qualified skills (skills below required proficiency)
  - Training recommendations for each personnel
- **Critical Skill Gaps**: Identifies skills with no qualified personnel available (0 personnel match the requirement)

##  API Endpoints

### Personnel
- `GET /api/personnel` - Get all personnel
- `GET /api/personnel/:id` - Get single personnel
- `POST /api/personnel` - Create new personnel
- `PUT /api/personnel/:id` - Update personnel
- `DELETE /api/personnel/:id` - Delete personnel
- `POST /api/personnel/:id/skills` - Assign skill to personnel
- `DELETE /api/personnel/:id/skills/:skillId` - Remove skill from personnel

### Skills
- `GET /api/skills` - Get all skills
- `GET /api/skills/:id` - Get single skill
- `POST /api/skills` - Create new skill
- `PUT /api/skills/:id` - Update skill
- `DELETE /api/skills/:id` - Delete skill

### Projects
- `GET /api/projects` - Get all projects
- `GET /api/projects/:id` - Get single project
- `POST /api/projects` - Create new project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project
- `POST /api/projects/:id/required-skills` - Add required skill to project
- `DELETE /api/projects/:id/required-skills/:skillId` - Remove required skill from project
- `GET /api/projects/:projectId/skill-gap-analysis` - Skill gap analysis

### Matching
- `GET /api/matching/project/:projectId` - Get matched personnel for a project
- `POST /api/matching/custom` - Custom matching with specific requirements

### Utilization
- `GET /api/utilization?months=3` - Get personnel utilization data for the next N months (default: 3)

### Allocations
- `GET /api/allocations` - Get all project allocations
- `POST /api/allocations` - Create new allocation
- `PUT /api/allocations/:id` - Update allocation
- `DELETE /api/allocations/:id` - Delete allocation

##  Project Structure

```
Assignment/
├── backend/
│   ├── models/                    # Sequelize models
│   │   ├── Personnel.js
│   │   ├── Skill.js
│   │   ├── Project.js
│   │   ├── PersonnelSkill.js
│   │   ├── ProjectRequiredSkill.js
│   │   ├── PersonnelProjectAllocation.js
│   │   └── index.js
│   ├── routes/                    # API routes
│   │   ├── personnel.js
│   │   ├── skills.js
│   │   ├── projects.js
│   │   ├── matching.js
│   │   ├── utilization.js
│   │   └── allocations.js
│   ├── scripts/                   # Seed scripts
│   │   ├── seedData.js
│   │   └── createTestAllocations.js
│   ├── database/                  # Schema files
│   │   └── schema.sql
│   ├── config/                    # Configuration
│   │   └── database.js
│   ├── .env                       # Environment variables
│   ├── ENV_TEMPLATE.txt          # Environment template
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── package.json
│   └── server.js                  # Main server file
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/            # React components
│   │   │   ├── Home.jsx
│   │   │   ├── PersonnelList.js
│   │   │   ├── PersonnelForm.js
│   │   │   ├── SkillList.js
│   │   │   ├── SkillForm.js
│   │   │   ├── ProjectList.js
│   │   │   ├── ProjectForm.js
│   │   │   ├── Matching.js
│   │   │   ├── UtilizationDashboard.jsx
│   │   │   ├── SkillGapAnalysisModal.jsx
│   │   │   ├── SkillGapSummary.jsx
│   │   │   ├── FullyMatchedList.jsx
│   │   │   ├── NearMatchTable.jsx
│   │   │   └── ...
│   │   ├── services/              # API services
│   │   │   └── api.js
│   │   ├── App.js                 # Main app component
│   │   ├── App.css                # Main styles
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   └── .gitignore
└── README.md
```

##  Application Pages

1. **Home** (`/`) - Professional landing page with:
   - Hero section with call-to-action buttons
   - "What we do" section
   - System overview statistics (Total Personnel, Total Skills, Active Projects)
   - Recent activity (recently added personnel and projects)
   - Quick navigation cards

2. **Personnel** (`/personnel`) - Manage team members:
   - View all personnel with search and filters
   - Add, edit, delete personnel
   - Assign skills to personnel with proficiency levels

3. **Skills** (`/skills`) - Manage skill catalog:
   - View all skills organized by category
   - Add, edit, delete skills
   - Category-based organization

4. **Projects** (`/projects`) - Manage projects:
   - View all projects with status tracking
   - Add, edit, delete projects
   - Manage required skills for each project
   - Skill Gap Analysis button for each project

5. **Matching** (`/matching`) - Find best-fit personnel:
   - Select a project
   - View matched personnel with match percentages
   - See detailed skill-by-skill matching

6. **Utilization** (`/utilization`) - Resource allocation dashboard:
   - Interactive bar chart visualization
   - Summary statistics
   - Detailed utilization table
   - Configurable time period selector

## Author

**Codew-Me**
- GitHub: [@Codew-Me](https://github.com/Codew-Me)


