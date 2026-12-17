/**
 * Markdown as plain text, for snippets, meta descriptions and structured data.
 * No library: it only removes the syntax people use in "About the business".
 */
export function markdownText(src = '') {
	return String(src ?? '')
		.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1') // images
		.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // links keep their words
		.replace(/^[ \t]{0,3}#{1,6}[ \t]+/gm, '') // headings
		.replace(/^[ \t]{0,3}>[ \t]?/gm, '') // quotes
		.replace(/^[ \t]*(?:[-*+]|\d+[.)])[ \t]+/gm, '') // list markers
		.replace(/\*\*(.+?)\*\*/g, '$1') // bold
		.replace(/(^|[^\w])__(.+?)__(?!\w)/g, '$1$2')
		.replace(/\*(?=\S)(.+?)(?<=\S)\*/g, '$1') // italic
		.replace(/(^|[^\w])_(?=\S)(.+?)(?<=\S)_(?!\w)/g, '$1$2') // italic, not inside words
		.replace(/`([^`]+)`/g, '$1')
		.replace(/[ \t]+\n/g, '\n')
		.replace(/\n{3,}/g, '\n\n')
		.trim();
}
