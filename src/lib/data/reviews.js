/** Words for a star score, shown on the review form. */
export const RATING_WORDS = { 1: 'Very poor', 2: 'Poor', 3: 'Satisfied', 4: 'Very good', 5: 'Excellent' };

/** The four questions a review answers; keys match the fpc_reviews columns. */
export const REVIEW_QUESTIONS = [
	{ key: 'quality', column: 'rating_quality', question: 'How was the quality of their cleaning?' },
	{ key: 'cost', column: 'rating_cost', question: 'Was the final cost what you expected?' },
	{ key: 'schedule', column: 'rating_schedule', question: 'Did they arrive and finish on time?' },
	{ key: 'communication', column: 'rating_communication', question: 'How professional and responsive were they?' }
];

/**
 * The published overall rating: the plain average of the four answers, to one
 * decimal (5, 4, 5, 4 -> 4.5). Null until every answer is between 1 and 5.
 * @param {number[]} ratings
 */
export function overallRating(ratings) {
	if (!ratings.length || ratings.some((r) => !(r >= 1 && r <= 5))) return null;
	return Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) / 10;
}
