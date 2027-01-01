import Editor from '@monaco-editor/react';
import { useTheme } from '../context/ThemeContext.jsx';

export function CodeBlock({
  code,
  language = 'javascript',
  height,
  label = 'script.js',
  blockCopy = false,
}) {
  const { theme } = useTheme();
  const lineCount = Math.max(3, (code || '').split('\n').length);
  const computedHeight = height || Math.min(340, Math.max(108, lineCount * 22 + 26));

  return (
    <div
      className="code-frame"
      onCopy={(e) => {
        if (blockCopy) e.preventDefault();
      }}
    >
      <div className="code-frame-bar">
        <span>{label}</span>
        <span>Monaco · {language}</span>
      </div>
      <Editor
        height={`${computedHeight}px`}
        language={language}
        value={code}
        theme={theme === 'dark' ? 'vs-dark' : 'vs'}
        loading={
          <pre
            className="mono"
            style={{
              margin: 0,
              padding: '14px 16px',
              fontSize: '0.88rem',
              overflowX: 'auto',
              background: 'var(--surface-elevated)',
            }}
          >
            {code}
          </pre>
        }
        options={{
          readOnly: true,
          domReadOnly: true,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          fontSize: 14,
          fontFamily: "'JetBrains Mono', 'Cascadia Code', monospace",
          lineNumbersMinChars: 3,
          folding: false,
          renderLineHighlight: 'none',
          contextmenu: false,
          wordWrap: 'on',
          padding: { top: 12, bottom: 12 },
          overviewRulerBorder: false,
          overviewRulerLanes: 0,
          scrollbar: {
            verticalScrollbarSize: 6,
            horizontalScrollbarSize: 6,
          },
        }}
      />
    </div>
  );
}
