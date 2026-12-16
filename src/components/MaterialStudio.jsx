import { useEffect, useMemo, useState } from 'react';
import { Heart, Scale, Search, Send, Save, X } from 'lucide-react';
import { MATERIALS, CATEGORIES } from '../materials';
import { submitEnquiry } from '../api';
import { CONTACT } from '../content';

const API = import.meta.env.VITE_API_URL;
const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
const rd = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };
const Dots = ({ n }) => <span className="qd" title={`Quality ${n}/5`}>{[1, 2, 3, 4, 5].map((i) => <i key={i} className={i <= n ? 'on' : ''} />)}</span>;

export default function MaterialStudio() {
  const [cat, setCat] = useState(CATEGORIES[0]), [q, setQ] = useState(''), [sort, setSort] = useState('price-asc');
  const [favs, setFavs] = useState([]), [qty, setQty] = useState({}), [cmp, setCmp] = useState([]);
  const [code, setCode] = useState(''), [msg, setMsg] = useState('');

  useEffect(() => { const s = rd('tapaswi_materials', {}); setFavs(s.favs || []); setQty(s.qty || {}); setCode(localStorage.getItem('tapaswi_track_code') || ''); }, []);
  useEffect(() => { wr('tapaswi_materials', { favs, qty }); }, [favs, qty]);

  const list = useMemo(() => {
    const r = MATERIALS.filter((m) => m.cat === cat && m.name.toLowerCase().includes(q.toLowerCase()));
    const by = { 'price-asc': (a, b) => a.price - b.price, 'price-desc': (a, b) => b.price - a.price, quality: (a, b) => b.quality - a.quality, value: (a, b) => b.quality / b.price - a.quality / a.price };
    return r.sort(by[sort]);
  }, [cat, q, sort]);

  const tog = (arr, set, id, max) => set(arr.includes(id) ? arr.filter((x) => x !== id) : max && arr.length >= max ? arr : [...arr, id]);
  const byId = (id) => MATERIALS.find((m) => m.id === id);
  const sel = favs.map(byId).filter(Boolean);
  const total = sel.reduce((a, m) => a + m.price * (Number(qty[m.id]) || 0), 0);
  const cm = cmp.map(byId).filter(Boolean), best = cm.length > 1 ? cm.reduce((a, b) => (b.quality / b.price > a.quality / a.price ? b : a)).id : null;
  const summary = () => sel.map((m) => `${m.name} (${m.cat}) ${inr(m.price)}/${m.unit} x ${Number(qty[m.id]) || 0} ${m.unit}`).join('\n') + `\nEstimated total: ${inr(total)}`;
  const key = () => `tapaswi_proj_${code.trim().toUpperCase()}`;

  const saveProject = async () => {
    if (!code.trim()) return setMsg('Enter your project code to save.');
    const data = { favs, qty, savedAt: new Date().toISOString() }; wr(key(), data);
    try { if (API) await fetch(`${API}/api/projects/${encodeURIComponent(code.trim().toUpperCase())}/materials`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }); setMsg(`Saved to project ${code.trim().toUpperCase()}.`); }
    catch { setMsg('Saved on this device. Could not reach the server.'); }
  };
  const loadProject = () => { const d = rd(key(), null); if (!d) return setMsg('No saved choices for that code on this device.'); setFavs(d.favs || []); setQty(d.qty || {}); setMsg('Loaded your saved choices.'); };
  const sendTeam = async () => {
    if (!sel.length) return setMsg('Pick at least one favourite first.');
    try { await submitEnquiry({ name: code || 'Material selection', phone: '', email: '', projectType: 'Material selection', message: summary() }, CONTACT); setMsg('Sent to our team.'); }
    catch { setMsg('Could not send. Please contact us directly.'); }
  };

  return (
    <section id="materials" className="section"><div className="container">
      <div className="section__head"><h2>Material selection studio</h2><p>Browse tiles, paint, wood, marble and fittings. Compare, pick your favourites and save them to your project.</p></div>
      <div className="ms-tabs">{CATEGORIES.map((c) => <button key={c} className={c === cat ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>)}</div>
      <div className="ms-bar">
        <label className="ms-s"><Search size={16} /><input placeholder="Search materials" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="quality">Best quality</option><option value="value">Best value</option>
        </select>
      </div>

      <div className="ms-grid">{list.map((m) => (
        <article className="ms-card" key={m.id}>
          <div className="ms-sw" style={{ background: m.swatch }}>
            <button className={`ico${favs.includes(m.id) ? ' on' : ''}`} onClick={() => tog(favs, setFavs, m.id)} aria-label="Favourite"><Heart size={16} /></button>
          </div>
          <h4>{m.name}</h4>
          <div className="ms-p"><b>{inr(m.price)}</b> / {m.unit}</div>
          <div className="ms-m"><Dots n={m.quality} /><span>{m.finish}</span></div>
          <small>{m.durability}</small>
          <label className="ms-c"><input type="checkbox" checked={cmp.includes(m.id)} onChange={() => tog(cmp, setCmp, m.id, 3)} /> <Scale size={14} /> Compare</label>
        </article>))}
        {!list.length && <p>No materials match your search.</p>}
      </div>

      {cm.length > 1 && (<div className="ms-cmp"><div className="ms-ch"><h4>Compare ({cm.length})</h4><button onClick={() => setCmp([])}>Clear</button></div>
        <div className="ms-scroll"><table><thead><tr><th />{cm.map((m) => <th key={m.id}><i className="mini" style={{ background: m.swatch }} />{m.name}{m.id === best && <em>Best value</em>}</th>)}</tr></thead>
          <tbody>
            <tr><td>Category</td>{cm.map((m) => <td key={m.id}>{m.cat}</td>)}</tr>
            <tr><td>Price</td>{cm.map((m) => <td key={m.id}>{inr(m.price)} / {m.unit}</td>)}</tr>
            <tr><td>Quality</td>{cm.map((m) => <td key={m.id}><Dots n={m.quality} /></td>)}</tr>
            <tr><td>Finish</td>{cm.map((m) => <td key={m.id}>{m.finish}</td>)}</tr>
            <tr><td>Durability</td>{cm.map((m) => <td key={m.id}>{m.durability}</td>)}</tr>
          </tbody></table></div></div>)}

      <div className="ms-sel">
        <h4>My selections ({sel.length})</h4>
        {!sel.length && <p>Tap the heart on any material to add it here.</p>}
        {sel.map((m) => (<div className="ms-row" key={m.id}><i className="mini" style={{ background: m.swatch }} /><div><b>{m.name}</b><span>{inr(m.price)} / {m.unit}</span></div>
          <label>Qty ({m.unit})<input type="number" min="0" value={qty[m.id] ?? ''} onChange={(e) => setQty({ ...qty, [m.id]: e.target.value })} /></label>
          <strong>{inr(m.price * (Number(qty[m.id]) || 0))}</strong><button onClick={() => tog(favs, setFavs, m.id)} aria-label="Remove"><X size={16} /></button></div>))}
        {sel.length > 0 && <div className="ms-tot">Estimated total <b>{inr(total)}</b></div>}
        <div className="ms-save">
          <input placeholder="Project code" value={code} onChange={(e) => setCode(e.target.value)} />
          <button className="btn" onClick={saveProject}><Save size={15} /> Save to project</button>
          <button className="btn ghost-d" onClick={loadProject}>Load saved</button>
          <button className="btn ghost-d" onClick={sendTeam}><Send size={15} /> Send to our team</button>
        </div>
        {msg && <p className="msg">{msg}</p>}
        <p className="note">Prices shown are sample rates for illustration. Final prices are confirmed by our team.</p>
      </div>
    </div></section>
  );
}
