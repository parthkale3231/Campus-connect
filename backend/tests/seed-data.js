require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Company = require('../models/Company');
const JobOffer = require('../models/JobOffer');
const Application = require('../models/Application');

const seedData = async () => {
    try {
        // Connect to database
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tpo_portal');
        console.log('✅ Connected to MongoDB');

        // Clear existing data
        await User.deleteMany({});
        await Company.deleteMany({});
        await JobOffer.deleteMany({});
        await Application.deleteMany({});
        console.log('🗑️  Cleared existing data');

        // ============================================
        // 1. CREATE STUDENTS
        // ============================================
        const students = await User.create([
            {
                fullName: 'Rahul Sharma',
                email: 'rahul.sharma@pict.edu',
                password: 'password123',
                rollNumber: 'CS101',
                department: 'CSE',
                year: 'BE',
                personalInfo: {
                    mobile: '9876543210',
                    dateOfBirth: new Date('2002-05-15'),
                    gender: 'Male',
                    linkedIn: 'https://linkedin.com/in/rahulsharma',
                    github: 'https://github.com/rahulsharma'
                },
                academicDetails: {
                    tenth: {
                        boardName: 'CBSE',
                        schoolName: 'Delhi Public School',
                        passingYear: 2018,
                        percentage: 92.5
                    },
                    twelfth: {
                        stream: 'Science',
                        instituteName: 'Modern College',
                        passingYear: 2020,
                        percentage: 88.5
                    },
                    currentDegree: {
                        degreeName: 'B.Tech',
                        branch: 'Computer Science',
                        currentYear: 'BE',
                        currentCGPA: 8.5,
                        latestSGPA: 8.7,
                        hasBacklogs: false,
                        backlogCount: 0
                    }
                },
                skillsAndInterests: {
                    technicalSkills: {
                        programmingLanguages: ['JavaScript', 'Python', 'Java'],
                        frameworks: ['React', 'Node.js', 'Express'],
                        databases: ['MongoDB', 'MySQL'],
                        technologies: ['Git', 'Docker', 'AWS']
                    },
                    softSkills: ['Communication', 'Leadership', 'Problem Solving'],
                    areasOfInterest: {
                        domains: ['Web Development', 'Cloud Computing'],
                        preferredRoles: ['Full Stack Developer', 'Backend Developer']
                    }
                },
                resumes: [{
                    fileName: 'rahul_resume.pdf',
                    filePath: 'uploads/resumes/rahul_resume.pdf',
                    resumeType: 'General',
                    isDefault: true
                }]
            },
            {
                fullName: 'Priya Patel',
                email: 'priya.patel@pict.edu',
                password: 'password123',
                rollNumber: 'IT102',
                department: 'IT',
                year: 'TE',
                personalInfo: {
                    mobile: '9876543211',
                    dateOfBirth: new Date('2003-08-20'),
                    gender: 'Female',
                    linkedIn: 'https://linkedin.com/in/priyapatel',
                    github: 'https://github.com/priyapatel'
                },
                academicDetails: {
                    currentDegree: {
                        currentCGPA: 9.2,
                        backlogCount: 0
                    }
                },
                skillsAndInterests: {
                    technicalSkills: {
                        programmingLanguages: ['Python', 'JavaScript'],
                        frameworks: ['Django', 'React'],
                        databases: ['PostgreSQL', 'MongoDB']
                    }
                },
                resumes: [{
                    fileName: 'priya_resume.pdf',
                    filePath: 'uploads/resumes/priya_resume.pdf',
                    isDefault: true
                }]
            }
        ]);
        console.log(`✅ Created ${students.length} students`);

        // ============================================
        // 2. CREATE COMPANIES
        // ============================================
        const companies = await Company.create([
            {
                email: 'hr@google.com',
                password: 'google123',
                companyName: 'Google India',
                industry: 'Technology',
                companyDescription: 'Leading technology company specializing in Internet-related services and products.',
                yearOfEstablishment: 1998,
                headOfficeLocation: 'Bangalore, India',
                websiteURL: 'https://www.google.com',
                contactPerson: {
                    name: 'Amit Kumar',
                    designation: 'HR Manager',
                    email: 'amit.kumar@google.com',
                    phone: '9876543212'
                },
                companySize: 'Large',
                companyType: 'Product',
                accountStatus: 'Active',
                isFirstLogin: false
            },
            {
                email: 'careers@microsoft.com',
                password: 'microsoft123',
                companyName: 'Microsoft Corporation',
                industry: 'Technology',
                companyDescription: 'Multinational technology company developing software, hardware, and cloud services.',
                yearOfEstablishment: 1975,
                headOfficeLocation: 'Hyderabad, India',
                websiteURL: 'https://www.microsoft.com',
                contactPerson: {
                    name: 'Sneha Reddy',
                    designation: 'Talent Acquisition Lead',
                    email: 'sneha.reddy@microsoft.com',
                    phone: '9876543213'
                },
                companySize: 'Large',
                companyType: 'Product',
                accountStatus: 'Active',
                isFirstLogin: false
            },
            {
                email: 'jobs@infosys.com',
                password: 'infosys123',
                companyName: 'Infosys Limited',
                industry: 'IT Services',
                companyDescription: 'Global leader in consulting, technology, and outsourcing solutions.',
                yearOfEstablishment: 1981,
                headOfficeLocation: 'Pune, India',
                websiteURL: 'https://www.infosys.com',
                contactPerson: {
                    name: 'Rajesh Gupta',
                    designation: 'Campus Recruitment Head',
                    email: 'rajesh.gupta@infosys.com',
                    phone: '9876543214'
                },
                companySize: 'Large',
                companyType: 'Service',
                accountStatus: 'Active',
                isFirstLogin: false
            }
        ]);
        console.log(`✅ Created ${companies.length} companies`);

        // ============================================
        // 3. CREATE JOB OFFERS
        // ============================================
        const jobs = await JobOffer.create([
            {
                company: companies[0]._id, // Google
                jobTitle: 'Software Development Engineer',
                offerType: 'Full-Time',
                jobDescription: 'Join Google as an SDE and work on cutting-edge technologies that impact billions of users worldwide.',
                department: 'Engineering',
                requiredSkills: ['JavaScript', 'Python', 'Data Structures', 'Algorithms'],
                eligibilityCriteria: {
                    minimumCGPA: 7.5,
                    allowedBranches: ['CSE', 'IT', 'Electronics'],
                    allowedYears: ['TE', 'BE'],
                    maxBacklogs: 0
                },
                numberOfOpenings: 10,
                duration: 'Permanent',
                compensation: {
                    isPaid: true,
                    amount: 1800000,
                    currency: 'INR'
                },
                workMode: 'Hybrid',
                workLocation: 'Bangalore',
                applicationDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
                selectionProcess: 'Online Test → Technical Interview → HR Interview',
                status: 'Active',
                postedBy: 'Amit Kumar'
            },
            {
                company: companies[1]._id, // Microsoft
                jobTitle: 'Cloud Solutions Architect Intern',
                offerType: 'Internship',
                jobDescription: 'Work with Azure cloud platform and help enterprise clients design scalable solutions.',
                department: 'Cloud Services',
                requiredSkills: ['Cloud Computing', 'Azure', 'Python', 'Networking'],
                eligibilityCriteria: {
                    minimumCGPA: 8.0,
                    allowedBranches: ['CSE', 'IT'],
                    allowedYears: ['TE', 'BE'],
                    maxBacklogs: 0
                },
                numberOfOpenings: 5,
                duration: '6 months',
                compensation: {
                    isPaid: true,
                    amount: 50000,
                    currency: 'INR'
                },
                workMode: 'Remote',
                workLocation: 'Hyderabad',
                applicationDeadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
                selectionProcess: 'Resume Screening → Technical Round → Manager Round',
                status: 'Active',
                postedBy: 'Sneha Reddy'
            },
            {
                company: companies[2]._id, // Infosys
                jobTitle: 'Systems Engineer Trainee',
                offerType: 'Full-Time',
                jobDescription: 'Join Infosys training program and work on enterprise applications.',
                department: 'Software Development',
                requiredSkills: ['Java', 'SQL', 'Problem Solving'],
                eligibilityCriteria: {
                    minimumCGPA: 6.5,
                    allowedBranches: ['CSE', 'IT', 'Electronics', 'Mechanical'],
                    allowedYears: ['BE'],
                    maxBacklogs: 1
                },
                numberOfOpenings: 50,
                duration: 'Permanent',
                compensation: {
                    isPaid: true,
                    amount: 450000,
                    currency: 'INR'
                },
                workMode: 'Onsite',
                workLocation: 'Pune',
                applicationDeadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
                selectionProcess: 'Aptitude Test → Technical Interview → HR Round',
                status: 'Active',
                postedBy: 'Rajesh Gupta'
            }
        ]);
        console.log(`✅ Created ${jobs.length} job offers`);

        // ============================================
        // 4. CREATE SAMPLE APPLICATIONS
        // ============================================
        const applications = await Application.create([
            {
                user: students[0]._id,
                jobOffer: jobs[0]._id,
                company: companies[0]._id,
                coverLetter: 'I am excited to apply for the SDE position at Google. My experience with JavaScript and Python aligns perfectly with the requirements.',
                resumeUsed: {
                    fileName: 'rahul_resume.pdf',
                    filePath: 'uploads/resumes/rahul_resume.pdf'
                },
                status: 'Applied'
            },
            {
                user: students[1]._id,
                jobOffer: jobs[1]._id,
                company: companies[1]._id,
                coverLetter: 'I am passionate about cloud technologies and would love to intern at Microsoft.',
                resumeUsed: {
                    fileName: 'priya_resume.pdf',
                    filePath: 'uploads/resumes/priya_resume.pdf'
                },
                status: 'Shortlisted'
            }
        ]);
        console.log(`✅ Created ${applications.length} applications`);

        // ============================================
        // SUMMARY
        // ============================================
        console.log('\n📊 SEED DATA SUMMARY:');
        console.log(`   Students: ${students.length}`);
        console.log(`   Companies: ${companies.length}`);
        console.log(`   Job Offers: ${jobs.length}`);
        console.log(`   Applications: ${applications.length}`);
        console.log('\n✅ Database seeded successfully!\n');

        await mongoose.connection.close();
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
};

// Run seed
seedData();
