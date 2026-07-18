// Mock Student Data
export const mockStudent = {
    name: "Rahul Sharma",
    email: "rahul.sharma@student.college.edu",
    college: "National Institute of Technology",
    branch: "Computer Science",
    year: "3rd Year",
    cgpa: "8.5",
    skills: ["React", "Node.js", "Python", "Machine Learning", "SQL"],
    domains: ["Web Development", "AI/ML", "Data Science"]
};

// Mock Internships Data
export const mockInternships = [
    {
        id: 1,
        company: "Tech Solutions Inc",
        title: "Full Stack Developer Intern",
        match: 92,
        duration: "6 months",
        stipend: "₹15,000/month",
        location: "Bangalore",
        skills: ["React", "Node.js", "MongoDB"],
        cgpa: "7.5",
        posted: "2 days ago"
    },
    {
        id: 2,
        company: "DataCore Analytics",
        title: "ML Engineer Intern",
        match: 85,
        duration: "3 months",
        stipend: "₹20,000/month",
        location: "Pune",
        skills: ["Python", "TensorFlow", "ML"],
        cgpa: "8.0",
        posted: "5 days ago"
    },
    {
        id: 3,
        company: "CloudNine Systems",
        title: "Backend Developer Intern",
        match: 78,
        duration: "4 months",
        stipend: "₹12,000/month",
        location: "Remote",
        skills: ["Node.js", "AWS", "Docker"],
        cgpa: "7.0",
        posted: "1 week ago"
    }
];

// Mock Applications Data
export const mockApplications = [
    {
        id: 1,
        company: "Tech Solutions Inc",
        position: "Full Stack Developer",
        status: "shortlisted",
        appliedDate: "2024-12-10",
        currentStage: "Technical Round"
    },
    {
        id: 2,
        company: "DataCore Analytics",
        position: "ML Engineer",
        status: "applied",
        appliedDate: "2024-12-12",
        currentStage: "Resume Screening"
    },
    {
        id: 3,
        company: "CloudNine Systems",
        position: "Backend Developer",
        status: "selected",
        appliedDate: "2024-11-28",
        currentStage: "Offer Letter"
    }
];

// Mock Students Data (for Company view)
export const mockStudentsForCompany = [
    {
        id: 1,
        name: "Priya Verma",
        college: "IIT Delhi",
        branch: "CSE",
        cgpa: "9.2",
        match: 95,
        skills: ["React", "Node.js", "MongoDB", "AWS"],
        year: "3rd"
    },
    {
        id: 2,
        name: "Amit Kumar",
        college: "NIT Trichy",
        branch: "IT",
        cgpa: "8.8",
        match: 88,
        skills: ["React", "Python", "SQL"],
        year: "4th"
    },
    {
        id: 3,
        name: "Sneha Patel",
        college: "BITS Pilani",
        branch: "CSE",
        cgpa: "8.5",
        match: 82,
        skills: ["Node.js", "Express", "MongoDB"],
        year: "3rd"
    }
];
