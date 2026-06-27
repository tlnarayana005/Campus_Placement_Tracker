/**
 * ATS (Applicant Tracking System) Score Analyzer
 * Scores a resume against a job description using keyword matching + weighting
 */

const SKILL_KEYWORDS: Record<string, number> = {
  // Programming Languages (high weight)
  javascript: 8, typescript: 8, python: 8, java: 8, 'c++': 7, 'c#': 7, go: 7, rust: 6,
  // Web Frameworks
  react: 7, angular: 7, vue: 6, nodejs: 7, express: 6, nextjs: 6, django: 6, spring: 6,
  // Databases
  sql: 6, postgresql: 6, mysql: 5, mongodb: 6, redis: 5, elasticsearch: 5,
  // Cloud & DevOps
  aws: 7, azure: 6, gcp: 6, docker: 7, kubernetes: 7, ci: 5, cd: 5, jenkins: 5,
  // CS Fundamentals
  'data structures': 8, algorithms: 8, dsa: 8, 'system design': 7, 'object oriented': 6,
  // Soft Skills
  communication: 4, teamwork: 4, leadership: 5, 'problem solving': 5,
};

const SECTION_KEYWORDS = ['experience', 'education', 'skills', 'projects', 'achievements', 'certifications', 'summary'];

export interface ATSResult {
  score: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  suggestions: string[];
  sectionScore: number;
  keywordScore: number;
}

export function calculateATSScore(resumeText: string, jobDescription?: string): ATSResult {
  const normalizedResume = resumeText.toLowerCase();
  const normalizedJD = jobDescription?.toLowerCase() || '';

  const matchedKeywords: string[] = [];
  const missingKeywords: string[] = [];
  let keywordScore = 0;
  let maxPossibleScore = 0;

  // Check skill keywords
  for (const [keyword, weight] of Object.entries(SKILL_KEYWORDS)) {
    maxPossibleScore += weight;
    if (normalizedResume.includes(keyword)) {
      matchedKeywords.push(keyword);
      keywordScore += weight;
    } else if (normalizedJD && normalizedJD.includes(keyword)) {
      missingKeywords.push(keyword);
    }
  }

  // JD-specific keyword matching
  if (normalizedJD) {
    const jdWords = normalizedJD.match(/\b[a-z]{4,}\b/g) || [];
    const uniqueJDWords = [...new Set(jdWords)].filter(w => !SKILL_KEYWORDS[w]);

    for (const word of uniqueJDWords.slice(0, 20)) {
      if (normalizedResume.includes(word)) {
        keywordScore += 2;
      }
      maxPossibleScore += 2;
    }
  }

  // Section completeness score (out of 30 points)
  const presentSections = SECTION_KEYWORDS.filter(s => normalizedResume.includes(s));
  const sectionScore = Math.round((presentSections.length / SECTION_KEYWORDS.length) * 30);

  // Normalize keyword score to 70
  const normalizedKeywordScore = Math.min(70, Math.round((keywordScore / maxPossibleScore) * 70));

  // Total score (0-100)
  const score = Math.min(100, normalizedKeywordScore + sectionScore);

  // Generate suggestions
  const suggestions: string[] = [];
  if (sectionScore < 20) suggestions.push('Add missing resume sections: ' + SECTION_KEYWORDS.filter(s => !normalizedResume.includes(s)).join(', '));
  if (missingKeywords.length > 0) suggestions.push(`Add these JD keywords to your resume: ${missingKeywords.slice(0, 5).join(', ')}`);
  if (score < 60) suggestions.push('Include quantifiable achievements (e.g., "Improved performance by 30%")');
  if (!normalizedResume.includes('github')) suggestions.push('Add your GitHub profile link');
  if (!normalizedResume.includes('linkedin')) suggestions.push('Add your LinkedIn profile link');

  return {
    score,
    matchedKeywords,
    missingKeywords: missingKeywords.slice(0, 10),
    suggestions,
    sectionScore,
    keywordScore: normalizedKeywordScore,
  };
}
