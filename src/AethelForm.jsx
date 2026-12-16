import { useEffect, useRef, useState } from 'react';
import { bg } from './afImages';
import { submitEnquiry } from './api';
import { CONTACT } from './content';
import './aethel.css';

const LINKS = [['About', '#about'], ['Process', '#process'], ['Projects', '#projects'], ['Interiors', '#interiors'], ['Tour', '#interior'], ['Track', '#tracking'], ['Materials', '#materials'], ['Book', '#booking'], ['Contact', '#contact']];
const PROJECTS = [
  ['The Fold House', 'Kodaikanal / 2024', 'Residential', 'A quiet dialogue between stone, timber and sky.', bg('villa', 'fold-house.jpg')],
  ['House of Soft Light', 'Hyderabad / 2025', 'Interior Design', 'Grey wool, tall glass and a slow afternoon.', bg('living', 'soft-light.jpg')],
  ['Atelier 09', 'Bengaluru / 2024', 'Commercial', 'A workspace where craft and collaboration meet.', bg('dark', 'living.jpg')],
  ['The Courtyard Edit', 'Alibag / 2022', 'Luxury Villa', 'A retreat arranged around shade, water and memory.', bg('family', 'courtyard.jpg')],
];
const MATS = { Oak: bg('living', 'living.jpg'), Limestone: bg('living', 'living.jpg'), Cobalt: bg('dark', 'living.jpg') };

