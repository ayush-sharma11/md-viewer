import { useEffect, useId, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkGemoji from 'remark-gemoji';
import remarkFrontmatter from 'remark-frontmatter';
import { remarkDefinitionList, defListHastHandlers } from 'remark-definition-list';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import rehypeSlug from 'rehype-slug';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';
import { rehypeGithubAlerts } from 'rehype-github-alerts';

function Mermaid({ code }) {
  const id = 'm' + useId().replace(/\W/g, '');
  const [svg, setSvg] = useState('');
  useEffect(() => {
    let live = true;
    setSvg('');
    import('mermaid')
      .then(async ({ default: mermaid }) => {
        mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: 'neutral' });
        const result = await mermaid.render(id, code);
        if (live) setSvg(result.svg);
      })
      .catch(() => live && setSvg('<p>Invalid Mermaid diagram</p>'));
    return () => { live = false; };
  }, [code, id]);
  return <div dangerouslySetInnerHTML={{ __html: svg }} />;
}

const base = {
  pre({ node, children, ...props }) {
    const code = node.children[0];
    if (code?.properties?.className?.includes('language-mermaid'))
      return <Mermaid code={code.children[0]?.value ?? ''} />;
    return <pre {...props}>{children}</pre>;
  },
};

// Match a relative path such as ./img/a%20b.png to a selected file by its name
function localSrc(src = '', images) {
  if (/^([a-z]+:|\/\/)/i.test(src)) return src;
  let name = src.split(/[?#]/)[0].split('/').pop();
  try { name = decodeURIComponent(name); } catch {}
  return images[name] ?? src;
}

export default function Markdown({ text, images = {} }) {
  const components = {
    ...base,
    img: ({ node, src, ...props }) => <img {...props} src={localSrc(src, images)} />,
  };

  return (
    <ReactMarkdown
      remarkPlugins={[remarkFrontmatter, remarkGfm, remarkMath, remarkGemoji, remarkDefinitionList]}
      remarkRehypeOptions={{ allowDangerousHtml: true, handlers: defListHastHandlers }}
      // sanitize comes before the plugins that add their own markup
      rehypePlugins={[
        rehypeRaw,
        [rehypeSanitize, { ...defaultSchema, clobberPrefix: '' }],
        rehypeSlug,
        rehypeKatex,
        rehypeHighlight,
        rehypeGithubAlerts,
      ]}
      components={components}
    >
      {text}
    </ReactMarkdown>
  );
}