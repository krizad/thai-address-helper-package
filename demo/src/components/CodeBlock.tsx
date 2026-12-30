export const CodeBlock = ({ code, language = 'typescript' }: { code: string, language?: string }) => {
  return (
    <div style={{ position: 'relative' }}>
      <div style={{ position: 'absolute', top: '0.5rem', right: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'Fira Code', opacity: 0.7 }}>
        {language}
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
};
