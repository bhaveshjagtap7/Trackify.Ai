const mongoose = require('mongoose');
const Project = require('./models/Project');
const Task = require('./models/Task');
require('dotenv').config();

// Sample data
const sampleProjects = [
  {
    name: 'E-commerce Platform Redesign',
    description: 'Complete redesign of the e-commerce platform with modern UI/UX',
    status: 'in_progress',
    priority: 'high',
    startDate: new Date('2024-01-15'),
    endDate: new Date('2024-06-30'),
    plannedBudget: 150000,
    actualBudget: 125000,
    progress: 65,
    team: [
      { name: 'John Smith', email: 'john@example.com', role: 'Project Manager' },
      { name: 'Sarah Johnson', email: 'sarah@example.com', role: 'Lead Developer' },
      { name: 'Mike Chen', email: 'mike@example.com', role: 'UI/UX Designer' }
    ],
    tags: ['web', 'ecommerce', 'redesign']
  },
  {
    name: 'Mobile App Development',
    description: 'Native mobile app for iOS and Android platforms',
    status: 'in_progress',
    priority: 'high',
    startDate: new Date('2024-02-01'),
    endDate: new Date('2024-08-15'),
    plannedBudget: 200000,
    actualBudget: 180000,
    progress: 45,
    team: [
      { name: 'Emily Davis', email: 'emily@example.com', role: 'Mobile Developer' },
      { name: 'Alex Wilson', email: 'alex@example.com', role: 'Backend Developer' }
    ],
    tags: ['mobile', 'ios', 'android']
  },
  {
    name: 'Data Analytics Dashboard',
    description: 'Real-time analytics dashboard for business intelligence',
    status: 'completed',
    priority: 'medium',
    startDate: new Date('2023-10-01'),
    endDate: new Date('2024-01-31'),
    plannedBudget: 80000,
    actualBudget: 85000,
    progress: 100,
    team: [
      { name: 'David Brown', email: 'david@example.com', role: 'Data Scientist' },
      { name: 'Lisa Anderson', email: 'lisa@example.com', role: 'Frontend Developer' }
    ],
    tags: ['analytics', 'dashboard', 'bi']
  },
  {
    name: 'API Integration Project',
    description: 'Integration with third-party payment and shipping APIs',
    status: 'planning',
    priority: 'medium',
    startDate: new Date('2024-04-01'),
    endDate: new Date('2024-07-15'),
    plannedBudget: 60000,
    actualBudget: 0,
    progress: 10,
    team: [
      { name: 'Tom Martinez', email: 'tom@example.com', role: 'Backend Developer' }
    ],
    tags: ['api', 'integration', 'backend']
  }
];

const sampleTasks = [
  // Tasks for E-commerce Platform Redesign
  {
    name: 'User Research & Analysis',
    project: null, // Will be set after project creation
    assignedTo: { name: 'Mike Chen', email: 'mike@example.com' },
    status: 'completed',
    priority: 'high',
    startDate: new Date('2024-01-15'),
    endDate: new Date('2024-02-15'),
    actualStartDate: new Date('2024-01-15'),
    actualEndDate: new Date('2024-02-10'),
    progress: 100,
    estimatedHours: 80,
    actualHours: 75,
    tags: ['research', 'ux']
  },
  {
    name: 'Wireframe Design',
    project: null,
    assignedTo: { name: 'Mike Chen', email: 'mike@example.com' },
    status: 'completed',
    priority: 'high',
    startDate: new Date('2024-02-16'),
    endDate: new Date('2024-03-15'),
    actualStartDate: new Date('2024-02-16'),
    actualEndDate: new Date('2024-03-12'),
    progress: 100,
    estimatedHours: 120,
    actualHours: 110,
    tags: ['design', 'wireframes']
  },
  {
    name: 'Frontend Development',
    project: null,
    assignedTo: { name: 'Sarah Johnson', email: 'sarah@example.com' },
    status: 'in_progress',
    priority: 'high',
    startDate: new Date('2024-03-16'),
    endDate: new Date('2024-05-30'),
    actualStartDate: new Date('2024-03-16'),
    progress: 70,
    estimatedHours: 200,
    actualHours: 140,
    tags: ['frontend', 'development']
  },
  {
    name: 'Backend API Development',
    project: null,
    assignedTo: { name: 'Sarah Johnson', email: 'sarah@example.com' },
    status: 'in_progress',
    priority: 'high',
    startDate: new Date('2024-03-20'),
    endDate: new Date('2024-06-15'),
    actualStartDate: new Date('2024-03-20'),
    progress: 60,
    estimatedHours: 180,
    actualHours: 108,
    tags: ['backend', 'api']
  },
  // Tasks for Mobile App Development
  {
    name: 'UI Design for Mobile',
    project: null,
    assignedTo: { name: 'Emily Davis', email: 'emily@example.com' },
    status: 'completed',
    priority: 'high',
    startDate: new Date('2024-02-01'),
    endDate: new Date('2024-03-15'),
    actualStartDate: new Date('2024-02-01'),
    actualEndDate: new Date('2024-03-10'),
    progress: 100,
    estimatedHours: 100,
    actualHours: 95,
    tags: ['design', 'mobile']
  },
  {
    name: 'iOS Development',
    project: null,
    assignedTo: { name: 'Emily Davis', email: 'emily@example.com' },
    status: 'in_progress',
    priority: 'high',
    startDate: new Date('2024-03-16'),
    endDate: new Date('2024-06-30'),
    actualStartDate: new Date('2024-03-16'),
    progress: 50,
    estimatedHours: 250,
    actualHours: 125,
    tags: ['ios', 'development']
  },
  {
    name: 'Android Development',
    project: null,
    assignedTo: { name: 'Emily Davis', email: 'emily@example.com' },
    status: 'in_progress',
    priority: 'high',
    startDate: new Date('2024-03-20'),
    endDate: new Date('2024-07-15'),
    actualStartDate: new Date('2024-03-20'),
    progress: 40,
    estimatedHours: 250,
    actualHours: 100,
    tags: ['android', 'development']
  },
  {
    name: 'Backend API Integration',
    project: null,
    assignedTo: { name: 'Alex Wilson', email: 'alex@example.com' },
    status: 'in_progress',
    priority: 'medium',
    startDate: new Date('2024-04-01'),
    endDate: new Date('2024-07-01'),
    actualStartDate: new Date('2024-04-01'),
    progress: 30,
    estimatedHours: 150,
    actualHours: 45,
    tags: ['backend', 'api']
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Project.deleteMany({});
    await Task.deleteMany({});
    console.log('Cleared existing data');

    // Create projects
    const createdProjects = await Project.insertMany(sampleProjects);
    console.log(`Created ${createdProjects.length} projects`);

    // Assign project IDs to tasks
    const ecommerceProject = createdProjects.find(p => p.name === 'E-commerce Platform Redesign');
    const mobileProject = createdProjects.find(p => p.name === 'Mobile App Development');

    // Update tasks with project IDs
    sampleTasks[0].project = ecommerceProject._id;
    sampleTasks[1].project = ecommerceProject._id;
    sampleTasks[2].project = ecommerceProject._id;
    sampleTasks[3].project = ecommerceProject._id;
    sampleTasks[4].project = mobileProject._id;
    sampleTasks[5].project = mobileProject._id;
    sampleTasks[6].project = mobileProject._id;
    sampleTasks[7].project = mobileProject._id;

    // Create tasks
    const createdTasks = await Task.insertMany(sampleTasks);
    console.log(`Created ${createdTasks.length} tasks`);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
