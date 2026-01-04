const fs = require('fs');
const path = require('path');

const envContent = `PORT=5000
MONGODB_URI=mongodb+srv://roshell612pradeepa:Abcdefg@cluster0.3hdaa.mongodb.net/personnel_skills_db?retryWrites=true&w=majority
NODE_ENV=development
`;

const envPath = path.join(__dirname, '.env');

fs.writeFileSync(envPath, envContent, 'utf8');
console.log('✅ .env file created successfully!');
console.log('Location:', envPath);