export function AfTop({ onConsult }) {
  const [solid, setSolid] = useState(false), [open, setOpen] = useState(false);
  const [mat, setMat] = useState('Cobalt'), [p, setP] = useState(50), [filter, setFilter] = useState('All');
  useEffect(() => {
    const on = () => {
      setSolid(window.scrollY > 60);
    };
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const shown = PROJECTS.filter((x) => filter === 'All' || x[2] === filter);
  return (
    <div className="af">
      <header className={`${solid ? 'solid' : ''} ${open ? 'open' : ''}`}><div className="wrap"><nav>
        <a className="aflogo" href="#top" aria-label="Aethel & Form home"><i>◊</i><span>Aethel <em>&amp;</em> Form</span></a>
        <button className="menu" aria-label="Menu" onClick={() => setOpen(!open)}>☰</button>
        <div className="links">
          {LINKS.map(([t, h]) => <a key={h} href={h} onClick={() => setOpen(false)}>{t}</a>)}
          <button className="btn" onClick={onConsult}>Start a conversation ↗</button>
        </div>
      </nav></div></header>

      <main>
        <section className="afhero"><div className="wrap">
          <div className="top mono"><span>Architecture / Interiors / Build</span><span>Est. 2024 — India</span></div>
          <h1>Your dream.<em>Our blueprint.</em>One beautiful reality.</h1>
          <p>We shape considered places for living, gathering, and becoming.</p>
          <div className="row"><a className="btn solid" href="#projects">Explore the work ↓</a>
            <button className="btn" onClick={onConsult} style={{ border: 0, borderBottom: '1px solid #fff', padding: '0 0 8px' }}>Start your project ↗</button></div>
        </div></section>
        <div className="mq" aria-hidden="true"><div>{Array(4).fill('Crafted for the everyday extraordinary ✳ Spaces with a pulse ✳ ').join('')}</div></div>

        <section className="sec" id="about"><div className="wrap">
          <div className="split"><div><p className="mono">02 / The beginning</p><h2 style={{ marginTop: 20 }}>Every great creation <em>begins with a vision.</em></h2></div>
            <div><p style={{ fontSize: 18 }}>Before the first stone is laid, there is a conversation. We listen for the light, the rituals, the future you can almost see — then draw it into being.</p>
              <button className="lnk" onClick={onConsult} style={{ background: 'none', borderWidth: '0 0 1px', color: 'inherit', cursor: 'pointer' }}>Tell us your dream ↗</button></div></div>
          <div className="ph plan" id="process" style={{ '--g': bg('blueprint', 'blueprint.jpg') }}><span><b>The first line</b>is always human.</span></div>
        </div></section>

        <section className="sec" id="interiors" style={{ paddingTop: 0 }}><div className="wrap">
          <div className="split"><div><p className="mono">03 / The feeling</p><h2 style={{ marginTop: 20 }}>Every corner <em>tells a story.</em></h2></div>
            <div><p>Material is memory. Light is architecture. We compose interiors that feel like they were always waiting for you.</p>
              <div className="tabs" role="tablist"><span>Material study</span><div>
                {Object.keys(MATS).map((m) => <button key={m} role="tab" aria-selected={mat === m} onClick={() => setMat(m)}>{m}</button>)}</div></div></div></div>
          <div className="int"><div className="ph big" style={{ '--g': MATS[mat] }} />
            <div className="small"><div><div className="ph" style={{ '--g': bg('kitchen', 'kitchen.jpg') }} /><p className="mono" style={{ color: 'var(--mut)', marginTop: 12 }}>Quiet utility / Kitchen</p></div>
              <div><div className="num">04</div><p>We don't decorate rooms. We choreograph how a day moves through them.</p><a className="lnk" href="#projects">View interior work ↗</a></div></div></div>
          <div className="split" style={{ marginTop: 100, alignItems: 'center' }}>
            <div><p className="mono">A transformation in two acts</p><h2 style={{ fontSize: 'clamp(40px,5vw,64px)', marginTop: 16 }}>Before / <em>after</em></h2></div>
            <div className="ba" style={{ '--p': p + '%' }}>
              <div className="b ph" style={{ '--g': bg('living', 'before.jpg') }} /><div className="a ph" style={{ '--g': bg('dark', 'after.jpg') }} />
              <span style={{ left: 22 }}>BEFORE</span><span style={{ right: 22 }}>AFTER</span><div className="hd" />
              <input type="range" min="0" max="100" value={p} onChange={(e) => setP(+e.target.value)} aria-label="Before and after slider" /></div></div>
        </div></section>

        <section className="sec alt" id="projects"><div className="wrap">
          <div className="split"><h2>Places that <em>stay with you.</em></h2><p>A small selection of residential, commercial and interior projects. Each one starts with a different question.</p></div>
          <div className="filt">{['All', 'Residential', 'Interior Design', 'Commercial', 'Luxury Villa'].map((f) => <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>)}</div>
          <div className="grid">{shown.map(([n, l, t, d, g]) => (
            <a className="card" href="#contact" key={n}><div className="ph" style={{ '--g': g }} />
              <div className="meta"><div><h3>{n}</h3><small>{l}</small><p>{d}</p></div><span className="k">{t}</span></div></a>))}</div>
        </div></section>

        <section className="studio"><div className="ph" /><div className="txt"><p className="mono">06 / The studio</p>
          <h2 style={{ color: '#fff', margin: '20px 0 32px' }}>A different kind <em>of practice.</em></h2>
          <p>Aethel &amp; Form is a young studio with an old-fashioned belief: that the best spaces are felt before they are seen. We bring architecture, construction and interiors into one considered conversation.</p>
          <div className="afstats"><div>Projects completed</div><div>Happy clients</div><div>Years of experience</div></div>
          <p style={{ fontSize: 12, marginTop: 16, color: 'var(--sage)' }}>Your numbers, when you're ready to share them.</p></div></section>

        <section className="arr"><div className="wrap"><p className="mono">07 / The arrival</p>
          <h2>More than a house. <em style={{ color: 'var(--sage)' }}>A lifetime of memories.</em></h2>
          <p>We don't just build buildings. We create places where life's most beautiful moments begin.</p>
          <div style={{ marginTop: 28 }}><button className="btn solid" onClick={onConsult}>Let's build your dream home ↗</button></div></div></section>
      </main>
    </div>
  );
}

const RATE = [1800, 2600, 3600], NAMES = ['Essential', 'Premium', 'Signature'];
export function AfEstimator() {
  const [sq, setSq] = useState(1400), [lv, setLv] = useState(0);
  const t = sq * RATE[lv];
  return (
    <div className="af"><section className="est"><div className="wrap in">
      <div><h3>Shape a rough <em>project horizon.</em></h3><p style={{ fontSize: 13 }}>A simple estimate, not a promise. The real work starts with a conversation.</p></div>
      <div><label htmlFor="sq">Built-up area</label><output>{sq.toLocaleString('en-IN')} sq ft</output><input id="sq" type="range" min="600" max="5000" step="50" value={sq} onChange={(e) => setSq(+e.target.value)} />
        <label htmlFor="lv">Finish level</label><output>{NAMES[lv]}</output><input id="lv" type="range" min="0" max="2" step="1" value={lv} onChange={(e) => setLv(+e.target.value)} /></div>
      <div className="res"><label style={{ margin: 0 }}>Indicative range</label><strong>₹{t >= 1e7 ? (t / 1e7).toFixed(2) + ' Cr' : (t / 1e5).toFixed(1) + 'L'}+</strong><label style={{ margin: 0 }}>Before site-specific variables</label></div>
    </div></section></div>
  );
}

export function ConsultDialog({ open, onClose }) {
  const ref = useRef(null), [f, setF] = useState({ name: '', phone: '', email: '', projectType: 'Residential', message: '' }), [msg, setMsg] = useState('');
  useEffect(() => { const d = ref.current; if (open && d && !d.open) { setMsg(''); d.showModal(); } if (!open && d?.open) d.close(); }, [open]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const send = async (e) => {
    e.preventDefault();
    try { await submitEnquiry(f, CONTACT); setMsg("Thank you. We'll get back to you within two working days."); }
    catch { setMsg('Could not send. Please call or email us directly.'); }
  };
  return (
    <div className="af"><dialog ref={ref} onClose={onClose}><h3>Free consultation</h3>
      <form onSubmit={send}>
        <label>Name<input required value={f.name} onChange={set('name')} autoComplete="name" /></label>
        <label>Phone<input required value={f.phone} onChange={set('phone')} /></label>
        <label>Email<input type="email" value={f.email} onChange={set('email')} /></label>
        <label>Project type<select value={f.projectType} onChange={set('projectType')} style={{ width: '100%', padding: 12, marginTop: 4 }}>{['Residential', 'Commercial', 'Civil works', 'Interiors'].map((o) => <option key={o}>{o}</option>)}</select></label>
        <label>Tell us about the project<textarea rows="3" value={f.message} onChange={set('message')} /></label>
        <div className="row"><button className="btn" type="submit" style={{ background: 'var(--deep)', color: '#fff' }}>Send request</button><button className="btn" type="button" onClick={onClose}>Close</button></div>
        {msg && <p role="status">{msg}</p>}
      </form></dialog></div>
  );
}
