import { useEffect, useRef, useState } from "react";
import * as d from "./data.js";

function Embers() {
  const ref = useRef();
  useEffect(() => {
    const c = ref.current, x = c.getContext("2d"); let w, h, raf, v = 0, last = scrollY, mx = 0;
    const P = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random() * 0.8 + 0.2 }));
    const size = () => { w = c.width = innerWidth; h = c.height = innerHeight; }; size();
    const mm = e => (mx = e.clientX / innerWidth - 0.5);
    addEventListener("resize", size); addEventListener("mousemove", mm);
    const loop = () => {
      v += ((scrollY - last) - v) * 0.1; last = scrollY; x.clearRect(0, 0, w, h);
      P.forEach(p => {
        p.y -= (0.0006 + Math.abs(v) * 0.0004) * p.z; if (p.y < 0) p.y = 1;
        x.fillStyle = `rgba(255,70,40,${0.4 + p.z * 0.5})`; x.shadowColor = "#ff2a1a"; x.shadowBlur = 12 * p.z;
        x.fillRect(p.x * w - mx * 60 * p.z, p.y * h, 3 * p.z, 3 * p.z + Math.abs(v) * 0.9 * p.z);
      });
      raf = requestAnimationFrame(loop);
    };
    loop(); return () => { cancelAnimationFrame(raf); removeEventListener("resize", size); removeEventListener("mousemove", mm); };
  }, []);
  return <canvas ref={ref} className="embers" />;
}

// Scroll-driven 3D tunnel: sections sit deep in Z and fly toward you as they enter the middle of the screen.
function Depth({ children, className = "" }) {
  const ref = useRef();
  useEffect(() => {
    let raf; const el = ref.current;
    const upd = () => { const r = el.getBoundingClientRect(), c = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      const a = Math.min(Math.max(Math.abs(c) - 0.25, 0) * 1.5, 1);
      el.style.setProperty("--z", `${-a * 700}px`); el.style.setProperty("--rx", `${Math.sign(c) * a * 25}deg`);
      el.style.setProperty("--b", `${a * 8}px`); el.style.setProperty("--o", 1 - a * 0.92); };
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(upd); };
    upd(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", on); removeEventListener("resize", on); };
  }, []);
  return <div ref={ref} className={`depth ${className}`}>{children}</div>;
}
const Title = ({ eyebrow, children }) => <><small className="eyebrow">{eyebrow}</small><h2>{children}<i /></h2></>;

function Reveal({ children, delay = 0 }) {
  return <div className="reveal" style={{ "--reveal-delay": `${delay}s` }}>{children}</div>;
}

function Count({ to }) {
  const [n, setN] = useState(0); const int = Number.isInteger(+to);
  useEffect(() => { if (!int) return; let i = 0; const t = setInterval(() => { i++; setN(i); if (i >= +to) clearInterval(t); }, 250); return () => clearInterval(t); }, [to]);
  return int ? <b>{n}+</b> : <b>{to}</b>;
}

function Hero() {
  const [m, setM] = useState([0, 0]); const p = d.profile;
  return (
    <header id="top" className="hero" onMouseMove={e => setM([e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5])}>
      <Reveal><div className="hero-text" style={{ transform: `translateZ(70px) translate(${m[0] * -16}px,${m[1] * -12}px)` }}>
        <small className="eyebrow">{p.eyebrow}</small><h1>{p.name}</h1><h3>{p.role}</h3><p>{p.tagline}</p>
        <div className="btns"><a href="#projects" className="btn red">Explore My Work</a><a href={p.resume} download className="btn ghost">Download Resume</a></div>
      </div></Reveal>
      <Reveal><div className="stage3d" style={{ transform: `rotateY(${m[0] * 22}deg) rotateX(${-m[1] * 16}deg)` }}>
        <i className="ring r1" /><i className="ring r2" /><i className="ring r3" />
        <div className="frame profile-card"><img src={p.photo} alt={p.name} /></div>
      </div></Reveal>
    </header>
  );
}

function Contact() {
  const [f, setF] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState({ type: "", message: "" });
  const [sending, setSending] = useState(false);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const send = async e => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setStatus({ type: "pending", message: "Sending your message..." });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(f),
      });
      const responseText = await response.text();
      let result = null;
      if (responseText) {
        try { result = JSON.parse(responseText); } catch { result = null; }
      }
      if (!response.ok) {
        setStatus({
          type: "error",
          message: result?.message || `The server couldn't send your message (HTTP ${response.status}). Please try again.`,
        });
        return;
      }
      if (result?.status !== "sent") {
        setStatus({ type: "error", message: "The service returned an unexpected response. Please email me directly." });
        return;
      }
      setStatus({ type: "success", message: "Message sent successfully. Thank you!" });
      setF({ name: "", email: "", message: "" });
    } catch (error) {
      console.error("Contact form submission failed:", error);
      setStatus({
        type: "error",
        message: error instanceof TypeError
          ? "Could not reach the contact service. Make sure the backend is running, then try again."
          : "Something went wrong while sending. Please try again or email me directly.",
      });
    } finally {
      setSending(false);
    }
  };
  return (
    <form className="glass form card-pop" onSubmit={send}>
      <div className="row"><label>Your Name<input required value={f.name} onChange={set("name")} placeholder="Your Name" /></label>
      <label>Your Email<input required type="email" value={f.email} onChange={set("email")} placeholder="you@example.com" /></label></div>
      <label>Message<textarea required rows="5" value={f.message} onChange={set("message")} placeholder="Say hello..." /></label>
      <button className="btn red" type="submit" disabled={sending}>{sending ? "Sending..." : "Send Message"}</button>
      <p className={`status ${status.type}`} role="status" aria-live="polite">{status.message}</p>
    </form>
  );
}

