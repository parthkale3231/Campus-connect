// Schema-Compliant Mock Data for Companies
export const mockCompanies = [
    {
        _id: "company1",
        companyName: "Tech Solutions Inc",
        email: "hr@techsolutions.com",
        companyDescription: "Leading software development company specializing in enterprise solutions.",
        industry: "Software Development",
        companySize: "Large", // enum match
        companyType: "Product",
        headOfficeLocation: "Bangalore",
        websiteURL: "https://techsolutions.com",
        contactPerson: {
            name: "Rajesh Kumar",
            email: "hr@techsolutions.com",
            phone: "+91 80 1234 5678"
        },
        accountStatus: "Active",
        profileCompletionPercentage: 100,
        // Frontend specific (not in backend model but helpful for UI)
        logo: "/logos/tech-solutions.png",
        activeInternships: 5
    },
    {
        _id: "company2",
        companyName: "Google",
        email: "hr@google.com",
        companyDescription: "Organizing the world's information.",
        industry: "Technology",
        companySize: "Large",
        companyType: "Product",
        headOfficeLocation: "Mountain View / Hyderabad",
        websiteURL: "https://google.com",
        contactPerson: {
            name: "Google HR",
            email: "hr@google.com"
        },
        accountStatus: "Active",
        profileCompletionPercentage: 100,
        logo: "/logos/google.png",
        activeInternships: 10
    }
];

export default mockCompanies;
