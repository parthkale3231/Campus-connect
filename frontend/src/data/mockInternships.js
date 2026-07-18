// Schema-Compliant Mock Job Offers (Internships)
export const mockInternships = [
    {
        _id: "job1",
        company: "company1", // Reference to Company ID
        companyName: "Tech Solutions Inc", // Populated field simulation
        jobTitle: "Full Stack Developer Intern",
        jobDescription: "Work on cutting-edge web applications using MERN stack. Build scalable solutions for enterprise clients.",
        offerType: "Internship",
        department: "Engineering",
        requiredSkills: ["React", "Node.js", "MongoDB", "Express"],
        eligibilityCriteria: {
            minimumCGPA: 7.5,
            allowedBranches: ["Computer Science", "Information Technology"],
            allowedYears: ["TE", "BE"],
            maxBacklogs: 0
        },
        numberOfOpenings: 5,
        duration: "6 months",
        compensation: {
            isPaid: true,
            amount: 15000,
            currency: "INR"
        },
        workMode: "Hybrid",
        workLocation: "Bangalore",
        applicationDeadline: "2024-12-31",
        status: "Active",

        // Metadata for UI
        createdAt: "2024-12-01",
        totalApplications: 45,
        shortlistedCount: 12
    },
    {
        _id: "job2",
        company: "company2",
        companyName: "DataCore Analytics",
        jobTitle: "Machine Learning Engineer Intern",
        jobDescription: "Join our ML team to build predictive models and work on real-world data science projects.",
        offerType: "Internship",
        department: "Data Science",
        requiredSkills: ["Python", "Machine Learning", "TensorFlow", "Pandas"],
        eligibilityCriteria: {
            minimumCGPA: 8.0,
            allowedBranches: ["Computer Science", "Information Technology", "Electronics"],
            allowedYears: ["TE", "BE"],
            maxBacklogs: 0
        },
        numberOfOpenings: 3,
        duration: "3 months",
        compensation: {
            isPaid: true,
            amount: 20000,
            currency: "INR"
        },
        workMode: "Onsite",
        workLocation: "Pune",
        applicationDeadline: "2024-12-20",
        status: "Active",

        createdAt: "2024-11-28",
        totalApplications: 38,
        shortlistedCount: 8
    },
    {
        _id: "job3",
        company: "company3",
        companyName: "CloudNine Systems",
        jobTitle: "Backend Developer Intern",
        jobDescription: "Build robust backend systems and APIs for cloud-native applications.",
        offerType: "Internship",
        requiredSkills: ["Node.js", "AWS", "Docker", "PostgreSQL"],
        eligibilityCriteria: {
            minimumCGPA: 7.0,
            allowedBranches: ["Computer Science", "Information Technology"],
            allowedYears: ["SE", "TE", "BE"]
        },
        numberOfOpenings: 4,
        duration: "4 months",
        compensation: {
            isPaid: true,
            amount: 12000,
            currency: "INR"
        },
        workMode: "Remote",
        workLocation: "Remote",
        applicationDeadline: "2024-12-25",
        status: "Active",

        createdAt: "2024-12-05",
        totalApplications: 52,
        shortlistedCount: 15
    },
    // Generate more mock data matching schema
    ...Array.from({ length: 15 }, (_, i) => ({
        _id: `job${i + 4}`,
        company: `company${(i % 5) + 1}`,
        companyName: `Mock Company ${(i % 5) + 1}`,
        jobTitle: ["Frontend Intern", "DevOps Intern", "QA Intern", "Data Analyst Intern"][i % 4],
        jobDescription: "Exciting opportunity for students.",
        offerType: "Internship",
        requiredSkills: [["React", "Vue"], ["Docker", "K8s"], ["Selenium", "Java"], ["Python", "SQL"]][i % 4],
        eligibilityCriteria: { minimumCGPA: 7.0 },
        numberOfOpenings: (i % 3) + 1,
        duration: "3 months",
        compensation: { isPaid: true, amount: 10000 + (i * 1000), currency: "INR" },
        workMode: ["Onsite", "Remote", "Hybrid"][i % 3],
        workLocation: "Pune",
        applicationDeadline: "2025-01-15",
        status: i % 5 === 0 ? "Closed" : "Active",
        createdAt: "2024-12-10"
    }))
];

export default mockInternships;