export default function App() {
  const links = ["projects", "about", "education", "skills", "publications", "certifications", "contact"]; const p = d.profile;
  const revealRoot = useRef(null);
  useEffect(() => {
    const root = revealRoot.current;
    if (!root) return;
    const elements = root.querySelectorAll(".reveal");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      elements.forEach(el => el.classList.add("visible"));
      return;
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.target.classList.toggle("visible", entry.isIntersecting));
    }, { threshold: 0.12 });
    elements.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={revealRoot}>
      <div className="glow" /><Embers />
      <nav className="nav glass"><a href="#top" className="logo"><span>S</span>ARAN.</a>
        <div>{links.map(l => <a key={l} href={`#${l}`}>{l}</a>)}</div><a href="#contact" className="btn red sm">Let's Talk</a></nav>
      <main className="world">
        <Hero />
        <Depth className="stats">{d.stats.map(([n, l], index) => <Reveal delay={index * 0.08} key={l}><div className="glass stat card-pop"><Count to={n} /><span>{l}</span></div></Reveal>)}</Depth>

        <section id="projects"><Depth><Reveal><Title eyebrow="Selected work">PROJECTS.</Title></Reveal>
          <div className="grid">{d.projects.map((pr, index) => <Reveal delay={index * 0.08} key={pr.name}><div className="glass card card-pop"><h4>{pr.name}</h4>
            {pr.description && <p className="project-description">{pr.description}</p>}
            {pr.points && <ul>{pr.points.map(x => <li key={x}>{x}</li>)}</ul>}
            <div>{pr.tech.map(t => <span className="tag" key={t}>{t}</span>)}</div></div></Reveal>)}</div></Depth></section>

        <section id="about"><Depth className="about"><div><Reveal><Title eyebrow="The story behind the code">ABOUT SARAN.</Title></Reveal>
          <Reveal><div className="glass pad card-pop"><p>{d.about}</p><div>{d.highlights.map(h => <span className="tag" key={h}>{h}</span>)}</div>
            <h5>Internship</h5><p><b>{d.internship.title}</b><br />{d.internship.org}<br /><em>{d.internship.when}</em></p>
            <ul>{d.internship.points.map(x => <li key={x}>{x}</li>)}</ul><h5>Languages</h5><p>{d.languages}</p></div></Reveal></div>
          <Reveal><div className="polaroid profile-card"><img src={p.photo} alt="" /><em>{p.name}</em></div></Reveal></Depth></section>

        <section id="education"><Depth><Reveal><Title eyebrow="Academic background">EDUCATION.</Title></Reveal>
          <div className="list">{d.education.map(([a, b, c], index) => <Reveal delay={index * 0.08} key={a}><div className="glass row2 card-pop"><div><b>{a}</b><span>{b}</span></div><em>{c}</em></div></Reveal>)}</div></Depth></section>

        <section id="skills"><Depth><Reveal><Title eyebrow="What I work with">TECHNICAL SKILLS.</Title></Reveal>
          <div className="list">{d.skills.map(([a, b], index) => <Reveal delay={index * 0.08} key={a}><div className="glass row2 card-pop"><b>{a}</b><em>{b}</em></div></Reveal>)}</div>
          <Reveal><h3 className="sub">MY ARSENAL.</h3></Reveal><div className="arsenal">{d.arsenal.map((t, index) => <Reveal delay={index * 0.08} key={t}><div className="glass tile card-pop">{t}</div></Reveal>)}</div></Depth></section>

        <section id="publications"><Depth><Reveal><Title eyebrow="Research & writing">PUBLICATIONS.</Title></Reveal>
          <div className="list">{d.publications.map(([a, b, l], index) => <Reveal delay={index * 0.08} key={a}><div className="glass row2 col card-pop"><b>{a}</b><span>{b}</span>{l && <a href={l} target="_blank" rel="noreferrer">DOI: {l.replace("https://doi.org/", "")}</a>}</div></Reveal>)}</div>
          <Reveal><h3 className="sub">CONFERENCE PRESENTATIONS.</h3></Reveal>
          <div className="list">{d.conferences.map(([a, b], index) => <Reveal delay={index * 0.08} key={a}><div className="glass row2 col card-pop"><b>{a}</b><span>{b}</span></div></Reveal>)}</div></Depth></section>

        <section id="certifications"><Depth><Reveal><Title eyebrow="Credentials">CERTIFICATIONS.</Title></Reveal>
          <div className="grid">{d.certificates.map(([t, i, l, x], index) => <Reveal delay={index * 0.08} key={t}><a className="glass card card-pop" href={l} target="_blank" rel="noreferrer"><h4>{t}</h4><span>{i}</span><span>{x}</span><span className="tag">View certificate</span></a></Reveal>)}</div></Depth></section>

        <section id="contact"><Depth><Reveal><Title eyebrow="Get in touch">CONTACT.</Title></Reveal>
          <Reveal><div className="glass pill card-pop"><a href={`mailto:${p.email}`}>{p.email}</a> · <a href={`tel:${p.phone}`}>{p.phone}</a> · <a href={p.github} target="_blank" rel="noreferrer">GitHub</a> · <a href={p.linkedin} target="_blank" rel="noreferrer">LinkedIn</a> · {p.location}</div></Reveal>
          <Reveal><Contact /></Reveal></Depth></section>
      </main>
      <Reveal><footer>© 2026 Saran B · {p.location}</footer></Reveal>
    </div>
  );
}
