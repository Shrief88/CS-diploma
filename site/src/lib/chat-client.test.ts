import { describe, expect, it } from 'vitest';
import { buildExternalFallbackPrompt, detectTextDir, parseSseChunk, renderChatMarkdown, safeHref } from './chat-client';

describe('renderChatMarkdown', () => {
  it('escapes HTML everywhere', () => {
    const html = renderChatMarkdown('<img src=x onerror=alert(1)> **<b>x</b>** `<script>`');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('<b>');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(html).toContain('<strong>&lt;b&gt;x&lt;/b&gt;</strong>');
    expect(html).toContain('<code dir="ltr">&lt;script&gt;</code>');
  });

  it('renders fenced code left-to-right and untouched, also while still streaming', () => {
    const html = renderChatMarkdown('Look:\n\n```cpp\nint* p = &x; // **not bold**\n```\n\nDone.');
    expect(html).toContain('<pre dir="ltr" data-lang="cpp"><code>int* p = &amp;x; // **not bold**</code></pre>');
    expect(html).toContain('<p>Done.</p>');
    expect(renderChatMarkdown('```cpp\nint x')).toBe('<pre dir="ltr" data-lang="cpp"><code>int x</code></pre>');
  });

  it('renders bullet and numbered lists', () => {
    expect(renderChatMarkdown('- one\n- **two**')).toBe('<ul><li>one</li><li><strong>two</strong></li></ul>');
    expect(renderChatMarkdown('1. a\n2. b')).toBe('<ol><li>a</li><li>b</li></ol>');
  });

  it('keeps only #anchor and same-site links', () => {
    expect(renderChatMarkdown('[Section 3](#3-address-of)')).toBe('<p><a href="#3-address-of">Section 3</a></p>');
    expect(renderChatMarkdown('[PS](/cs505/lectures/1/problem-solving/#q1)')).toContain(
      '<a href="/cs505/lectures/1/problem-solving/#q1">',
    );
    for (const bad of ['javascript:alert(1)', 'https://evil.example', '//evil.example', 'data:text/html,x']) {
      const html = renderChatMarkdown(`[x](${bad})`);
      expect(html).not.toContain('<a');
    }
  });

  it('turns headings into bold lines', () => {
    expect(renderChatMarkdown('### Key idea')).toBe('<p><strong>Key idea</strong></p>');
  });
});

describe('safeHref', () => {
  it('accepts anchors and site paths only', () => {
    expect(safeHref('#a')).toBe('#a');
    expect(safeHref('/x/')).toBe('/x/');
    expect(safeHref('//x')).toBeNull();
    expect(safeHref('/x" onclick="y')).toBeNull();
    expect(safeHref('JaVaScRiPt:alert(1)')).toBeNull();
  });
});

describe('detectTextDir', () => {
  it('reads Egyptian Arabic as rtl, even with English terms and code', () => {
    expect(detectTextDir('الـ pointer بيشاور على object تاني\n```cpp\nint* p = &x;\n```')).toBe('rtl');
  });
  it('reads English as ltr, even with one Arabic word', () => {
    expect(detectTextDir('A pointer stores an address (عنوان) of another object.')).toBe('ltr');
    expect(detectTextDir('')).toBe('ltr');
  });
});

describe('parseSseChunk', () => {
  it('parses complete events and keeps the rest across chunk boundaries', () => {
    const a = parseSseChunk('event: meta\ndata: {"provider":"groq"}\n\nevent: delta\ndata: {"te');
    expect(a.events).toEqual([{ event: 'meta', data: { provider: 'groq' } }]);
    const b = parseSseChunk(a.rest + 'xt":"Hi"}\n\n: comment\n\nevent: done\r\ndata: {}\r\n\r\n');
    expect(b.events).toEqual([
      { event: 'delta', data: { text: 'Hi' } },
      { event: 'done', data: {} },
    ]);
    expect(b.rest).toBe('');
  });
  it('defaults to message events and keeps non-JSON data as text', () => {
    expect(parseSseChunk('data: hello\n\n').events).toEqual([{ event: 'message', data: 'hello' }]);
  });
});

describe('buildExternalFallbackPrompt', () => {
  it('includes the lecture, question, history and excerpts, within the cap', () => {
    const prompt = buildExternalFallbackPrompt({
      course: 'CS505',
      courseTitle: 'Data Structures',
      lecture: 1,
      title: 'Pointers',
      question: 'What is a dangling pointer?',
      history: [
        { role: 'user', content: 'What is a pointer?' },
        { role: 'assistant', content: 'An object holding an address.' },
      ],
      excerpts: [
        { heading: '4. Null, valid and dangling pointers', text: 'A dangling pointer...' },
        { heading: 'Other', text: 'z'.repeat(500) },
      ],
      maxChars: 100,
    });
    expect(prompt).toContain('CS505 (Data Structures), Lecture 1: Pointers');
    expect(prompt).toContain('My question: What is a dangling pointer?');
    expect(prompt).toContain('Me: What is a pointer?');
    expect(prompt).toContain('Tutor: An object holding an address.');
    expect(prompt).toContain('## 4. Null, valid and dangling pointers');
    expect(prompt).not.toContain('z'.repeat(100));
  });
  it('asks for Egyptian Arabic when the student wrote in Arabic', () => {
    const prompt = buildExternalFallbackPrompt({
      course: 'CS505',
      lecture: 1,
      title: 'Pointers',
      question: 'يعني ايه pointer؟',
      excerpts: [],
      lang: 'ar',
    });
    expect(prompt).toContain('Egyptian Arabic');
  });
});
