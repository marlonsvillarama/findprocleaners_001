// Run: node --test src/lib/admin/reviews.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RATING_STEPS, cleanReview, reviewDay, reviewTimestamp, reviewTotals } from './reviews.js';

const today = '2026-12-14';

test('reviews: half-star steps from 5 down to 1', () => {
	assert.deepEqual(RATING_STEPS, [5, 4.5, 4, 3.5, 3, 2.5, 2, 1.5, 1]);
});

test('reviews: a good review is tidied, dated today by default', () => {
	const { values, errors } = cleanReview({ text: '  Great   job.\r\n\r\n\r\nWill book again. ', author: ' Sarah  K. ', rating: '4.5', date: '' }, today);
	assert.deepEqual(errors, {});
	assert.deepEqual(values, { review_text: 'Great job.\n\nWill book again.', author_title: 'Sarah K.', rating: 4.5, day: today });
});

test('reviews: each field explains what is wrong', () => {
	const { errors } = cleanReview({ text: ' ', author: '', rating: '4.2', date: '2026-12-15' }, today);
	assert.equal(errors.text, 'Paste what the customer wrote.');
	assert.equal(errors.author, 'Add who wrote it, e.g. Sarah K.');
	assert.equal(errors.rating, 'Choose a rating from 1 to 5.');
	assert.equal(errors.date, "Use a date that isn't in the future.");
	assert.ok(cleanReview({ text: 'x', author: 'a', rating: 0 }, today).errors.rating);
	assert.ok(cleanReview({ text: 'x', author: 'a', rating: 5.5 }, today).errors.rating);
	assert.ok(cleanReview({ text: 'x'.repeat(4001), author: 'a', rating: 5 }, today).errors.text);
	assert.ok(cleanReview({ text: 'x', author: 'a', rating: 5, date: '14/12/2026' }, today).errors.date);
});

test('reviews: the stored day reads back the same in New Zealand', () => {
	assert.equal(reviewDay(reviewTimestamp('2026-07-01')), '2026-07-01');
	assert.equal(reviewDay(reviewTimestamp('2026-12-14')), '2026-12-14');
});

test('reviews: totals average to one decimal', () => {
	assert.deepEqual(reviewTotals([]), { review_count: 0, rating_ave: 0 });
	assert.deepEqual(reviewTotals([{ rating: 4.5 }, { rating: 3 }]), { review_count: 2, rating_ave: 3.8 });
	assert.deepEqual(reviewTotals([{ rating: 4.5 }, { rating: 5 }]), { review_count: 2, rating_ave: 4.8 });
	assert.deepEqual(reviewTotals([{ rating: '4.0' }, { rating: null }]), { review_count: 2, rating_ave: 4 });
});
