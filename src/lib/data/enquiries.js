/**
 * How often the customer needs cleaning, asked on the contact (enquiry) form.
 * `value` is what gets stored once enquiries are saved; `label` is shown.
 */
export const FREQUENCY_QUESTION = {
	key: 'frequency',
	question: 'How often do you need cleaning?',
	options: [
		{ value: 'once', label: 'Just this once' },
		{ value: 'few', label: 'A few times' },
		{ value: 'regular', label: 'Regularly (weekly or fortnightly)' }
	]
};

export const ENQUIRY_LIMITS = {
	title: 80,
	intro: 300,
	descriptionMin: 20,
	descriptionMax: 2000,
	photos: 6,
	photoBytes: 10 * 1024 * 1024
};
