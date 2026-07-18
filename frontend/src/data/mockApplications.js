// Schema-Compliant Mock Applications
// Simulating a populated response for User, JobOffer, and Company
export const mockApplications = [
    {
        _id: "app1",
        user: {
            _id: "student1",
            fullName: "Rahul Sharma",
            email: "rahul.sharma@pict.edu",
            department: "Computer Science",
            year: "BE"
        },
        jobOffer: {
            _id: "job1",
            jobTitle: "Full Stack Developer Intern",
            companyName: "Tech Solutions Inc",
            offerType: "Internship"
        },
        company: {
            _id: "company1",
            companyName: "Tech Solutions Inc"
        },
        status: "Shortlisted",
        appliedAt: "2024-12-10T10:00:00Z",
        resumeUsed: {
            fileName: "Rahul_CV.pdf",
            filePath: "/uploads/resumes/rahul_cv.pdf"
        },
        companyNotes: "Strong candidate, excellent skills match",
        statusHistory: [
            { status: "Applied", changedAt: "2024-12-10T10:00:00Z", changedBy: "System" },
            { status: "Shortlisted", changedAt: "2024-12-11T14:00:00Z", changedBy: "HR Manager" }
        ],
        interviewDetails: {
            scheduledDate: "2024-12-15T10:00:00Z",
            mode: "Online",
            duration: "1 hour"
        }
    },
    {
        _id: "app2",
        user: {
            _id: "student2",
            fullName: "Amit Kumar",
            email: "amit.kumar@pict.edu",
            department: "IT",
            year: "TE"
        },
        jobOffer: {
            _id: "job2",
            jobTitle: "ML Engineer Intern",
            companyName: "DataCore Analytics",
            offerType: "Internship"
        },
        company: {
            _id: "company2",
            companyName: "DataCore Analytics"
        },
        status: "Applied",
        appliedAt: "2024-12-12T09:30:00Z",
        resumeUsed: {
            fileName: "Amit_Resume_ML.pdf"
        },
        statusHistory: [
            { status: "Applied", changedAt: "2024-12-12T09:30:00Z", changedBy: "System" }
        ]
    },
    {
        _id: "app3",
        user: {
            _id: "student3",
            fullName: "Sneha Patel",
            email: "sneha.patel@pict.edu",
            department: "ENTC",
            year: "BE"
        },
        jobOffer: {
            _id: "job3",
            jobTitle: "Backend Developer Intern",
            companyName: "CloudNine Systems",
            offerType: "Internship"
        },
        company: {
            _id: "company3",
            companyName: "CloudNine Systems"
        },
        status: "Selected",
        appliedAt: "2024-11-28T11:00:00Z",
        resumeUsed: {
            fileName: "Sneha_Resume.pdf"
        },
        feedbackToStudent: "Congratulations! We are pleased to offer you the internship.",
        statusHistory: [
            { status: "Applied", changedAt: "2024-11-28T11:00:00Z", changedBy: "System" },
            { status: "Shortlisted", changedAt: "2024-11-29T10:00:00Z", changedBy: "HR" },
            { status: "Interview Scheduled", changedAt: "2024-12-02T15:00:00Z", changedBy: "HR" },
            { status: "Selected", changedAt: "2024-12-08T12:00:00Z", changedBy: "Admin" }
        ]
    },
    {
        _id: "app4",
        user: {
            _id: "student1", // Same student as app1
            fullName: "Rahul Sharma",
            email: "rahul.sharma@pict.edu",
            department: "Computer Science",
            year: "BE"
        },
        jobOffer: {
            _id: "job4",
            jobTitle: "Flutter Developer Intern",
            companyName: "Mobile First Technologies",
            offerType: "Internship"
        },
        company: {
            _id: "company4",
            companyName: "Mobile First Technologies"
        },
        status: "Rejected",
        appliedAt: "2024-12-08T16:20:00Z",
        resumeUsed: {
            fileName: "Rahul_CV.pdf"
        },
        companyNotes: "Does not meet minimum experience requirements",
        statusHistory: [
            { status: "Applied", changedAt: "2024-12-08T16:20:00Z", changedBy: "System" },
            { status: "Rejected", changedAt: "2024-12-09T17:00:00Z", changedBy: "System" }
        ]
    },
    // Generate more mock applications if needed
    ...Array.from({ length: 15 }, (_, i) => ({
        _id: `app${i + 5}`,
        user: {
            _id: `student${(i % 5) + 4}`,
            fullName: `Student ${(i % 5) + 1}`,
            department: "CS",
            year: "TE"
        },
        jobOffer: {
            _id: `job${(i % 5) + 1}`,
            jobTitle: "Software Intern",
            companyName: `Company ${(i % 3) + 1}`,
            offerType: "Internship"
        },
        company: {
            _id: `company${(i % 3) + 1}`,
            companyName: `Company ${(i % 3) + 1}`
        },
        status: ["Applied", "Shortlisted", "Interview Scheduled", "Selected", "Rejected"][i % 5],
        appliedAt: "2024-12-15T12:00:00Z",
        statusHistory: [
            { status: "Applied", changedAt: "2024-12-15T12:00:00Z", changedBy: "System" }
        ]
    }))
];

export default mockApplications;
