const stringSimilarity = require('string-similarity');

class RecommendationEngine {
    constructor() {
        // Lightweight heuristic model replaces heavy Neural Network
        this.weights = {
            cgpa: 0.3,
            skillMatch: 0.5,
            deptMatch: 0.1,
            yearMatch: 0.1
        };
    }

    /**
     * Train the model (No-op in heuristic version, kept for API compatibility)
     */
    trainModel() {
        // console.log('Heuristic Model Ready');
    }

    /**
     * Calculate comprehensive match score for a student against a job
     */
    analyzeCandidate(student, job) {
        // 1. Content-Based Filtering (Skill Matching)
        const jobSkills = job.requiredSkills.map(s => s.toLowerCase());
        const studentSkills = [
            ...(student.skillsAndInterests?.technicalSkills?.programmingLanguages || []),
            ...(student.skillsAndInterests?.technicalSkills?.frameworks || []),
            ...(student.skillsAndInterests?.technicalSkills?.technologies || [])
        ].map(s => s.toLowerCase());

        let matchedSkillsCount = 0;
        const matchedSkills = [];

        // Exact match + Partial match logic
        jobSkills.forEach(jobSkill => {
            if (studentSkills.some(s => s.includes(jobSkill) || jobSkill.includes(s))) {
                matchedSkillsCount++;
                matchedSkills.push(jobSkill);
            }
        });

        const skillMatchRatio = jobSkills.length > 0 ? (matchedSkillsCount / jobSkills.length) : 0;

        // 2. Semantic Analysis (Description vs Bio/Projects)
        // Aggregating student text
        const studentText = [
            student.bio || '',
            ...(student.projectsAndExperience?.projects?.map(p => p.title + ' ' + p.description) || [])
        ].join(' ');

        let semanticScore = 0;
        if (studentText && job.jobDescription) {
            semanticScore = stringSimilarity.compareTwoStrings(
                studentText.substring(0, 500), // Limit length
                job.jobDescription.substring(0, 500)
            );
        }

        // 3. Academic Normalization (0-1 scale)
        const cgpa = student.academicDetails?.currentDegree?.currentCGPA || 0;
        const normalizedCGPA = Math.min(Math.max(cgpa / 10, 0), 1);

        // 4. Constraints
        const deptMatch = job.department && job.department.includes(student.department) ? 1 : 0;
        const yearMatch = 1; // Simplification

        // 5. Success Prediction (Heuristic instead of Neural Network)
        // Weighted sum of inputs
        const predictionScore = (
            (normalizedCGPA * this.weights.cgpa) +
            (skillMatchRatio * this.weights.skillMatch) +
            (deptMatch * this.weights.deptMatch) +
            (yearMatch * this.weights.yearMatch)
        );

        const successProbability = Math.min(predictionScore, 1);

        // Final Weighted Score (0-100)
        // Similar formula to original but using the calculated prediction
        const finalScore = Math.round(
            (successProbability * 0.6 + skillMatchRatio * 0.3 + semanticScore * 0.1) * 100
        );

        return {
            score: finalScore,
            details: {
                successProbability: Math.round(successProbability * 100),
                skillMatchRatio: Math.round(skillMatchRatio * 100),
                semanticScore: Math.round(semanticScore * 100),
                matchedSkills,
                totalRequiredSkills: jobSkills.length
            }
        };
    }
}

module.exports = new RecommendationEngine();
