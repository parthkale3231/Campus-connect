// Schema-Compliant Mock Data for Frontend Prototype
export const mockStudents = [
    {
        _id: "student1",
        fullName: "Priya Verma",
        email: "priya.verma@pict.edu",
        rollNumber: "31101",
        department: "CSE",
        year: "TE",
        personalInfo: {
            mobile: "+91 98765 43210",
            currentAddress: "123 Campus Road, Pune",
            linkedIn: "https://linkedin.com/in/priyaverma",
            github: "https://github.com/priyaverma"
        },
        academicDetails: {
            tenth: { boardName: "CBSE", percentage: 95.6, passingYear: 2019 },
            twelfth: { instituteName: "Fergusson College", percentage: 92.4, passingYear: 2021 },
            currentDegree: {
                currentCGPA: 9.2,
                currentYear: "TE", // 3rd Year
                branch: "CSE",
                backlogCount: 0
            }
        },
        skillsAndInterests: {
            technicalSkills: {
                programmingLanguages: ["JavaScript", "Python", "Java"],
                frameworks: ["React", "Node.js", "Express"],
                technologies: ["MongoDB", "AWS"]
            },
            softSkills: ["Teamwork", "Public Speaking"],
            areasOfInterest: {
                domains: ["Web Development", "Cloud Computing", "AI/ML"]
            }
        },
        projectsAndExperience: {
            projects: [
                {
                    title: "E-commerce Platform",
                    description: "Built a full-featured e-commerce platform using MERN stack.",
                    technologiesUsed: ["React", "Node.js", "MongoDB"]
                }
            ],
            internships: [
                {
                    companyName: "Tech Solutions Inc",
                    role: "Full Stack Intern",
                    duration: "3 months",
                    description: "Developed web applications."
                }
            ]
        },
        profileCompletionPercentage: 100,
        accountStatus: "Active"
    },
    {
        _id: "student2",
        fullName: "Amit Kumar",
        email: "amit.kumar@pict.edu",
        rollNumber: "42145",
        department: "IT",
        year: "BE",
        personalInfo: {
            mobile: "+91 98765 43211",
            currentAddress: "456 Student Street, Pune"
        },
        academicDetails: {
            currentDegree: {
                currentCGPA: 8.8,
                currentYear: "BE",
                branch: "IT",
                backlogCount: 0
            }
        },
        skillsAndInterests: {
            technicalSkills: {
                programmingLanguages: ["Python", "SQL"],
                frameworks: ["TensorFlow", "Keras"],
                technologies: ["Docker"]
            },
            areasOfInterest: {
                domains: ["AI/ML", "Data Science"]
            }
        },
        projectsAndExperience: {
            projects: [
                {
                    title: "Image Classification System",
                    description: "Built CNN for image classification.",
                    technologiesUsed: ["Python", "TensorFlow"]
                }
            ],
            internships: [
                {
                    companyName: "DataCore Analytics",
                    role: "ML Intern",
                    duration: "3 months",
                    description: "Worked on predictive models."
                }
            ]
        },
        profileCompletionPercentage: 95,
        accountStatus: "Active"
    },
    {
        _id: "student3",
        fullName: "Rahul Sharma",
        email: "rahul.sharma@pict.edu",
        rollNumber: "31289",
        department: "CSE",
        year: "BE", // 4th Year
        academicDetails: {
            currentDegree: {
                currentCGPA: 9.5,
                branch: "CSE",
                backlogCount: 0
            }
        },
        skillsAndInterests: {
            technicalSkills: {
                programmingLanguages: ["Java", "Go"],
                frameworks: ["Spring Boot", "Gin"],
                technologies: ["Docker", "Kubernetes"]
            }
        },
        projectsAndExperience: {
            internships: [
                {
                    companyName: "Enterprise Solutions",
                    role: "Backend Developer Intern",
                    duration: "6 months"
                }
            ]
        },
        profileCompletionPercentage: 100,
        accountStatus: "Active"
    }
];

export default mockStudents;
