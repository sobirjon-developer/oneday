import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight, ArrowUpRight, Menu, X, Globe2, Sparkles, Search,
  Clock3, BriefcaseBusiness, Check, ChevronDown, Instagram, Send,
  Smartphone, ShieldCheck, Star, Play, Plus, Minus,
  Sun, Moon, User, LogOut, Eye, EyeOff
} from "lucide-react";
import "./styles.css";
import { BirkunLogo } from "./BirkunLogo.jsx";
import { copy } from "./i18n.js";

const TELEGRAM_HANDLE = "birkun_uz";

const images = [
  "https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=900&q=85"
];

const getInitialLang = () => {
  try {
    const saved = localStorage.getItem("birkun-lang");
    return saved && copy[saved] ? saved : "uz";
  } catch {
    return "uz";
  }
};

const getInitialTheme = () => {
  try {
    const saved = localStorage.getItem("birkun-theme");
    return saved === "light" || saved === "dark" ? saved : "dark";
  } catch {
    return "dark";
  }
};

const getInitialUser = () => {
  try {
    const raw = localStorage.getItem("birkun-session");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const getTelegramUrl = (text) =>
  `https://t.me/${TELEGRAM_HANDLE}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

function App() {
  const [lang, setLang] = useState(getInitialLang);
  const [theme, setTheme] = useState(getInitialTheme);
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef(null);
  const headerRef = useRef(null);
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const [active, setActive] = useState("all");
  const [query, setQuery] = useState("");
  const [openFaq, setOpenFaq] = useState(0);

  // Apply modal state
  const [modal, setModal] = useState(false);
  const [selected, setSelected] = useState("");
  const [applyName, setApplyName] = useState("");
  const [applyPhone, setApplyPhone] = useState("");
  const [sent, setSent] = useState(false);

  // Auth modal state
  const [user, setUser] = useState(getInitialUser);
  const [authModal, setAuthModal] = useState(null); // "login" | "register" | null
  const [authName, setAuthName] = useState("");
  const [authContact, setAuthContact] = useState("");
  const [authPass, setAuthPass] = useState("");
  const [authPass2, setAuthPass2] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [authError, setAuthError] = useState("");

  // Telegram popover state
  const [tgOpen, setTgOpen] = useState(false);
  const [tgMessage, setTgMessage] = useState("");
  const tgRef = useRef(null);

  // 3D tilt refs
  const heroVisualRef = useRef(null);
  const appArtRef = useRef(null);

  const t = copy[lang];

  // Language + dynamic SEO metadata
  useEffect(() => {
    document.documentElement.lang = lang;
    const pageTitle = `${t.brand} — ${t.tagline}`;
    document.title = pageTitle;

    const setMeta = (selector, attr, value) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, value);
    };
    setMeta('meta[name="description"]', "content", t.seoDesc);
    setMeta('meta[property="og:site_name"]', "content", t.brand);
    setMeta('meta[property="og:title"]', "content", pageTitle);
    setMeta('meta[property="og:description"]', "content", t.seoDesc);
    setMeta('meta[property="og:locale"]', "content", t.locale);
    setMeta('meta[name="twitter:title"]', "content", pageTitle);
    setMeta('meta[name="twitter:description"]', "content", t.seoDesc);

    try {
      localStorage.setItem("birkun-lang", lang);
    } catch {}
  }, [lang, t.brand, t.tagline, t.seoDesc, t.locale]);

  // Theme sync
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", theme === "dark" ? "#100d0b" : "#f7f3ec");
    try {
      localStorage.setItem("birkun-theme", theme);
    } catch {}
  }, [theme]);

  // Scroll progress, header glass state, and CSS parallax
  useEffect(() => {
    let raf = 0;
    const updateScroll = () => {
      raf = 0;
      const y = window.scrollY || 0;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, y / max));
      document.documentElement.style.setProperty("--scroll-p", progress.toFixed(4));
      document.documentElement.style.setProperty("--scroll-y", `${y.toFixed(1)}px`);
      setScrolled(y > 24);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateScroll);
    };
    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Scroll reveal observer
  useEffect(() => {
    const nodes = document.querySelectorAll(".reveal:not(.visible)");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    nodes.forEach((node) => {
      if (node.getBoundingClientRect().top < window.innerHeight * 0.96) {
        node.classList.add("visible");
      } else {
        observer.observe(node);
      }
    });
    return () => observer.disconnect();
  }, [lang, active, query]);

  // Outside click, Escape & resize handling
  useEffect(() => {
    const onMouseDown = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) setLangOpen(false);
      if (tgRef.current && !tgRef.current.contains(e.target)) setTgOpen(false);
      if (headerRef.current && !headerRef.current.contains(e.target)) setMenu(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setLangOpen(false);
        setTgOpen(false);
        setMenu(false);
        setModal(false);
        setAuthModal(null);
      }
    };
    const onResize = () => {
      if (window.innerWidth > 980) setMenu(false);
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const categories = useMemo(() => ["all", ...new Set(t.jobs.map((j) => j[2]))], [t]);
  const filtered = t.jobs
    .map((job, i) => ({ job, i }))
    .filter(
      ({ job }) =>
        (active === "all" || job[2] === active) &&
        job.slice(0, 2).join(" ").toLowerCase().includes(query.toLowerCase())
    );

  const openApply = (job = "") => {
    setSelected(job);
    setApplyName(user?.name || "");
    setApplyPhone(user?.contact || "");
    setSent(false);
    setMenu(false);
    setModal(true);
  };

  const openAuth = (mode) => {
    setAuthError("");
    setShowPass(false);
    setAuthPass("");
    setAuthPass2("");
    setMenu(false);
    setAuthModal(mode);
  };

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    const contact = authContact.trim();
    const pass = authPass.trim();

    if (!contact || !pass || (authModal === "register" && (!authName.trim() || !authPass2.trim()))) {
      setAuthError(t.auth.errRequired);
      return;
    }
    if (pass.length < 6) {
      setAuthError(t.auth.errPassShort);
      return;
    }

    let users = [];
    try {
      users = JSON.parse(localStorage.getItem("birkun-users") || "[]");
    } catch {
      users = [];
    }

    if (authModal === "register") {
      if (pass !== authPass2.trim()) {
        setAuthError(t.auth.errPassMatch);
        return;
      }
      if (users.some((u) => u.contact.toLowerCase() === contact.toLowerCase())) {
        setAuthError(t.auth.errExists);
        return;
      }
      const newUser = { name: authName.trim(), contact, pass };
      const session = { name: newUser.name, contact: newUser.contact };
      try {
        localStorage.setItem("birkun-users", JSON.stringify([...users, newUser]));
        localStorage.setItem("birkun-session", JSON.stringify(session));
      } catch {}
      setUser(session);
      setAuthModal(null);
    } else {
      const found = users.find(
        (u) => u.contact.toLowerCase() === contact.toLowerCase() && u.pass === pass
      );
      if (!found) {
        setAuthError(t.auth.errInvalidLogin);
        return;
      }
      const session = { name: found.name, contact: found.contact };
      try {
        localStorage.setItem("birkun-session", JSON.stringify(session));
      } catch {}
      setUser(session);
      setAuthModal(null);
    }
  };

  const logout = () => {
    setUser(null);
    try {
      localStorage.removeItem("birkun-session");
    } catch {}
  };

  const scrollTo = (id) => {
    setMenu(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  // 3D pointer tilt helpers
  const setStageTilt = (ref, e, strength = 10) => {
    const el = ref.current;
    if (!el || window.matchMedia("(pointer: coarse)").matches) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--rx", `${(-y * strength).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * strength).toFixed(2)}deg`);
    el.style.setProperty("--tx", `${(x * 16).toFixed(1)}px`);
    el.style.setProperty("--ty", `${(y * 16).toFixed(1)}px`);
  };

  const resetStageTilt = (ref) => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--tx", "0px");
    el.style.setProperty("--ty", "0px");
  };

  const handleCardMove = (e) => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.setProperty("--card-rx", `${(-y * 8).toFixed(2)}deg`);
    card.style.setProperty("--card-ry", `${(x * 8).toFixed(2)}deg`);
  };

  const handleCardLeave = (e) => {
    const card = e.currentTarget;
    card.style.setProperty("--card-rx", "0deg");
    card.style.setProperty("--card-ry", "0deg");
  };

  const telegramApplyText = [
    t.brand,
    selected ? `${t.choose}: ${selected}` : "",
    applyName ? `${t.name}: ${applyName}` : "",
    applyPhone ? `${t.phone}: ${applyPhone}` : ""
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div className="site">
      <div className="scroll-progress" aria-hidden="true" />

      <header ref={headerRef} className={scrolled ? "header-shell scrolled" : "header-shell"}>
        <div className="header">
          <a
            className="brand"
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              scrollTo("top");
            }}
          >
            <span className="brand-mark">
              <BirkunLogo />
            </span>
            <span>
              {t.brand}<span className="brand-dot">.</span>
            </span>
          </a>

          <nav className={menu ? "nav nav-open" : "nav"}>
            {t.nav.map((item, i) => (
              <button key={item} onClick={() => scrollTo(["features", "careers", "steps", "faq"][i])}>
                {item}
              </button>
            ))}

            <div className="nav-mobile-actions">
              {user ? (
                <div className="mobile-user-row">
                  <span className="user-pill">
                    <User size={13} />
                    <span>{user.name}</span>
                  </span>
                  <button type="button" className="icon-btn" onClick={logout} aria-label={t.auth.logout}>
                    <LogOut size={14} />
                  </button>
                </div>
              ) : (
                <div className="mobile-auth-row">
                  <button type="button" className="btn-outline" onClick={() => openAuth("login")}>
                    {t.auth.loginBtn}
                  </button>
                  <button type="button" className="btn-outline accent" onClick={() => openAuth("register")}>
                    {t.auth.registerBtn}
                  </button>
                </div>
              )}
              <a
                className="btn-outline"
                href={getTelegramUrl(t.telegram.defaultMsg)}
                target="_blank"
                rel="noreferrer"
              >
                <Send size={13} />
                <span>{t.telegram.openChat}</span>
              </a>
              <button type="button" className="btn-primary full" onClick={() => openApply()}>
                {t.explore}
                <ArrowUpRight size={15} />
              </button>
            </div>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="theme-toggle"
              onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
              aria-label={theme === "dark" ? t.themeToLight : t.themeToDark}
              title={theme === "dark" ? t.themeToLight : t.themeToDark}
            >
              {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <div className="language" ref={langRef}>
              <button
                type="button"
                className="lang-trigger"
                onClick={() => setLangOpen((o) => !o)}
                aria-haspopup="listbox"
                aria-expanded={langOpen}
                aria-label="Language"
              >
                <Globe2 size={14} />
                <span>{lang.toUpperCase()}</span>
                <ChevronDown size={12} className={langOpen ? "lang-chevron open" : "lang-chevron"} />
              </button>
              {langOpen && (
                <div className="lang-menu" role="listbox" aria-label="Language">
                  {[
                    ["uz", "O‘zbekcha"],
                    ["ru", "Русский"],
                    ["en", "English"]
                  ].map(([code, label]) => (
                    <button
                      key={code}
                      type="button"
                      role="option"
                      aria-selected={lang === code}
                      className={lang === code ? "lang-option active" : "lang-option"}
                      onClick={() => {
                        setLang(code);
                        setActive("all");
                        setLangOpen(false);
                      }}
                    >
                      <span>
                        <b>{code.toUpperCase()}</b>
                        <small>{label}</small>
                      </span>
                      {lang === code && <Check size={12} />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {user ? (
              <div className="auth-desktop user-box">
                <span className="user-pill" title={user.contact}>
                  <User size={13} />
                  <span>{user.name.split(" ")[0]}</span>
                </span>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={logout}
                  aria-label={t.auth.logout}
                  title={t.auth.logout}
                >
                  <LogOut size={14} />
                </button>
              </div>
            ) : (
              <button type="button" className="auth-desktop auth-trigger" onClick={() => openAuth("login")}>
                <User size={13} />
                <span>{t.auth.loginBtn}</span>
              </button>
            )}

            <button className="header-cta" onClick={() => openApply()}>
              {t.explore}
              <ArrowUpRight size={15} />
            </button>
            <button
              className="menu-toggle"
              onClick={() => setMenu(!menu)}
              aria-label="Menu"
              aria-expanded={menu}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="hero section-wrap">
          <div className="hero-copy reveal">
            <div className="eyebrow">
              <span className="eyebrow-line" />
              {t.eyebrow}
            </div>
            <h1>
              {t.titleA}
              <br />
              <em>{t.titleB}</em>
            </h1>
            <p className="hero-description">{t.heroText}</p>
            <div className="hero-buttons">
              <button className="btn-primary" onClick={() => scrollTo("careers")}>
                {t.explore}
                <ArrowUpRight size={17} />
              </button>
              <button className="btn-quiet" onClick={() => scrollTo("steps")}>
                <span className="play-icon">
                  <Play size={12} fill="currentColor" />
                </span>
                {t.how}
              </button>
            </div>
            <div className="hero-foot">
              <span className="tiny-star">✳</span>
              {t.note}
            </div>
          </div>

          <div
            className="hero-visual reveal reveal-scale"
            ref={heroVisualRef}
            onMouseMove={(e) => setStageTilt(heroVisualRef, e, 11)}
            onMouseLeave={() => resetStageTilt(heroVisualRef)}
          >
            <div className="visual-glow" />
            <div className="hero-image">
              <img
                src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1100&q=90"
                alt="Creative workspace"
              />
            </div>
            <div className="phone-stage">
              <div className="phone">
                <div className="phone-island" />
                <div className="phone-status">
                  <span>9:41</span>
                  <span>● ● ▰</span>
                </div>
                <div className="phone-screen">
                  <div className="phone-logo">
                    <BirkunLogo />
                  </div>
                  <div className="phone-word">{t.brand}</div>
                  <div className="phone-caption">{t.tagline}</div>
                  <div className="phone-card">
                    <span>{t.phoneCard[0]}</span>
                    <b>{t.phoneCard[1]}</b>
                    <small>{t.phoneCard[2]}</small>
                  </div>
                  <div className="phone-tabs">
                    <span>⌂</span>
                    <span>⌕</span>
                    <span>♡</span>
                    <span>◉</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="floating-label">
              <Sparkles size={15} />
              <span>
                {t.floatingLabel[0]}
                <br />
                <b>{t.floatingLabel[1]}</b>
              </span>
            </div>
            <div className="visual-index">01 / 04</div>
          </div>
        </section>

        <section className="marquee">
          <div>
            {Array.from({ length: 8 }, (_, i) => (
              <span key={i} aria-hidden={i >= 4}>
                {t.marquee[0]} <i>✳</i> {t.marquee[1]} <i>✳</i>
              </span>
            ))}
          </div>
        </section>

        <section className="about section-wrap" id="features">
          <div className="section-kicker reveal">
            {t.aboutTag}
            <span>01 — 04</span>
          </div>
          <div className="about-grid">
            <h2 className="section-title reveal reveal-left">{t.aboutTitle}</h2>
            <div className="about-right reveal reveal-right">
              <p>{t.aboutText}</p>
              <div className="about-stamp">
                B<span>✳</span>K
              </div>
            </div>
          </div>
          <div className="feature-grid">
            {[
              [Sparkles, t.feature1, t.feature1d],
              [ShieldCheck, t.feature2, t.feature2d],
              [Star, t.feature3, t.feature3d]
            ].map(([Icon, title, desc], i) => (
              <article
                className="feature reveal"
                style={{ "--delay": `${i * 90}ms` }}
                key={title}
              >
                <span className="feature-num">0{i + 1}</span>
                <div className="feature-icon">
                  <Icon />
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="careers section-wrap" id="careers">
          <div className="section-kicker reveal">
            {t.categoriesTag}
            <span>02 — 04</span>
          </div>
          <div className="section-heading reveal">
            <div>
              <h2 className="section-title">{t.categoriesTitle}</h2>
              <p>{t.categoriesText}</p>
            </div>
            <div className="catalog-mark">B / 26</div>
          </div>
          <div className="catalog-tools reveal">
            <div className="filters">
              {categories.map((c, i) => (
                <button
                  key={c}
                  className={active === c ? "filter active" : "filter"}
                  onClick={() => setActive(c)}
                >
                  {i === 0 ? t.all : c}
                </button>
              ))}
            </div>
            <label className="search-box">
              <Search size={16} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search} />
            </label>
          </div>
          <div className="job-grid">
            {filtered.map(({ job, i }, idx) => (
              <article
                className="job-card reveal tilt-card"
                style={{ "--delay": `${(idx % 3) * 85}ms` }}
                key={i}
                onMouseMove={handleCardMove}
                onMouseLeave={handleCardLeave}
              >
                <div className="job-image">
                  <img
                    src={images[i]}
                    alt={job[0]}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = images[0];
                    }}
                  />
                  <span className="job-count">0{i + 1}</span>
                  <button className="job-arrow" onClick={() => openApply(job[0])} aria-label={job[0]}>
                    <ArrowUpRight />
                  </button>
                </div>
                <div className="job-meta">
                  <span>{job[2]}</span>
                  <span>
                    <Clock3 size={12} /> {t.oneDay}
                  </span>
                </div>
                <h3>{job[0]}</h3>
                <p>{job[1]}</p>
                <button className="text-link" onClick={() => openApply(job[0])}>
                  {t.apply}
                  <ArrowRight size={15} />
                </button>
              </article>
            ))}
            {filtered.length === 0 && <p className="empty">{t.empty}</p>}
          </div>
        </section>

        <section className="steps section-wrap" id="steps">
          <div className="section-kicker reveal">
            {t.stepsTag}
            <span>03 — 04</span>
          </div>
          <h2 className="section-title reveal">{t.stepsTitle}</h2>
          <div className="steps-grid">
            {[t.step1, t.step2, t.step3].map((title, i) => (
              <article className="step reveal" style={{ "--delay": `${i * 100}ms` }} key={i}>
                <div className="step-top">
                  <span>0{i + 1}</span>
                  <div className="step-icon">{[<Search />, <BriefcaseBusiness />, <Sparkles />][i]}</div>
                </div>
                <h3>{title}</h3>
                <p>{[t.step1d, t.step2d, t.step3d][i]}</p>
                {i !== 2 && <div className="step-connector" />}
              </article>
            ))}
          </div>
        </section>

        <section className="app-section section-wrap">
          <div className="app-panel reveal">
            <div className="app-copy">
              <div className="eyebrow">
                <span className="eyebrow-line" />
                {t.appTag}
              </div>
              <h2>{t.appTitle}</h2>
              <p>{t.appText}</p>
              <button className="btn-primary" onClick={() => openApply()}>
                {t.appButton}
                <ArrowUpRight size={16} />
              </button>
            </div>
            <div
              className="app-art"
              ref={appArtRef}
              onMouseMove={(e) => setStageTilt(appArtRef, e, 10)}
              onMouseLeave={() => resetStageTilt(appArtRef)}
            >
              <div className="app-orbit orbit-one" />
              <div className="app-orbit orbit-two" />
              <div className="app-phone">
                <div className="app-phone-top">
                  {t.brand} <span>9:41</span>
                </div>
                <div className="app-monogram">
                  <BirkunLogo />
                </div>
                <div className="app-appname">{t.tagline}</div>
                <div className="app-mini-card">
                  <small>{t.appCard[0]}</small>
                  <b>{t.appCard[1]}</b>
                  <span>{t.appCard[2]}</span>
                </div>
              </div>
              <span className="app-art-note">
                {t.appNote[0]}
                <br />
                {t.appNote[1]}
              </span>
            </div>
          </div>
          <p className="quote reveal">“{t.quote}”</p>
        </section>

        <section className="faq section-wrap" id="faq">
          <div className="section-kicker reveal">
            {t.faqTag}
            <span>04 — 04</span>
          </div>
          <div className="faq-grid">
            <h2 className="section-title reveal reveal-left">{t.faqTitle}</h2>
            <div className="faq-list reveal reveal-right">
              {t.faq.map(([q, a], i) => (
                <div className="faq-item" key={q}>
                  <button onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
                    <span>{q}</span>
                    {openFaq === i ? <Minus /> : <Plus />}
                  </button>
                  {openFaq === i && <p>{a}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="cta-section section-wrap">
          <div className="cta-box reveal reveal-scale">
            <div className="cta-watermark">
              <BirkunLogo />
            </div>
            <div className="eyebrow">
              <span className="eyebrow-line" />
              {t.ctaTag}
            </div>
            <h2>{t.ctaTitle}</h2>
            <p>{t.ctaText}</p>
            <div className="cta-actions">
              <button className="btn-primary" onClick={() => scrollTo("careers")}>
                {t.ctaButton}
                <ArrowUpRight size={17} />
              </button>
              <a
                className="btn-telegram"
                href={getTelegramUrl(t.telegram.defaultMsg)}
                target="_blank"
                rel="noreferrer"
              >
                <Send size={15} />
                <span>{t.telegram.openChat}</span>
              </a>
            </div>
            <span className="cta-spark">✳</span>
          </div>
        </section>
      </main>

      <footer className="footer section-wrap">
        <div className="footer-top">
          <a className="brand" href="#top">
            <span className="brand-mark">
              <BirkunLogo />
            </span>
            <span>
              {t.brand}<span className="brand-dot">.</span>
            </span>
          </a>
          <p>{t.tagline}</p>
          <div className="socials">
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
              <Instagram />
            </a>
            <a
              href={getTelegramUrl(t.telegram.defaultMsg)}
              target="_blank"
              rel="noreferrer"
              aria-label="Telegram"
            >
              <Send />
            </a>
          </div>
        </div>
        <div className="footer-apps">
          <span className="footer-apps-label">
            <Smartphone size={14} />
            {t.storeNote}
          </span>
          <div className="store-badges">
            <div className="store-badge" aria-label={`App Store — ${t.soon}`}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.32c.67-.81 1.12-1.94 1-3.07-.96.04-2.13.64-2.82 1.45-.61.71-1.15 1.86-1.01 2.96 1.08.08 2.16-.54 2.83-1.34" />
              </svg>
              <div>
                <small>{t.soon}</small>
                <b>App Store</b>
              </div>
            </div>
            <div className="store-badge" aria-label={`Google Play — ${t.soon}`}>
              <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
                <path d="M3.6 2.2a1.2 1.2 0 0 0-.4.9v17.8c0 .4.15.7.4.9l.1.1 9.95-9.95v-.2L3.7 2.1l-.1.1zm13.3 13.1-3.3-3.3v-.2l3.3-3.3.1.05 3.9 2.2c1.1.65 1.1 1.7 0 2.35l-3.9 2.2-.1-.05zM4.7 21.8l10.6-6-2.5-2.5-8.1 8.5zm0-19.6 8.1 8.5 2.5-2.5-10.6-6z" />
              </svg>
              <div>
                <small>{t.soon}</small>
                <b>Google Play</b>
              </div>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © 2026 {t.brand}. {t.rights}
          </span>
          <span>
            {t.contact} · {t.location}
          </span>
          <button onClick={() => scrollTo("top")}>{t.backToTop}</button>
        </div>
      </footer>

      {/* Floating Telegram Widget */}
      <div className="tg-float" ref={tgRef}>
        {tgOpen && (
          <div className="tg-popover" role="dialog" aria-label={t.telegram.title}>
            <div className="tg-popover-head">
              <div>
                <b>{t.telegram.title}</b>
                <p>{t.telegram.subtitle}</p>
              </div>
              <button type="button" onClick={() => setTgOpen(false)} aria-label={t.close}>
                <X size={15} />
              </button>
            </div>
            <textarea
              rows={3}
              value={tgMessage}
              onChange={(e) => setTgMessage(e.target.value)}
              placeholder={t.telegram.placeholder}
            />
            <a
              className="btn-primary full"
              href={getTelegramUrl(tgMessage.trim() || t.telegram.defaultMsg)}
              target="_blank"
              rel="noreferrer"
            >
              <Send size={14} />
              <span>{t.telegram.openChat}</span>
            </a>
          </div>
        )}
        <button
          type="button"
          className="tg-fab"
          onClick={() => setTgOpen((o) => !o)}
          aria-expanded={tgOpen}
          aria-label={t.telegram.title}
        >
          <Send size={16} />
          <span>{t.telegram.btn}</span>
        </button>
      </div>

      {/* Application Modal */}
      {modal && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModal(false);
          }}
        >
          <div className="modal" role="dialog" aria-modal="true">
            <button className="modal-close" onClick={() => setModal(false)} aria-label={t.close}>
              <X />
            </button>
            {!sent ? (
              <>
                <div className="eyebrow">
                  <span className="eyebrow-line" />
                  {t.modalTitle}
                </div>
                <h2>{t.modalText}</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSent(true);
                  }}
                >
                  <label>
                    {t.name}
                    <input
                      required
                      value={applyName}
                      onChange={(e) => setApplyName(e.target.value)}
                      placeholder={t.name}
                    />
                  </label>
                  <label>
                    {t.phone}
                    <input
                      required
                      type="tel"
                      value={applyPhone}
                      onChange={(e) => setApplyPhone(e.target.value)}
                      placeholder="+998 90 123 45 67"
                    />
                  </label>
                  <label>
                    {t.choose}
                    <select value={selected} onChange={(e) => setSelected(e.target.value)} required>
                      <option value="">—</option>
                      {t.jobs.map((j) => (
                        <option key={j[0]} value={j[0]}>
                          {j[0]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button className="btn-primary full" type="submit">
                    {t.send}
                    <ArrowRight size={16} />
                  </button>
                  <a
                    className="btn-telegram full"
                    href={getTelegramUrl(telegramApplyText)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Send size={14} />
                    <span>{t.sendTelegram}</span>
                  </a>
                </form>
              </>
            ) : (
              <div className="success-state">
                <div className="success-icon">
                  <Check />
                </div>
                <h2>{t.success}</h2>
                <div className="success-actions">
                  <a
                    className="btn-telegram"
                    href={getTelegramUrl(telegramApplyText)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Send size={14} />
                    <span>{t.sendTelegram}</span>
                  </a>
                  <button className="btn-primary" onClick={() => setModal(false)}>
                    {t.close}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Login / Register Modal */}
      {authModal && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setAuthModal(null);
          }}
        >
          <div className="modal auth-modal" role="dialog" aria-modal="true">
            <button className="modal-close" onClick={() => setAuthModal(null)} aria-label={t.close}>
              <X />
            </button>
            <div className="eyebrow">
              <span className="eyebrow-line" />
              {t.auth.eyebrow}
            </div>
            <div className="auth-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={authModal === "login"}
                className={authModal === "login" ? "auth-tab active" : "auth-tab"}
                onClick={() => openAuth("login")}
              >
                {t.auth.loginBtn}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={authModal === "register"}
                className={authModal === "register" ? "auth-tab active" : "auth-tab"}
                onClick={() => openAuth("register")}
              >
                {t.auth.registerBtn}
              </button>
            </div>
            <h2>{authModal === "login" ? t.auth.loginTitle : t.auth.registerTitle}</h2>
            <p className="auth-sub">{authModal === "login" ? t.auth.loginSub : t.auth.registerSub}</p>

            <form onSubmit={handleAuthSubmit} noValidate>
              {authModal === "register" && (
                <label>
                  {t.auth.fullName}
                  <input
                    required
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder={t.auth.fullName}
                  />
                </label>
              )}
              <label>
                {t.auth.contactLabel}
                <input
                  required
                  value={authContact}
                  onChange={(e) => setAuthContact(e.target.value)}
                  placeholder={t.auth.contactPlaceholder}
                />
              </label>
              <label>
                {t.auth.password}
                <div className="password-field">
                  <input
                    required
                    type={showPass ? "text" : "password"}
                    value={authPass}
                    onChange={(e) => setAuthPass(e.target.value)}
                    placeholder="••••••"
                  />
                  <button
                    type="button"
                    className="pass-toggle"
                    onClick={() => setShowPass((s) => !s)}
                    aria-label="Toggle password"
                  >
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </label>
              {authModal === "register" && (
                <label>
                  {t.auth.confirmPassword}
                  <input
                    required
                    type={showPass ? "text" : "password"}
                    value={authPass2}
                    onChange={(e) => setAuthPass2(e.target.value)}
                    placeholder="••••••"
                  />
                </label>
              )}

              {authError && <div className="auth-error">{authError}</div>}

              <button className="btn-primary full" type="submit">
                {authModal === "login" ? t.auth.submitLogin : t.auth.submitRegister}
                <ArrowRight size={16} />
              </button>
              <small className="auth-hint">{t.auth.demoHint}</small>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
