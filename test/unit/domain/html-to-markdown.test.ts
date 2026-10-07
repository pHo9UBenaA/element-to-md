import { describe, expect, it } from 'vitest';
import { convertHtmlToMarkdown } from '../../../src/domain/html-to-markdown';

describe('convertHtmlToMarkdown', () => {
	it('converts a paragraph to plain text', () => {
		expect(convertHtmlToMarkdown('<p>Hello</p>')).toBe('Hello');
	});

	describe('headings', () => {
		it('converts h1 to atx heading', () => {
			expect(convertHtmlToMarkdown('<h1>Title</h1>')).toBe('# Title');
		});

		it('converts h2 to atx heading', () => {
			expect(convertHtmlToMarkdown('<h2>Subtitle</h2>')).toBe('## Subtitle');
		});

		it('converts h3 to atx heading', () => {
			expect(convertHtmlToMarkdown('<h3>Section</h3>')).toBe('### Section');
		});

		it('converts h4 to atx heading', () => {
			expect(convertHtmlToMarkdown('<h4>Sub</h4>')).toBe('#### Sub');
		});

		it('converts h5 to atx heading', () => {
			expect(convertHtmlToMarkdown('<h5>Deep</h5>')).toBe('##### Deep');
		});

		it('converts h6 to atx heading', () => {
			expect(convertHtmlToMarkdown('<h6>Deepest</h6>')).toBe('###### Deepest');
		});
	});

	describe('inline formatting', () => {
		it('converts strong to bold', () => {
			expect(convertHtmlToMarkdown('<strong>bold</strong>')).toBe('**bold**');
		});

		it('converts em to italic', () => {
			expect(convertHtmlToMarkdown('<em>italic</em>')).toBe('_italic_');
		});

		it('converts inline code', () => {
			expect(convertHtmlToMarkdown('<code>const x = 1</code>')).toBe('`const x = 1`');
		});
	});

	describe('links and images', () => {
		it('converts anchor to markdown link', () => {
			expect(convertHtmlToMarkdown('<a href="https://example.com">Example</a>')).toBe(
				'[Example](https://example.com)'
			);
		});

		it('converts image to markdown image', () => {
			expect(convertHtmlToMarkdown('<img src="photo.png" alt="A photo">')).toBe(
				'![A photo](photo.png)'
			);
		});
	});

	describe('lists', () => {
		it('converts unordered list', () => {
			const html = '<ul><li>One</li><li>Two</li></ul>';
			expect(convertHtmlToMarkdown(html)).toBe('-   One\n-   Two');
		});

		it('converts ordered list', () => {
			const html = '<ol><li>First</li><li>Second</li></ol>';
			expect(convertHtmlToMarkdown(html)).toBe('1.  First\n2.  Second');
		});
	});

	describe('code blocks', () => {
		it('converts pre+code to fenced code block', () => {
			const html = '<pre><code>console.log("hello")</code></pre>';
			expect(convertHtmlToMarkdown(html)).toBe('```\nconsole.log("hello")\n```');
		});
	});

	describe('blockquote', () => {
		it('converts blockquote', () => {
			expect(convertHtmlToMarkdown('<blockquote>Quote text</blockquote>')).toBe(
				'> Quote text'
			);
		});
	});

	describe('GFM extensions', () => {
		it('converts table to markdown table', () => {
			const html =
				'<table><thead><tr><th>Name</th><th>Age</th></tr></thead><tbody><tr><td>Alice</td><td>30</td></tr></tbody></table>';

			const markdown = convertHtmlToMarkdown(html);

			expect(markdown).toContain('| Name | Age |');
			expect(markdown).toContain('| Alice | 30 |');
		});

		it('converts strikethrough', () => {
			expect(convertHtmlToMarkdown('<del>removed</del>')).toBe('~removed~');
		});
	});

	describe('edge cases', () => {
		it('returns empty string for empty input', () => {
			expect(convertHtmlToMarkdown('')).toBe('');
		});

		it('handles whitespace-only input', () => {
			expect(convertHtmlToMarkdown('   ')).toBe('');
		});
	});

	describe('complex content', () => {
		it('converts mixed content with heading, paragraph, and list', () => {
			const html = '<h2>Title</h2><p>Some text.</p><ul><li>Item A</li><li>Item B</li></ul>';

			const markdown = convertHtmlToMarkdown(html);

			expect(markdown).toContain('## Title');
			expect(markdown).toContain('Some text.');
			expect(markdown).toContain('-   Item A');
			expect(markdown).toContain('-   Item B');
		});
	});
});
