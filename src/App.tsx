import { useState } from 'react';
import MarkdownInputPanel from './components/MarkdownInputPanel';
import MarkdownPreview from './components/MarkdownPreview';
import { sampleMarkdown } from './lib/sampleMarkdown';

export default function App() {
  const [source, setSource] = useState(sampleMarkdown);

  return (
    <main className="app-shell">
      <MarkdownInputPanel source={source} onChange={setSource} />
      <MarkdownPreview source={source} />
    </main>
  );
}
