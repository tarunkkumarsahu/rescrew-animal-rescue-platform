"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, Building2, ChevronDown, ChevronLeft,
  ChevronRight, CircleHelp, Heart, HeartHandshake, Hospital, Languages,
  MapPin, Menu, PawPrint, QrCode, Search, ShieldCheck, ShieldPlus, Siren,
  Stethoscope, Truck, Users, X
} from "lucide-react";
import { heroSlides, siteImages } from "@/lib/site-data";

type DialogKind = "report" | "track" | "access" | "directory" | "help" | "info" | null;
type DemoReport = {
  id: string;
  animalType: string;
  location: string;
  details: string;
  urgency: string;
  createdAt: string;
};

const quickLinks = [
  { label: "Report an Emergency", icon: Siren, action: "report" },
  { label: "Track a Rescue", icon: MapPin, action: "track" },
  { label: "Find an NGO", icon: Building2, action: "directory" },
  { label: "Volunteer Network", icon: HeartHandshake, action: "access" },
  { label: "Lost & Found", icon: Search, action: "info" },
  { label: "Animal Healthcare", icon: Stethoscope, action: "info" },
  { label: "Shelter Network", icon: Hospital, action: "directory" },
  { label: "Animal Identity", icon: QrCode, action: "info" },
  { label: "Rescue Resources", icon: ShieldPlus, action: "info" },
  { label: "Verified Volunteers", icon: Users, action: "access" },
  { label: "Safety & Support", icon: ShieldCheck, action: "help" },
  { label: "Help Centre", icon: CircleHelp, action: "help" }
] as const;

const services = [
  {
    title: "Animal Emergency Reporting", eyebrow: "FOR CITIZENS",
    description: "Share a location and details so the right rescue team can review the situation.",
    image: siteImages.emergency, icon: Siren,
    action: "report" as const
  },
  {
    title: "Rescue Coordination", eyebrow: "FOR NGO NETWORKS",
    description: "Coordinate verified reports, responders, assignments and rescue progress.",
    image: siteImages.coordination, icon: Truck,
    action: "access" as const
  },
  {
    title: "Animal Healthcare", eyebrow: "CARE & RECOVERY",
    description: "Keep care notes, treatment updates and follow-up information connected.",
    image: siteImages.healthcare, icon: Stethoscope,
    action: "info" as const
  },
  {
    title: "Shelter & Handover", eyebrow: "FOR SHELTERS",
    description: "View facility information and record acknowledged animal handovers.",
    image: siteImages.shelter, icon: Hospital,
    action: "directory" as const
  },
  {
    title: "Animal Identification", eyebrow: "DIGITAL ANIMAL ID",
    description: "Connect an animal profile with a RESCREW ID, QR code or registered microchip.",
    image: siteImages.identity, icon: QrCode,
    action: "info" as const
  },
  {
    title: "Disaster Rescue Network", eyebrow: "COMMUNITY RESPONSE",
    description: "Prepare coordinated support for animal rescue during local emergencies.",
    image: siteImages.disaster, icon: ShieldPlus,
    action: "info" as const
  }
];

const updates = [
  {
    category: "RESCUE NETWORK",
    title: "Building a connected network for animal rescue",
    description: "Updates from the RESCREW platform and its participating organizations.",
    image: siteImages.updateOne, className: "update-card--orange"
  },
  {
    category: "COMMUNITY",
    title: "Small actions can make a difference",
    description: "Learn how to report an animal emergency with useful, safe information.",
    image: siteImages.updateTwo, className: "update-card--photo"
  },
  {
    category: "ANIMAL WELFARE",
    title: "Care continues after the rescue",
    description: "Follow-up, shelter admission and handover are important parts of the journey.",
    image: siteImages.updateThree, className: "update-card--green"
  }
];

const navGroups = [
  { label: "For Citizens", items: ["Report an Emergency", "Track a Rescue", "Lost & Found"] },
  { label: "Rescue Network", items: ["NGO Directory", "Volunteer Network", "Shelter Network"] },
  { label: "Animal Welfare", items: ["Healthcare Records", "Animal Identification", "Rescue Resources"] },
  { label: "About RESCREW", items: ["Our Mission", "How It Works", "Contact"] }
];

