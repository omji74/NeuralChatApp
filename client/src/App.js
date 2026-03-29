import { useState, useRef, useEffect, useCallback } from "react";
import ReactMarkdown from "https://esm.sh/react-markdown@9";
import { Prism as SyntaxHighlighter } from "https://esm.sh/react-syntax-highlighter@15";
import { oneDark, oneLight } from "https://esm.sh/react-syntax-highlighter@15/dist/esm/styles/prism";

/* ─── FONTS ─── */
const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Geist+Mono:wght@300;400;500&family=Geist:wght@300;400;500;600&display=swap');`;

/* ─── CSS ─── */
const CSS = `
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
:root {
  --r: 12px; --r-sm: 7px;
  --font: 'Geist', system-ui, sans-serif;
  --mono: 'Geist Mono', monospace;
  --serif: 'Instrument Serif', serif;
  --ease: 0.2s cubic-bezier(.4,0,.2,1);
}
[data-theme="dark"] {
  --bg: #0d0d10; --sidebar: #0a0a0d; --surface: #17171c; --surface2: #1d1d24;
  --border: #272730; --border-hi: #5865f2;
  --text: #eeeef3; --muted: #8888a0; --dim: #44445a;
  --accent: #5865f2; --glow: rgba(88,101,242,.16);
  --user-bg: #1d1d28; --code-bg: #111116;
  --scroll: #272730; --send: #5865f2; --send-h: #4752c4;
  --sh: 0 4px 20px rgba(0,0,0,.5); --sh-sm: 0 2px 8px rgba(0,0,0,.3);
}
[data-theme="light"] {
  --bg: #f6f6f8; --sidebar: #ededf0; --surface: #fff; --surface2: #f1f1f4;
  --border: #e2e2e8; --border-hi: #5865f2;
  --text: #111118; --muted: #6868808; --dim: #aaaabb;
  --accent: #5865f2; --glow: rgba(88,101,242,.07);
  --user-bg: #eceffe; --code-bg: #f3f3f6;
  --scroll: #d8d8e2; --send: #5865f2; --send-h: #4752c4;
  --sh: 0 4px 20px rgba(0,0,0,.07); --sh-sm: 0 1px 6px rgba(0,0,0,.05);
}
html,body,#root{height:100%}
body{font-family:var(--font);background:var(--bg);color:var(--text);-webkit-font-smoothing:antialiased;transition:background .2s,color .2s}

/* LAYOUT */
.layout{display:flex;height:100vh;overflow:hidden}

/* SIDEBAR */
.sidebar{width:256px;background:var(--sidebar);border-right:1px solid var(--border);display:flex;flex-direction:column;flex-shrink:0;transition:background .2s,border-color .2s}
.sb-top{padding:18px 14px 14px;border-bottom:1px solid var(--border)}
.brand{display:flex;align-items:center;gap:9px;margin-bottom:14px}
.brand-ico{width:30px;height:30px;border-radius:8px;background:var(--accent);display:flex;align-items:center;justify-content:center;color:#fff;font-size:14px;font-weight:700;box-shadow:0 0 14px var(--glow);flex-shrink:0}
.brand-name{font-family:var(--serif);font-size:1.1rem;font-weight:400;color:var(--text)}
.new-btn{width:100%;display:flex;align-items:center;gap:7px;padding:8px 11px;border-radius:var(--r-sm);border:1.5px dashed var(--border);background:transparent;color:var(--muted);font-size:.8rem;font-family:var(--font);cursor:pointer;transition:all var(--ease)}
.new-btn:hover{border-color:var(--accent);color:var(--accent);background:var(--glow)}
.sb-history{flex:1;overflow-y:auto;padding:10px 6px;scrollbar-width:none}
.hist-label{font-size:.65rem;text-transform:uppercase;letter-spacing:.08em;color:var(--dim);padding:0 8px 6px;font-weight:600}
.hist-item{padding:7px 10px;border-radius:var(--r-sm);font-size:.79rem;color:var(--muted);cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:all var(--ease)}
.hist-item:hover{background:var(--surface2);color:var(--text)}
.sb-bottom{padding:12px 14px;border-top:1px solid var(--border);display:flex;align-items:center;justify-content:space-between}
.model-pill{display:flex;align-items:center;gap:6px;background:rgba(88,101,242,.1);color:#818cf8;border-radius:20px;padding:4px 10px;font-size:.7rem;font-family:var(--mono)}
.live-dot{width:6px;height:6px;border-radius:50%;background:#22c55e;box-shadow:0 0 6px #22c55e;animation:pulse 2s infinite}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}

/* TOPBAR */
.topbar{height:50px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;padding:0 18px;background:var(--bg);flex-shrink:0}
.topbar-title{font-family:var(--serif);font-size:.9rem;color:var(--muted);font-style:italic}
.tb-actions{display:flex;gap:6px}
.ico-btn{width:30px;height:30px;border-radius:7px;border:1px solid var(--border);background:transparent;color:var(--muted);font-size:13px;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all var(--ease)}
.ico-btn:hover{background:var(--surface2);border-color:var(--accent);color:var(--accent)}

/* MESSAGES */
.msgs{flex:1;overflow-y:auto;padding:28px 0;scrollbar-width:thin;scrollbar-color:var(--scroll) transparent}
.msgs::-webkit-scrollbar{width:4px}
.msgs::-webkit-scrollbar-thumb{background:var(--scroll);border-radius:2px}

/* EMPTY STATE */
.empty{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;animation:fi .4s ease}
@keyframes fi{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.empty-ico{width:60px;height:60px;border-radius:18px;background:var(--glow);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;font-size:26px}
.empty h2{font-family:var(--serif);font-size:1.55rem;font-weight:400;color:var(--text)}
.empty p{font-size:.83rem;color:var(--muted);max-width:320px;text-align:center}
.chips{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;max-width:460px;margin-top:6px}
.chip{padding:6px 13px;border-radius:20px;border:1px solid var(--border);background:var(--surface);color:var(--muted);font-size:.77rem;cursor:pointer;transition:all var(--ease)}
.chip:hover{border-color:var(--accent);color:var(--accent);background:var(--glow)}

/* MSG */
.mwrap{padding:0 0 1px;animation:mi .28s ease both}
@keyframes mi{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.mrow{max-width:760px;margin:0 auto;padding:14px 22px;display:flex;gap:13px;align-items:flex-start}
.mrow.user{flex-direction:row-reverse}
.mrow.user .mbody{align-items:flex-end}
.av{width:30px;height:30px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex-shrink:0}
.av.ai{background:var(--accent);color:#fff;box-shadow:0 0 12px var(--glow)}
.av.user{background:var(--surface2);border:1px solid var(--border);color:var(--muted)}
.mbody{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}
.mrole{font-size:.68rem;font-weight:600;text-transform:uppercase;letter-spacing:.07em;color:var(--dim);margin-bottom:2px}
.mrow.user .mrole{text-align:right}
.bubble{padding:12px 16px;border-radius:var(--r);font-size:.9rem;line-height:1.75;word-break:break-word}
.bubble.user{background:var(--user-bg);border:1px solid var(--border);border-top-right-radius:3px;color:var(--text)}
.bubble.ai{background:transparent;padding:3px 0;color:var(--text)}

/* PROSE */
.prose{font-family:var(--font);line-height:1.8;font-size:.9rem}
.prose p{margin-bottom:11px}
.prose p:last-child{margin-bottom:0}
.prose h1,.prose h2,.prose h3{font-family:var(--serif);font-weight:400;margin:18px 0 7px;line-height:1.3}
.prose h1{font-size:1.45rem}.prose h2{font-size:1.2rem}.prose h3{font-size:1.02rem}
.prose ul,.prose ol{margin:8px 0 11px 20px}
.prose li{margin-bottom:4px}
.prose strong{font-weight:600}
.prose em{font-style:italic;color:var(--muted)}
.prose blockquote{border-left:3px solid var(--accent);padding:7px 14px;margin:10px 0;background:var(--glow);border-radius:0 6px 6px 0;color:var(--muted);font-style:italic}
.prose a{color:var(--accent);text-underline-offset:2px}
.prose table{width:100%;border-collapse:collapse;margin:10px 0;font-size:.845rem}
.prose th,.prose td{padding:7px 11px;border:1px solid var(--border);text-align:left}
.prose th{background:var(--surface2);font-weight:600}
.prose code{font-family:var(--mono);font-size:.81em;background:var(--code-bg);border:1px solid var(--border);border-radius:4px;padding:1px 5px;color:#e879f9}

/* CODE BLOCK */
.cblock{margin:12px 0;border-radius:var(--r-sm);border:1px solid var(--border);overflow:hidden;box-shadow:var(--sh-sm)}
.chead{display:flex;align-items:center;justify-content:space-between;padding:6px 13px;background:var(--surface2);border-bottom:1px solid var(--border)}
.clang{font-family:var(--mono);font-size:.68rem;color:var(--dim);text-transform:uppercase;letter-spacing:.06em}
.cpbtn{font-size:.7rem;font-family:var(--font);background:transparent;border:1px solid var(--border);color:var(--muted);padding:2px 8px;border-radius:4px;cursor:pointer;transition:all var(--ease)}
.cpbtn:hover{border-color:var(--accent);color:var(--accent)}
.cpbtn.ok{color:#22c55e;border-color:#22c55e}
.cblock pre{margin:0!important;border-radius:0!important}

/* CURSOR & THINKING */
.cur{display:inline-block;width:2px;height:1.05em;background:var(--accent);margin-left:1px;vertical-align:text-bottom;border-radius:1px;animation:bl .7s step-end infinite}
@keyframes bl{0%,100%{opacity:1}50%{opacity:0}}
.dots{display:flex;align-items:center;gap:5px;padding:4px 0}
.dots span{width:7px;height:7px;border-radius:50%;background:var(--accent);opacity:.4;animation:bd 1.3s ease-in-out infinite}
.dots span:nth-child(2){animation-delay:.18s}
.dots span:nth-child(3){animation-delay:.36s}
@keyframes bd{0%,80%,100%{transform:scale(.55);opacity:.25}40%{transform:scale(1);opacity:1}}

/* MSG ACTIONS */
.macts{display:flex;gap:5px;margin-top:5px;opacity:0;transition:opacity .18s}
.mwrap:hover .macts{opacity:1}
.act{font-size:.7rem;padding:2px 8px;border-radius:4px;border:1px solid var(--border);background:transparent;color:var(--dim);cursor:pointer;font-family:var(--font);transition:all var(--ease);display:flex;align-items:center;gap:3px}
.act:hover{background:var(--surface2);color:var(--muted);border-color:var(--muted)}

/* INPUT */
.izone{padding:14px 18px 18px;border-top:1px solid var(--border);background:var(--bg);flex-shrink:0}
.icontainer{max-width:760px;margin:0 auto}
.ibox{display:flex;align-items:flex-end;gap:9px;background:var(--surface);border:1.5px solid var(--border);border-radius:var(--r);padding:11px 11px 11px 15px;transition:border-color .18s,box-shadow .18s;box-shadow:var(--sh-sm)}
.ibox:focus-within{border-color:var(--border-hi);box-shadow:0 0 0 3px var(--glow)}
.ibox textarea{flex:1;background:transparent;border:none;outline:none;resize:none;color:var(--text);font-family:var(--font);font-size:.89rem;line-height:1.6;min-height:22px;max-height:180px}
.ibox textarea::placeholder{color:var(--dim)}
.sbtn{width:36px;height:36px;border-radius:9px;border:none;background:var(--send);color:#fff;font-size:16px;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:background .14s,transform .1s,box-shadow .14s;box-shadow:0 2px 10px rgba(88,101,242,.3)}
.sbtn:hover:not(:disabled){background:var(--send-h);transform:scale(1.06);box-shadow:0 4px 16px rgba(88,101,242,.45)}
.sbtn:active:not(:disabled){transform:scale(.94)}
.sbtn:disabled{opacity:.3;cursor:not-allowed;box-shadow:none}
.hint{text-align:center;font-size:.68rem;color:var(--dim);margin-top:7px;font-family:var(--mono)}

/* STOP */
.stopbtn{display:flex;align-items:center;gap:6px;margin:0 auto 10px;padding:6px 14px;border-radius:20px;border:1px solid var(--border);background:var(--surface);color:var(--muted);font-size:.77rem;cursor:pointer;font-family:var(--font);transition:all var(--ease)}
.stopbtn:hover{border-color:#ef4444;color:#ef4444;background:rgba(239,68,68,.05)}

/* THEME TOGGLE */
.tgl{width:30px;height:30px;border-radius:7px;border:1px solid var(--border);background:transparent;color:var(--muted);font-size:14px;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all var(--ease)}
.tgl:hover{border-color:var(--accent);color:var(--accent);background:var(--glow)}

@media(max-width:680px){.sidebar{display:none}.mrow{padding:10px 12px}}
`;

