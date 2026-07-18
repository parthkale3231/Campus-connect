// Analytics and Statistics Data
export const mockAnalytics = {
    overview: {
        totalStudents: 245,
        totalCompanies: 15,
        activeInternships: 35,
        totalApplications: 523,
        placedStudents: 87,
        averageCGPA: 8.2,
        placementRate: 35.5
    },

    monthlyApplications: [
        { month: "Jul", applications: 45 },
        { month: "Aug", applications: 78 },
        { month: "Sep", applications: 92 },
        { month: "Oct", applications: 110 },
        { month: "Nov", applications: 105 },
        { month: "Dec", applications: 93 }
    ],

    companyWiseHiring: [
        { company: "Tech Solutions Inc", hired: 15, applications: 85 },
        { company: "DataCore Analytics", hired: 12, applications: 62 },
        { company: "CloudNine Systems", hired: 10, applications: 58 },
        { company: "AI Innovations Lab", hired: 8, applications: 35 },
        { company: "Mobile First", hired: 7, applications: 42 }
    ],

    branchWisePlacement: [
        { branch: "CSE", total: 120, placed: 52 },
        { branch: "IT", total: 80, placed: 28 },
        { branch: "ECE", total: 45, placed: 7 }
    ],

    skillsInDemand: [
        { skill: "React", count: 125 },
        { skill: "Python", count: 110 },
        { skill: "Node.js", count: 95 },
        { skill: "Machine Learning", count: 75 },
        { skill: "AWS", count: 68 },
        { skill: "Docker", count: 55 }
    ],

    applicationStatus: {
        applied: 245,
        shortlisted: 128,
        interview: 85,
        selected: 87,
        rejected: 158
    },

    cgpaWisePlacement: [
        { cgpa: "9.0+", placed: 45, total: 52 },
        { cgpa: "8.5-9.0", placed: 28, total: 65 },
        { cgpa: "8.0-8.5", placed: 12, total: 78 },
        { cgpa: "7.5-8.0", placed: 2, total: 50 }
    ]
};

export default mockAnalytics;
