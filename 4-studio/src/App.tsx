import { useRef, useState } from 'react';
import { AudioLines, Check, Clipboard, Flower2, LoaderCircle, Mic2, Sparkles, UploadCloud, X } from 'lucide-react';

type Tier = 'Basic' | 'Personal' | 'Signature';

export default function App() {
  const [tier, setTier] = useState<Tier>('Personal');
  const [clientText, setClientText] = useState('');
  const [audio, setAudio] = useState<File | null>(null);
  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const generate = async () => {
    if (!clientText.trim() && !audio) { setError('Add the client message or a voice note first.'); return; }
    setBusy(true); setError(''); setPrompt(''); setCopied(false);
    try {
      let audioBase64: string | undefined;
      if (audio) {
        if (audio.size > 3 * 1024 * 1024) throw new Error('For this first version, voice notes must be 4 MB or smaller.');
        audioBase64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
          reader.onerror = () => reject(new Error('Could not read the audio file.'));
          reader.readAsDataURL(audio);
        });
      }
      const response = await fetch('/api/generate-prompt', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier, clientText, audioBase64, mimeType: audio?.type }),
      });
      const rawResponse = await response.text();
      let data: { prompt?: string; error?: string };
      try {
        data = JSON.parse(rawResponse);
      } catch {
        const detail = rawResponse.trim().replace(/\\s+/g, ' ').slice(0, 240);
        throw new Error(`The server returned an unreadable response (HTTP ${response.status}). ${detail || 'No response body was provided.'}`);
      }
      if (!response.ok) throw new Error(data.error || `Prompt generation failed (HTTP ${response.status}).`);
      if (typeof data.prompt !== 'string' || !data.prompt.trim()) throw new Error('The server response did not contain a generated prompt.');
      setPrompt(data.prompt);
    } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong.'); }
    finally { setBusy(false); }
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(prompt); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }
    catch { setError('Clipboard access failed. Select and copy the generated text manually.'); }
  };

  return <div className="page">
    <header className="topbar"><a className="brand" href="/"><span className="brand-mark">L.</span><span>CURATED <b>LUMIÈRE</b><small>Little moments. Beautifully remembered.</small></span></a><span className="studio-tag"><Sparkles size={14}/> INTERNAL STUDIO</span></header>
    <main>
      <section className="intro"><div className="eyebrow"><Flower2 size={15}/> THE CREATIVE WORKSPACE</div><h1>From their words<br/><em>to your next creation.</em></h1><p>Bring in the client's request. Choose the experience. Let Gemini shape the development prompt.</p></section>
      <section className="tier-section"><div className="section-label"><span>01</span> CHOOSE A TIER</div><div className="tiers">
        {(['Basic','Personal','Signature'] as Tier[]).map((item, i) => <button key={item} className={tier === item ? 'tier active' : 'tier'} onClick={() => setTier(item)}><span className="tier-number">0{i+1}</span><strong>Lumière {item}</strong><span className="tier-choice">{tier === item ? 'Selected' : 'Select tier'}</span></button>)}
      </div></section>
      <section className="workspace">
        <article className="panel input-panel"><div className="panel-heading"><div><span className="section-label"><span>02</span> CLIENT REQUEST</span><h2>What did they tell you?</h2></div><span className="input-icon"><AudioLines size={19}/></span></div>
          <p className="hint">Paste a conversation, a rough description, or add a voice note. No need to organise the details.</p>
          <textarea value={clientText} onChange={e => setClientText(e.target.value)} placeholder={'Paste the client’s WhatsApp message or describe what they asked for…'} />
          <div className="input-footer"><span>Natural, unstructured input is welcome.</span><span>{clientText.length} characters</span></div>
          <div className="or"><span>OR ADD A VOICE NOTE</span></div>
          <input ref={fileRef} type="file" accept="audio/*" hidden onChange={e => setAudio(e.target.files?.[0] || null)}/>
          {audio ? <div className="file-chip"><Mic2 size={16}/><span>{audio.name}</span><button onClick={() => {setAudio(null); if(fileRef.current) fileRef.current.value='';}} aria-label="Remove audio"><X size={16}/></button></div> : <button className="upload" onClick={() => fileRef.current?.click()}><UploadCloud size={18}/><span><b>Upload voice message</b><small>Audio file · up to 3 MB</small></span></button>}
          <button className="generate" onClick={generate} disabled={busy || (!clientText.trim() && !audio)}>{busy ? <><LoaderCircle className="spin" size={17}/> Understanding the request…</> : <><Sparkles size={17}/> Generate development prompt</>}</button>
          {error && <p className="error">{error}</p>}
        </article>
        <article className="panel output-panel"><div className="panel-heading"><div><span className="section-label"><span>03</span> YOUR PROMPT</span><h2>Ready for development.</h2></div><span className="output-icon"><Sparkles size={19}/></span></div>
          <p className="hint">Gemini will follow your selected tier and turn the client's request into clear implementation instructions.</p>
          {prompt ? <><pre className="prompt">{prompt}</pre><button className="copy" onClick={copy}>{copied ? <Check size={16}/> : <Clipboard size={16}/>} {copied ? 'Copied' : 'Copy prompt'}</button></> : <div className="empty"><div className="empty-art"><Sparkles size={25}/></div><strong>Your generated prompt will appear here.</strong><span>Choose a tier, add the client's words, and generate.</span></div>}
        </article>
      </section>
      <footer className="footnote"><span>CURATED LUMIÈRE</span><span>Thoughtfully made, one story at a time.</span></footer>
    </main>
  </div>;
}