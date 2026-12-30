import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import Markdown from './Markdown.jsx';
import './style.css';

function App() {
  const [text, setText] = useState(null);
  const [name, setName] = useState('');
  const [images, setImages] = useState({});
  const [dragging, setDragging] = useState(false);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch {}
    setTheme(next);
  };
  const themeButton = (
    <button className="theme" onClick={toggleTheme}>
        {theme === 'dark' ? 'Light' : 'Dark'} theme
    </button>
  );

  const open = async (list) => {
    const files = [...list];
    const doc = files.find((f) => /\.(md|markdown)$/i.test(f.name));
    const pics = files.filter((f) => f.type.startsWith('image/'));
    const replace = doc && text !== null;
    if (doc) {
      document.title = doc.name;
      setName(doc.name);
      setText(await doc.text());
    }
    setImages((old) => {
      if (replace) Object.values(old).forEach(URL.revokeObjectURL);
      return {
        ...(replace ? {} : old),
        ...Object.fromEntries(pics.map((f) => [f.name, URL.createObjectURL(f)])),
      };
    });
  };

  const picker = (label) => (
    <label className="button">
      {label}
      <input
        type="file"
        multiple
        accept=".md,.markdown,image/*"
        className="visually-hidden"
        onChange={(e) => { open(e.target.files); e.target.value = ''; }}
      />
    </label>
  );

  const count = Object.keys(images).length;

  return (
    <div
      className={dragging ? 'page dragging' : 'page'}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false); }}
      onDrop={(e) => { e.preventDefault(); setDragging(false); open(e.dataTransfer.files); }}
    >
      {text === null ? (
        <main className="landing">
          <div className="corner">{themeButton}</div>
          <h1><span aria-hidden="true"># </span>Markdown viewer</h1>
          <p>Drop a .md file here, along with any images it uses.</p>
          {picker('Choose files')}
          <p className="note">
            {count
              ? `Images added: ${count}. Now add the .md file.`
              : 'Your files stay in this browser and are never uploaded.'}
          </p>
        </main>
      ) : (
        <>
          <header>
            <strong>{name}</strong>
            <div className="actions">{themeButton}{picker('Open files')}</div>
          </header>
          <main className="markdown-body">
            <Markdown text={text} images={images} />
          </main>
        </>
      )}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);