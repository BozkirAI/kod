import React, { useRef } from 'react';

interface CodeEditorProps {
  value: string;
  onChange: (next: string) => void;
  languageLabel: string;
  placeholder?: string;
  ariaLabel: string;
  onRun?: () => void;
  onRunTests?: () => void;
  errorLine?: number;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  onChange,
  languageLabel,
  placeholder,
  ariaLabel,
  onRun,
  onRunTests,
  errorLine
}) => {
  const gutterRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const lineCount = Math.max(1, value.split('\n').length);

  const handleScroll = () => {
    if (gutterRef.current && textareaRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (e.shiftKey && onRunTests) onRunTests();
      else if (onRun) onRun();
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const indent = languageLabel === 'Python' ? '    ' : '  ';
      if (e.shiftKey) {
        const lineStart = value.lastIndexOf('\n', start - 1) + 1;
        const linePrefix = value.slice(lineStart, start);
        const removeCount = linePrefix.startsWith(indent) ? indent.length : linePrefix.startsWith('  ') ? 2 : 0;
        if (removeCount > 0) {
          const next = value.slice(0, lineStart) + value.slice(lineStart + removeCount);
          onChange(next);
          requestAnimationFrame(() => {
            el.selectionStart = Math.max(lineStart, start - removeCount);
            el.selectionEnd = Math.max(lineStart, end - removeCount);
          });
        }
      } else {
        const next = value.slice(0, start) + indent + value.slice(end);
        onChange(next);
        requestAnimationFrame(() => {
          el.selectionStart = el.selectionEnd = start + indent.length;
        });
      }
      return;
    }

    if (e.key === 'Enter') {
      const start = el.selectionStart;
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      const currentLine = value.slice(lineStart, start);
      const match = /^(\s*)/.exec(currentLine);
      let nextIndent = match ? match[1] : '';
      if (currentLine.trimEnd().endsWith(':') || currentLine.trimEnd().endsWith('{')) {
        nextIndent += languageLabel === 'Python' ? '    ' : '  ';
      }
      if (nextIndent) {
        e.preventDefault();
        const end = el.selectionEnd;
        const next = value.slice(0, start) + '\n' + nextIndent + value.slice(end);
        onChange(next);
        requestAnimationFrame(() => {
          el.selectionStart = el.selectionEnd = start + 1 + nextIndent.length;
        });
      }
    }
  };

  return (
    <div className="editor-wrap">
      <div className="editor-gutter" ref={gutterRef} aria-hidden="true">
        {Array.from({ length: lineCount }, (_, idx) => {
          const num = idx + 1;
          const isErr = errorLine === num;
          return (
            <div
              key={num}
              style={
                isErr
                  ? {
                      background: 'var(--err-bg)',
                      color: 'var(--err-ink)',
                      fontWeight: 700,
                      paddingRight: '4px'
                    }
                  : { paddingRight: '4px' }
              }
            >
              {num}
            </div>
          );
        })}
      </div>
      <textarea
        ref={textareaRef}
        className="editor-textarea"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onScroll={handleScroll}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-label={ariaLabel}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
      />
    </div>
  );
};