const searchItems = [
  { label: "Report an Emergency", section: "SOS reporting", action: "report" as const },
  { label: "Track a Rescue", section: "Find a case using its demo reference", action: "track" as const },
  { label: "Find an NGO", section: "Organization directory preview", action: "directory" as const },
  { label: "Volunteer Network", section: "Volunteer workspace information", action: "access" as const },
  { label: "Shelter Network", section: "Shelter directory preview", action: "directory" as const },
  { label: "Animal Healthcare", section: "Care and treatment records", action: "info" as const },
  { label: "Animal Identification", section: "RESCREW ID, QR and RFID information", action: "info" as const },
  { label: "Lost & Found", section: "Lost animal support information", action: "info" as const },
  { label: "Rescue Resources", section: "Safety and rescue guidance", action: "help" as const }
];

export default function HomePage() {
  const [heroIndex, setHeroIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openNavGroup, setOpenNavGroup] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [dialog, setDialog] = useState<DialogKind>(null);
  const [infoTitle, setInfoTitle] = useState("RESCREW");
  const [infoText, setInfoText] = useState("");
  const [reportForm, setReportForm] = useState({
    animalType: "Dog", location: "", details: "", urgency: "Normal"
  });
  const [reportSaved, setReportSaved] = useState<DemoReport | null>(null);
  const [trackCode, setTrackCode] = useState("");
  const [trackedReport, setTrackedReport] = useState<DemoReport | null>(null);
  const [trackChecked, setTrackChecked] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const intervalId = window.setInterval(() => {
      setHeroIndex((current) => (current + 1) % heroSlides.length);
    }, 4000);

    return () => window.clearInterval(intervalId);
  }, []);

  const activeHeroSlide = heroSlides[heroIndex];

  const showPreviousHeroSlide = () => {
    setHeroIndex((current) => (current - 1 + heroSlides.length) % heroSlides.length);
  };

  const showNextHeroSlide = () => {
    setHeroIndex((current) => (current + 1) % heroSlides.length);
  };

  const filteredSearchItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return searchItems.slice(0, 5);
    return searchItems.filter((item) =>
      (item.label + " " + item.section).toLowerCase().includes(query)
    );
  }, [searchQuery]);

  const closeDialog = () => {
    setDialog(null);
    setReportSaved(null);
    setTrackedReport(null);
    setTrackChecked(false);
    setTrackCode("");
  };

  const openInfo = (title: string, text: string) => {
    setInfoTitle(title);
    setInfoText(text);
    setDialog("info");
  };

  const runAction = (action: string, label = "") => {
    setMenuOpen(false);
    setOpenNavGroup(null);
    if (action === "report") {
      setReportSaved(null);
      setDialog("report");
    } else if (action === "track") {
      setTrackedReport(null);
      setTrackChecked(false);
      setDialog("track");
    } else if (action === "access") {
      setDialog("access");
    } else if (action === "directory") {
      setDialog("directory");
    } else if (action === "help") {
      setDialog("help");
    } else {
      openInfo(
        label || "RESCREW service",
        label + " is part of the RESCREW roadmap. Its live records and operational tools are not connected in this website preview yet."
      );
    }
  };

  const handleReportSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!reportForm.location.trim() || !reportForm.details.trim()) return;
    const id = "RC-DEMO-" + Date.now().toString().slice(-6);
    const record: DemoReport = {
      id,
      animalType: reportForm.animalType,
      location: reportForm.location.trim(),
      details: reportForm.details.trim(),
      urgency: reportForm.urgency,
      createdAt: new Date().toISOString()
    };
    try {
      const existing = JSON.parse(window.localStorage.getItem("rescrew-demo-reports") || "[]") as DemoReport[];
      window.localStorage.setItem("rescrew-demo-reports", JSON.stringify([record, ...existing]));
      setReportSaved(record);
    } catch {
      setInfoTitle("This browser could not save the demo report");
      setInfoText("Local browser storage is unavailable. No report was sent to a rescue organization.");
      setDialog("info");
    }
  };

  const handleTrackSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTrackChecked(true);
    try {
      const existing = JSON.parse(window.localStorage.getItem("rescrew-demo-reports") || "[]") as DemoReport[];
      setTrackedReport(existing.find((item) => item.id.toLowerCase() === trackCode.trim().toLowerCase()) || null);
    } catch {
      setTrackedReport(null);
    }
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (filteredSearchItems[0]) {
      runAction(filteredSearchItems[0].action, filteredSearchItems[0].label);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  const dialogTitle =
    dialog === "report" ? "Report an animal emergency" :
    dialog === "track" ? "Track a rescue" :
    dialog === "access" ? "NGO & volunteer access" :
    dialog === "directory" ? "Rescue network directory" :
    dialog === "help" ? "RESCREW help centre" :
    infoTitle;

  return (
    <main>
      <div className="top-note">
        <span className="top-note__dot" />
        Platform preview · Operational features are being developed
        <span className="top-note__right">Pilot experience · Goa, India</span>
      </div>

      <header className="site-header">
        <div className="header-main">
          <button className="icon-button mobile-menu-button" aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>

          <a className="brand" href="#" aria-label="RESCREW home" onClick={() => { setMenuOpen(false); setSearchOpen(false); }}>
            <span className="brand-mark"><PawPrint size={23} strokeWidth={2.4} /></span>
            <span className="brand-copy"><strong>RESCREW</strong><small>ANIMAL RESCUE NETWORK</small></span>
          </a>

          <div className="header-actions">
            <button className="icon-button search-trigger" aria-label="Search RESCREW"
              aria-expanded={searchOpen} onClick={() => setSearchOpen((open) => !open)}>
              {searchOpen ? <X size={19} /> : <Search size={19} />}
            </button>
            <button className="login-link" type="button" onClick={() => runAction("access")}>
              NGO / Volunteer Access <ArrowUpRight size={14} />
            </button>
            <button className="header-help" type="button" onClick={() => runAction("help")}>
              <CircleHelp size={16} /> Help
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="search-panel-wrap">
            <form className="search-panel" onSubmit={handleSearchSubmit}>
              <Search size={18} />
              <input aria-label="Search the RESCREW portal" placeholder="Search services, NGOs or rescue resources..."
                value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} autoFocus />
              <button type="submit" aria-label="Open first search result"><ArrowRight size={17} /></button>
            </form>
            <div className="search-results">
              {filteredSearchItems.length > 0 ? filteredSearchItems.map((item) => (
                <button type="button" key={item.label} onClick={() => {
                  setSearchOpen(false); setSearchQuery(""); runAction(item.action, item.label);
                }}>
                  <span><strong>{item.label}</strong><small>{item.section}</small></span>
                  <ArrowUpRight size={15} />
                </button>
              )) : <p>No matching RESCREW services found. Try “rescue”, “NGO” or “report”.</p>}
            </div>
          </div>
        )}

        <nav className={menuOpen ? "main-nav main-nav--open" : "main-nav"} aria-label="Main navigation">
          {navGroups.map((group) => (
            <div className={openNavGroup === group.label ? "nav-item nav-item--open" : "nav-item"} key={group.label}>
              <button className="nav-link" type="button" aria-expanded={openNavGroup === group.label}
                onClick={() => setOpenNavGroup((current) => current === group.label ? null : group.label)}>
                {group.label} <ChevronDown size={13} />
              </button>
              <div className="nav-dropdown">
                {group.items.map((item) => (
                  <button type="button" key={item} onClick={() => {
                    const action = item.includes("Report") ? "report" :
                      item.includes("Track") ? "track" :
                      item.includes("NGO") || item.includes("Shelter") ? "directory" :
                      item.includes("Volunteer") ? "access" :
                      item === "Contact" ? "help" :
                      item === "How It Works" ? "info" : "info";
                    if (item === "How It Works") {
                      setMenuOpen(false); setOpenNavGroup(null);
                      document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" });
                    } else runAction(action, item);
                  }}>{item}</button>
                ))}
              </div>
            </div>
          ))}
          <button className="nav-cta" type="button" onClick={() => runAction("report")}>
            <Siren size={15} /> Report an Emergency
          </button>
        </nav>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <img key={activeHeroSlide.image} className="hero__image" src={activeHeroSlide.image} alt={activeHeroSlide.alt} />
        <div className="hero__shade" />
        <div className="hero__content">
          <span className="eyebrow eyebrow--light"><span /> PEOPLE. PAWS. PURPOSE.</span>
          <span className="hero__species-label" aria-live="polite">Now showing: {activeHeroSlide.label}</span>
          <h1 id="hero-title">Every rescue<br />starts with <em>one report.</em></h1>
          <p>From dogs and cats to cattle, birds and other community animals, RESCREW brings people and rescue teams together.</p>
          <div className="hero__actions">
            <button className="button button--orange" type="button" onClick={() => runAction("report")}>
              Report an Emergency <ArrowUpRight size={16} />
            </button>
            <a className="button button--glass" href="#how-it-works">How it works <ArrowDownRight size={16} /></a>
          </div>
        </div>
        <div className="hero__bottomline">
          <span><MapPin size={14} /> Starting with a pilot network in Goa</span>
          <span>One network. A better chance at rescue.</span>
        </div>
        <div className="hero__carousel-controls" role="group" aria-label="Animal photo slideshow controls">
          <button type="button" className="hero__carousel-arrow" onClick={showPreviousHeroSlide} aria-label="Previous animal photo">
            <ChevronLeft size={17} />
          </button>
          <div className="hero__carousel-dots">
            {heroSlides.map((slide, index) => (
              <button
                type="button"
                key={slide.label}
                className={index === heroIndex ? "hero__carousel-dot hero__carousel-dot--active" : "hero__carousel-dot"}
                onClick={() => setHeroIndex(index)}
                aria-label={`Show ${slide.label} photo`}
                aria-pressed={index === heroIndex}
              />
            ))}
          </div>
          <button type="button" className="hero__carousel-arrow" onClick={showNextHeroSlide} aria-label="Next animal photo">
            <ChevronRight size={17} />
          </button>
          <span className="hero__carousel-count">{heroIndex + 1} / {heroSlides.length}</span>
        </div>
      </section>

      <section className="featured-strip" aria-label="Featured services">
        <button type="button" className="featured-card" onClick={() => runAction("report")}>
          <div className="featured-card__image" style={{ backgroundImage: "url(" + siteImages.emergency + ")" }} />
          <span><Siren size={15} /> Emergency reporting</span>
        </button>
        <button type="button" className="featured-card" onClick={() => runAction("access")}>
          <div className="featured-card__image" style={{ backgroundImage: "url(" + siteImages.coordination + ")" }} />
          <span><Truck size={15} /> Rescue coordination</span>
        </button>
        <button type="button" className="featured-card" onClick={() => runAction("info", "Animal Healthcare")}>
          <div className="featured-card__image" style={{ backgroundImage: "url(" + siteImages.healthcare + ")" }} />
          <span><Heart size={15} /> Animal healthcare</span>
        </button>
        <button type="button" className="featured-card" onClick={() => runAction("directory")}>
          <div className="featured-card__image" style={{ backgroundImage: "url(" + siteImages.shelter + ")" }} />
          <span><Building2 size={15} /> Shelter network</span>
        </button>
      </section>

      <section className="section quick-section" id="report">
        <div className="section-heading">
          <div><span className="eyebrow">FIND WHAT YOU NEED</span><h2>Quick access</h2></div>
          <p>Useful services, right where you need them.</p>
        </div>
        <div className="quick-grid">
          {quickLinks.map(({ label, icon: Icon, action }) => (
            <button type="button" className={action === "report" ? "quick-link quick-link--urgent" : "quick-link"}
              onClick={() => runAction(action, label)} key={label}>
              <Icon size={17} strokeWidth={1.9} /><span>{label}</span><ChevronRight className="quick-link__arrow" size={14} />
            </button>
          ))}
        </div>
      </section>

      <section className="section services-section" id="services">
        <div className="section-heading">
          <div><span className="eyebrow">ONE CONNECTED PLATFORM</span><h2>Services for every step of rescue</h2></div>
          <a className="text-link" href="#how-it-works">Explore the network <ArrowRight size={15} /></a>
        </div>
        <div className="services-grid">
          {services.map(({ title, eyebrow, description, image, icon: Icon, action }, index) => (
            <button type="button" onClick={() => runAction(action, title)} className="service-card" key={title}>
              <img src={image} alt="" loading="lazy" />
              <div className="service-card__overlay" />
              <div className="service-card__content">
                <div className="service-card__meta"><span>{eyebrow}</span><Icon size={17} /></div>
                <h3>{title}</h3><p>{description}</p>
                <span className="service-card__more">Explore this service <ArrowUpRight size={14} /></span>
              </div>
              <span className="service-card__number">0{index + 1}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="how-section__inner">
          <div className="how-copy">
            <span className="eyebrow eyebrow--light">HOW RESCREW WORKS</span>
            <h2>From a concern<br />to coordinated care.</h2>
            <p>A rescue can involve many people. RESCREW helps keep the report, response and handover connected—so everyone knows what happens next.</p>
            <button type="button" className="button button--light" onClick={() => runAction("report")}>
              Try the report preview <ArrowUpRight size={16} />
            </button>
          </div>
          <div className="steps-list">
            {[
              ["01", "Report", "A citizen shares the animal's situation and location."],
              ["02", "Review", "A verified organization reviews the report."],
              ["03", "Coordinate", "A suitable responder is assigned and updates progress."],
              ["04", "Care & handover", "The receiving shelter or care team acknowledges the handover."]
            ].map(([number, title, description]) => (
              <div className="step-row" key={number}>
                <span className="step-row__number">{number}</span>
                <div><h3>{title}</h3><p>{description}</p></div><ArrowUpRight size={17} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section updates-section">
        <div className="section-heading">
          <div><span className="eyebrow">FROM THE NETWORK</span><h2>Stories, guidance & updates</h2></div>
          <button className="text-link" type="button" onClick={() => runAction("info", "Network updates")}>
            View all updates <ArrowRight size={15} />
          </button>
        </div>
        <div className="updates-grid" id="updates">
          {updates.map((update) => (
            <article className={"update-card " + update.className} key={update.title}>
              <img src={update.image} alt="" loading="lazy" />
              <div className="update-card__content">
                <span>{update.category}</span><h3>{update.title}</h3><p>{update.description}</p>
                <button type="button" onClick={() => openInfo(update.title, update.description + " Detailed articles and live network updates will be added as the platform develops.")}>
                  Read more <ArrowUpRight size={14} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="join-banner" id="portal-access">
        <div className="join-banner__icon"><HeartHandshake size={27} /></div>
        <div>
          <span className="eyebrow">BETTER TOGETHER</span>
          <h2>Be part of the rescue network.</h2>
          <p>NGO and volunteer workspaces are being developed. Join the network as the platform takes shape.</p>
        </div>
        <button className="button button--orange" type="button" onClick={() => runAction("access")}>
          Explore access <ArrowUpRight size={16} />
        </button>
      </section>

      <footer className="site-footer" id="help">
        <div className="footer-main">
          <div className="footer-brand">
            <a className="brand brand--footer" href="#">
              <span className="brand-mark"><PawPrint size={23} /></span>
              <span className="brand-copy"><strong>RESCREW</strong><small>ANIMAL RESCUE NETWORK</small></span>
            </a>
            <p>Connecting people, organizations and resources to improve animal rescue and welfare.</p>
            <button className="footer-contact" type="button" onClick={() => runAction("access")}>Explore partnership access <ArrowUpRight size={14} /></button>
          </div>
          <div className="footer-links">
            <div><h3>For citizens</h3>
              <button type="button" onClick={() => runAction("report")}>Report an emergency</button>
              <button type="button" onClick={() => runAction("track")}>Track a rescue</button>
              <button type="button" onClick={() => runAction("info", "Lost & Found")}>Lost & Found</button>
              <button type="button" onClick={() => runAction("help")}>Rescue resources</button>
            </div>
            <div><h3>Rescue network</h3>
              <button type="button" onClick={() => runAction("directory")}>Find an NGO</button>
              <button type="button" onClick={() => runAction("access")}>Volunteer network</button>
              <button type="button" onClick={() => runAction("directory")}>Shelter network</button>
              <button type="button" onClick={() => runAction("info", "Animal Healthcare")}>Healthcare</button>
            </div>
            <div><h3>About</h3>
              <a href="#how-it-works">Our approach</a>
              <a href="#updates">Updates</a>
              <button type="button" onClick={() => runAction("help")}>Contact</button>
              <button type="button" onClick={() => runAction("help")}>Privacy & safety</button>
            </div>
          </div>
          <div className="footer-aside">
            <span className="footer-aside__icon"><PawPrint size={24} /></span>
            <span className="eyebrow eyebrow--light">A MORE CONNECTED RESPONSE</span>
            <h3>Every animal deserves a chance.</h3>
            <p>One shared network for people who care and teams who respond.</p>
            <button type="button" onClick={() => runAction("report")}>Explore RESCREW <ArrowUpRight size={14} /></button>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 RESCREW · Concept and development in progress</span>
          <div>
            <button type="button" onClick={() => runAction("help")}>Privacy</button>
            <button type="button" onClick={() => runAction("help")}>Accessibility</button>
            <button type="button" onClick={() => runAction("help")}>Site information</button>
            <span><Languages size={14} /> English</span>
          </div>
        </div>
      </footer>

      {dialog && (
        <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeDialog();
        }}>
          <section className="dialog-card" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
            <div className="dialog-heading">
              <div><span className="eyebrow">RESCREW · WEBSITE PREVIEW</span><h2 id="dialog-title">{dialogTitle}</h2></div>
              <button type="button" className="dialog-close" onClick={closeDialog} aria-label="Close dialog"><X size={20} /></button>
            </div>

            {dialog === "report" && (
              reportSaved ? (
                <div className="dialog-result">
                  <span className="dialog-result__icon"><Siren size={23} /></span>
                  <h3>Demo report saved in this browser</h3>
                  <p>Your preview reference is <strong>{reportSaved.id}</strong>.</p>
                  <p className="dialog-warning">This is only a local demo. It has NOT been sent to an NGO, volunteer, veterinarian or emergency service. Do not rely on it for a real emergency.</p>
                  <button type="button" className="button button--orange" onClick={() => {
                    setTrackCode(reportSaved.id); setTrackChecked(true); setTrackedReport(reportSaved); setDialog("track");
                  }}>View this demo report</button>
                </div>
              ) : (
                <>
                  <p className="dialog-intro">Try the proposed SOS form. The information stays in this browser as a demo record.</p>
                  <div className="dialog-warning">Preview only — this form does not dispatch help or notify a rescue team.</div>
                  <form className="dialog-form" onSubmit={handleReportSubmit}>
                    <label>Animal type
                      <select value={reportForm.animalType} onChange={(event) => setReportForm({ ...reportForm, animalType: event.target.value })}>
                        <option>Dog</option><option>Cat</option><option>Bird</option><option>Other community animal</option>
                      </select>
                    </label>
                    <label>Location or nearby landmark
                      <input required value={reportForm.location} onChange={(event) => setReportForm({ ...reportForm, location: event.target.value })} placeholder="e.g. Panaji market, near the bus stop" />
                    </label>
                    <label>What is happening?
                      <textarea required rows={3} value={reportForm.details} onChange={(event) => setReportForm({ ...reportForm, details: event.target.value })} placeholder="Describe the animal's condition and what help may be needed..." />
                    </label>
                    <label>Urgency
                      <select value={reportForm.urgency} onChange={(event) => setReportForm({ ...reportForm, urgency: event.target.value })}>
                        <option>Normal</option><option>Urgent</option><option>Critical</option>
                      </select>
                    </label>
                    <button type="submit" className="button button--orange">Save demo report <ArrowUpRight size={15} /></button>
                  </form>
                </>
              )
            )}

            {dialog === "track" && (
              <>
                <p className="dialog-intro">Enter a reference created by the SOS form in this same browser.</p>
                <form className="dialog-form dialog-form--inline" onSubmit={handleTrackSubmit}>
                  <label>Demo case reference
                    <input value={trackCode} onChange={(event) => setTrackCode(event.target.value)} placeholder="RC-DEMO-123456" required />
                  </label>
                  <button type="submit" className="button button--orange">Search</button>
                </form>
                {trackChecked && (
                  trackedReport ? (
                    <div className="tracking-result">
                      <div className="tracking-result__top"><strong>{trackedReport.id}</strong><span>Saved locally · Demo</span></div>
                      <h3>{trackedReport.animalType} report</h3>
                      <p><MapPin size={14} /> {trackedReport.location}</p>
                      <p>{trackedReport.details}</p>
                      <div className="tracking-status"><span /> Demo status: Awaiting review (not sent to a rescue team)</div>
                    </div>
                  ) : <p className="dialog-warning">No matching demo report found in this browser. Create one using “Report an Emergency” first.</p>
                )}
              </>
            )}

            {dialog === "access" && (
              <>
                <p className="dialog-intro">The NGO and volunteer workspaces are planned, but account registration and sign-in are not connected yet.</p>
                <div className="access-options">
                  <div><Building2 size={22} /><strong>NGO / Shelter</strong><p>Organization verification, rescue queue and shelter coordination.</p></div>
                  <div><HeartHandshake size={22} /><strong>Volunteer</strong><p>Volunteer profile, availability, assignments and rescue updates.</p></div>
                </div>
                <div className="dialog-warning">No account has been created and no credentials are being collected in this preview.</div>
              </>
            )}

            {dialog === "directory" && (
              <>
                <p className="dialog-intro">The NGO and shelter directory interface is being prepared for the Goa pilot.</p>
                <div className="empty-state"><Building2 size={28} /><strong>No verified organizations listed yet</strong><p>We will show organizations here after onboarding and verification are implemented. We are not displaying made-up NGO listings.</p></div>
                <button type="button" className="button button--orange" onClick={() => setDialog("access")}>Organization access information</button>
              </>
            )}

            {dialog === "help" && (
              <>
                <p className="dialog-intro">This preview demonstrates the planned rescue journey, but it is not an emergency-response service.</p>
                <div className="help-list">
                  <p><strong>For a real animal emergency:</strong> contact a local animal rescue organization or veterinary service directly. This preview cannot dispatch assistance.</p>
                  <p><strong>For website feedback:</strong> share which screen or interaction needs improvement with the RESCREW development team.</p>
                  <p><strong>For privacy:</strong> demo SOS records are saved only in this browser's local storage and can be removed by clearing this site's browser data.</p>
                </div>
              </>
            )}

            {dialog === "info" && (
              <>
                <p className="dialog-intro">{infoText}</p>
                <div className="empty-state"><PawPrint size={28} /><strong>This feature is not live yet</strong><p>We are building the backend workflows and verified partner network before enabling operational use.</p></div>
                <button type="button" className="button button--orange" onClick={() => setDialog("help")}>Preview guidance</button>
              </>
            )}
            <div className="dialog-footer"><span>Concept preview · Not for emergency dispatch</span><button type="button" onClick={closeDialog}>Close</button></div>
          </section>
        </div>
      )}
    </main>
  );
}
