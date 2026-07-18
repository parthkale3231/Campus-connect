const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

// Load env vars
dotenv.config();

const seedStudents = async () => {
    try {
        console.log('Connecting to MongoDB...');
        const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tpo_portal';
        await mongoose.connect(mongoURI);
        console.log('Connected to MongoDB');

        const students = [
            {
                fullName: 'Rahul Sharma',
                email: 'rahul.s@pict.edu',
                password: 'password123',
                rollNumber: 'CS2023001',
                department: 'Computer Science',
                year: 'BE',
                academicDetails: {
                    currentDegree: { currentCGPA: 8.8 }
                },
                skillsAndInterests: {
                    technicalSkills: {
                        programmingLanguages: ['Java', 'Python', 'JavaScript'],
                        technologies: ['React', 'Node.js', 'MongoDB']
                    }
                }
            },
            {
                fullName: 'Priya Patel',
                email: 'priya.p@pict.edu',
                password: 'password123',
                rollNumber: 'IT2023045',
                department: 'Information Technology',
                year: 'BE',
                academicDetails: {
                    currentDegree: { currentCGPA: 9.2 }
                },
                skillsAndInterests: {
                    technicalSkills: {
                        programmingLanguages: ['C++', 'Python'],
                        technologies: ['Machine Learning', 'Data Science', 'SQL']
                    }
                }
            },
            {
                fullName: 'Amit Kumar',
                email: 'amit.k@pict.edu',
                password: 'password123',
                rollNumber: 'EC2023012',
                department: 'Electronics',
                year: 'TE',
                academicDetails: {
                    currentDegree: { currentCGPA: 7.9 }
                },
                skillsAndInterests: {
                    technicalSkills: {
                        programmingLanguages: ['C', 'Matlab'],
                        technologies: ['Embedded Systems', 'IoT']
                    }
                }
            },
            {
                fullName: 'Verification User',
                email: 'verify@pict.edu',
                password: 'password123',
                rollNumber: 'VY2023001',
                department: 'Computer Science',
                year: 'BE',
                academicDetails: {
                    currentDegree: { currentCGPA: 10.0 }
                },
                skillsAndInterests: {
                    technicalSkills: {
                        programmingLanguages: ['Debugging'],
                        technologies: ['Connectivity Check']
                    }
                }
            }
        ];

        for (const s of students) {
            const exists = await User.findOne({ email: s.email });
            if (!exists) {
                await User.create(s);
                console.log(`Created student: ${s.fullName}`);
            } else {
                console.log(`Student exists: ${s.fullName}`);
            }
        }

        console.log('Seed completed.');

    } catch (error) {
        console.error('Error seeding students:', error);
    } finally {
        await mongoose.connection.close();
        process.exit();
    }
};

seedStudents();