/* ─── CODE BLOCK ─── */
function CodeBlock({ language, children, isDark }) {
  const [copied, setCopied] = useState(false);
  const code = String(children).replace(/\n$/, "");
  const copy = () => { navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  return (
    <div className="cblock">
      <div className="chead">
        <span className="clang">{language || "code"}</span>
        <button className={`cpbtn${copied?" ok":""}`} onClick={copy}>{copied?"✓ copied":"copy"}</button>
      </div>
      <SyntaxHighlighter language={language||"text"} style={isDark?oneDark:oneLight}
        customStyle={{margin:0,borderRadius:0,fontSize:"0.83rem",padding:"13px 15px"}} wrapLongLines>
        {code}
      </SyntaxHighlighter>
    </div>
  );
}

/* ─── MARKDOWN ─── */
function Prose({ content, streaming, isDark }) {
  return (
    <div className="prose">
      <ReactMarkdown components={{
        code({ inline, className, children }) {
          const lang = /language-(\w+)/.exec(className||"")?.[1];
          return !inline && lang
            ? <CodeBlock language={lang} isDark={isDark}>{children}</CodeBlock>
            : <code className={className}>{children}</code>;
        },
        pre({ children }) { return <>{children}</>; },
      }}>
        {content}
      </ReactMarkdown>
      {streaming && <span className="cur" />}
    </div>
  );
}

const SUGG = [
  "Explain async/await in JS",
  "Write a Python binary search",
  "What is a closure?",
  "Compare REST vs GraphQL",
];

const HIST = ["React hooks deep dive", "Node.js streams guide", "Python async patterns"];

/* ─── APP ─── */
export default function App() {
  const [theme, setTheme] = useState("dark");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const endRef = useRef(null);
  const taRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const resize = e => { e.target.style.height = "auto"; e.target.style.height = Math.min(e.target.scrollHeight, 180) + "px"; };

  const send = useCallback(async (prompt) => {
    const text = (prompt || input).trim();
    if (!text || streaming) return;
    setMessages(p => [...p, { role:"user", content:text }, { role:"ai", content:"", streaming:true }]);
    setInput(""); setStreaming(true);
    if (taRef.current) taRef.current.style.height = "auto";
    const ctrl = new AbortController(); abortRef.current = ctrl;
    try {
      const res = await fetch("http://localhost:4000/chat", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ prompt: text }), signal: ctrl.signal,
      });
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const reader = res.body.getReader(); const dec = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read(); if (done) break;
        const chunk = dec.decode(value, { stream:true });
        setMessages(p => { const c=[...p]; const l=c[c.length-1]; if(l?.role==="ai") c[c.length-1]={...l,content:l.content+chunk}; return c; });
      }
    } catch(e) {
      if (e.name==="AbortError") return;
      setMessages(p => { const c=[...p]; const l=c[c.length-1]; if(l?.role==="ai") c[c.length-1]={...l,content:`**Error:** ${e.message}`}; return c; });
    } finally {
      setMessages(p => { const c=[...p]; const l=c[c.length-1]; if(l?.role==="ai") c[c.length-1]={...l,streaming:false}; return c; });
      setStreaming(false);
    }
  }, [input, streaming]);

  const stop = () => {
    abortRef.current?.abort();
    setMessages(p => { const c=[...p]; const l=c[c.length-1]; if(l?.role==="ai") c[c.length-1]={...l,streaming:false}; return c; });
    setStreaming(false);
  };

  const toggleTheme = () => setTheme(t => t==="dark"?"light":"dark");

  return (
    <>
      <style>{FONTS}{CSS}</style>
      <div data-theme={theme} className="layout">

        {/* SIDEBAR */}
        <aside className="sidebar">
          <div className="sb-top">
            <div className="brand">
              <div className="brand-ico">N</div>
              <span className="brand-name">NeuralChat</span>
            </div>
            <button className="new-btn" onClick={() => setMessages([])}>＋ &nbsp;New conversation</button>
          </div>
          <div className="sb-history">
            <div className="hist-label">Recent</div>
            {HIST.map((h,i) => <div key={i} className="hist-item">{h}</div>)}
          </div>
          <div className="sb-bottom">
            <div className="model-pill"><span className="live-dot"/>gpt-oss:120b</div>
            <button className="tgl" onClick={toggleTheme}>{theme==="dark"?"☀️":"🌙"}</button>
          </div>
        </aside>

        {/* MAIN */}
        <main style={{flex:1,display:"flex",flexDirection:"column",minWidth:0,background:"var(--bg)"}}>
          <div className="topbar">
            <span className="topbar-title">New conversation</span>
            <div className="tb-actions">
              <button className="ico-btn" onClick={() => setMessages([])}>🗑</button>
              <button className="tgl" onClick={toggleTheme}>{theme==="dark"?"☀️":"🌙"}</button>
            </div>
          </div>

          <div className="msgs">
            {messages.length === 0 ? (
              <div className="empty">
                <div className="empty-ico">✦</div>
                <h2>How can I help?</h2>
                <p>Ask me anything — code, concepts, explanations, or ideas.</p>
                <div className="chips">
                  {SUGG.map((s,i) => <button key={i} className="chip" onClick={() => send(s)}>{s}</button>)}
                </div>
              </div>
            ) : messages.map((msg, i) => (
              <div key={i} className="mwrap">
                <div className={`mrow ${msg.role}`}>
                  <div className={`av ${msg.role}`}>{msg.role==="ai"?"AI":"U"}</div>
                  <div className="mbody">
                    <div className="mrole">{msg.role==="ai"?"Assistant":"You"}</div>
                    <div className={`bubble ${msg.role}`}>
                      {msg.role==="ai" ? (
                        msg.content===""&&msg.streaming
                          ? <div className="dots"><span/><span/><span/></div>
                          : <Prose content={msg.content} streaming={msg.streaming} isDark={theme==="dark"}/>
                      ) : msg.content}
                    </div>
                    {msg.role==="ai" && !msg.streaming && msg.content && (
                      <div className="macts">
                        <button className="act" onClick={() => navigator.clipboard.writeText(msg.content)}>📋 Copy</button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            <div ref={endRef}/>
          </div>

          {streaming && <button className="stopbtn" onClick={stop}>⏹ Stop generating</button>}

          <div className="izone">
            <div className="icontainer">
              <div className="ibox">
                <textarea ref={taRef} value={input}
                  onChange={e => { setInput(e.target.value); resize(e); }}
                  onKeyDown={e => { if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();} }}
                  placeholder="Message NeuralChat…" rows={1} disabled={streaming}/>
                <button className="sbtn" onClick={() => send()} disabled={!input.trim()||streaming}>↑</button>
              </div>
              <p className="hint">↵ send · shift+↵ new line</p>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}