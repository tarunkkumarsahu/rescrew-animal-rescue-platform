"use client";

import { useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Building2,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Heart,
  HeartHandshake,
  Hospital,
  Languages,
  MapPin,
  Menu,
  PawPrint,
  QrCode,
  Search,
  ShieldCheck,
  ShieldPlus,
  Siren,
  Stethoscope,
  Truck,
  Users,
  X
} from "lucide-react";
import { siteImages } from "@/lib/site-data";

const quickLinks = [
  { label: "Report an Emergency", icon: Siren, urgent: true },
  { label: "Track a Rescue", icon: MapPin },
  { label: "Find an NGO", icon: Building2 },
  { label: "Volunteer Network", icon: HeartHandshake },
  { label: "Lost & Found", icon: Search },
  { label: "Animal Healthcare", icon: Stethoscope },
  { label: "Shelter Network", icon: Hospital },
  { label: "Animal Identity", icon: QrCode },
  { label: "Rescue Resources", icon: ShieldPlus },
  { label: "Verified Volunteers", icon: Users },
  { label: "Safety & Support", icon: ShieldCheck },
  { label: "Help Centre", icon: CircleHelp }
];

const services = [
  {
    title: "Animal Emergency Reporting",
    eyebrow: "FOR CITIZENS",
    description: "Share a location and details so the right rescue team can review the situation.",
    image: siteImages.emergency,
    icon: Siren
  },
  {
    title: "Rescue Coordination",
    eyebrow: "FOR NGO NETWORKS",
    description: "Coordinate verified reports, responders, assignments and rescue progress.",
    image: siteImages.coordination,
    icon: Truck
  },
  {
    title: "Animal Healthcare",
    eyebrow: "CARE & RECOVERY",
    description: "Keep care notes, treatment updates and follow-up information connected.",
    image: siteImages.healthcare,
    icon: Stethoscope
  },
  {
    title: "Shelter & Handover",
    eyebrow: "FOR SHELTERS",
    description: "View facility information and record acknowledged animal handovers.",
    image: siteImages.shelter,
    icon: Hospital
  },
  {
    title: "Animal Identification",
    eyebrow: "DIGITAL ANIMAL ID",
    description: "Connect an animal profile with a RESCREW ID, QR code or registered microchip.",
    image: siteImages.identity,
    icon: QrCode
  },
  {
    title: "Disaster Rescue Network",
    eyebrow: "COMMUNITY RESPONSE",
    description: "Prepare coordinated support for animal rescue during local emergencies.",
    image: siteImages.disaster,
    icon: ShieldPlus
  }
];

const updates = [
  {
    category: "RESCUE NETWORK",
    title: "Building a connected network for animal rescue",
    description: "Updates from the RESCREW platform and its participating organizations.",
    image: siteImages.updateOne,
    className: "update-card--orange"
  },
  {
    category: "COMMUNITY",
    title: "Small actions can make a difference",
    description: "Learn how to report an animal emergency with useful, safe information.",
    image: siteImages.updateTwo,
    className: "update-card--photo"
  },
  {
    category: "ANIMAL WELFARE",
    title: "Care continues after the rescue",
    description: "Follow-up, shelter admission and handover are important parts of the journey.",
    image: siteImages.updateThree,
    className: "update-card--green"
  }
];

const navGroups = [
  { label: "For Citizens", items: ["Report an Emergency", "Track a Rescue", "Lost & Found"] },
  { label: "Rescue Network", items: ["NGO Directory", "Volunteer Network", "Shelter Network"] },
  { label: "Animal Welfare", items: ["Healthcare Records", "Animal Identification", "Rescue Resources"] },
  { label: "About RESCREW", items: ["Our Mission", "How It Works", "Contact"] }
];

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <main>
      <div className="top-note">
        <span className="top-note__dot" />
        Platform preview · Operational features are being developed
        <span className="top-note__right">Pilot experience · Goa, India</span>
      </div>

      <header className="site-header">
        <div className="header-main">
          <button
            className="icon-button mobile-menu-button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>

          <a className="brand" href="#" aria-label="RESCREW home">
            <span className="brand-mark"><PawPrint size={23} strokeWidth={2.4} /></span>
            <span className="brand-copy">
              <strong>RESCREW</strong>
              <small>ANIMAL RESCUE NETWORK</small>
            </span>
          </a>

          <div className="header-actions">
            <button
              className="icon-button search-trigger"
              aria-label="Search RESCREW"
              onClick={() => setSearchOpen((open) => !open)}
            >
              <Search size={19} />
            </button>
            <a className="login-link" href="#portal-access">NGO / Volunteer Access <ArrowUpRight size={14} /></a>
            <a className="header-help" href="#help"><CircleHelp size={16} /> Help</a>
          </div>
        </div>

        {searchOpen && (
          <form className="search-panel" onSubmit={(event) => event.preventDefault()}>
            <Search size={18} />
            <input aria-label="Search the RESCREW portal" placeholder="Search services, NGOs or rescue resources..." autoFocus />
            <button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search"><X size={18} /></button>
          </form>
        )}

        <nav className={menuOpen ? "main-nav main-nav--open" : "main-nav"} aria-label="Main navigation">
          {navGroups.map((group) => (
            <div className="nav-item" key={group.label}>
              <button className="nav-link" type="button">
                {group.label} <ChevronDown size={13} />
              </button>
              <div className="nav-dropdown">
                {group.items.map((item) => <a href="#services" key={item}>{item}</a>)}
              </div>
            </div>
          ))}
          <a className="nav-cta" href="#report"><Siren size={15} /> Report an Emergency</a>
        </nav>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <img className="hero__image" src={siteImages.hero} alt="Dogs together outdoors, representing the animal rescue community" />
        <div className="hero__shade" />
        <div className="hero__content">
          <span className="eyebrow eyebrow--light"><span /> PEOPLE. PAWS. PURPOSE.</span>
          <h1 id="hero-title">Every rescue<br />starts with <em>one report.</em></h1>
          <p>Bringing citizens, NGOs, volunteers and shelters together to make animal rescue more connected.</p>
          <div className="hero__actions">
            <a className="button button--orange" href="#report">Report an Emergency <ArrowUpRight size={16} /></a>
            <a className="button button--glass" href="#how-it-works">How it works <ArrowDownRight size={16} /></a>
          </div>
        </div>
        <div className="hero__bottomline">
          <span><MapPin size={14} /> Starting with a pilot network in Goa</span>
          <span>One network. A better chance at rescue.</span>
        </div>
      </section>

      <section className="featured-strip" aria-label="Featured services">
        <a href="#report" className="featured-card">
          <div className="featured-card__image" style={{ backgroundImage: `url(${siteImages.emergency})` }} />
          <span><Siren size={15} /> Emergency reporting</span>
        </a>
        <a href="#services" className="featured-card">
          <div className="featured-card__image" style={{ backgroundImage: `url(${siteImages.coordination})` }} />
          <span><Truck size={15} /> Rescue coordination</span>
        </a>
        <a href="#services" className="featured-card">
          <div className="featured-card__image" style={{ backgroundImage: `url(${siteImages.healthcare})` }} />
          <span><Heart size={15} /> Animal healthcare</span>
        </a>
        <a href="#services" className="featured-card">
          <div className="featured-card__image" style={{ backgroundImage: `url(${siteImages.shelter})` }} />
          <span><Building2 size={15} /> Shelter network</span>
        </a>
      </section>

      <section className="section quick-section" id="report">
        <div className="section-heading">
          <div>
            <span className="eyebrow">FIND WHAT YOU NEED</span>
            <h2>Quick access</h2>
          </div>
          <p>Useful services, right where you need them.</p>
        </div>
        <div className="quick-grid">
          {quickLinks.map(({ label, icon: Icon, urgent }) => (
            <a className={urgent ? "quick-link quick-link--urgent" : "quick-link"} href={urgent ? "#report" : "#services"} key={label}>
              <Icon size={17} strokeWidth={1.9} />
              <span>{label}</span>
              <ChevronRight className="quick-link__arrow" size={14} />
            </a>
          ))}
        </div>
      </section>

      <section className="section services-section" id="services">
        <div className="section-heading">
          <div>
            <span className="eyebrow">ONE CONNECTED PLATFORM</span>
            <h2>Services for every step of rescue</h2>
          </div>
          <a className="text-link" href="#how-it-works">Explore the network <ArrowRight size={15} /></a>
        </div>

        <div className="services-grid">
          {services.map(({ title, eyebrow, description, image, icon: Icon }, index) => (
            <a href="#how-it-works" className="service-card" key={title}>
              <img src={image} alt="" loading="lazy" />
              <div className="service-card__overlay" />
              <div className="service-card__content">
                <div className="service-card__meta"><span>{eyebrow}</span><Icon size={17} /></div>
                <h3>{title}</h3>
                <p>{description}</p>
                <span className="service-card__more">Learn about this service <ArrowUpRight size={14} /></span>
              </div>
              <span className="service-card__number">0{index + 1}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="how-section__inner">
          <div className="how-copy">
            <span className="eyebrow eyebrow--light">HOW RESCREW WORKS</span>
            <h2>From a concern<br />to coordinated care.</h2>
            <p>A rescue can involve many people. RESCREW helps keep the report, response and handover connected—so everyone knows what happens next.</p>
            <a href="#report" className="button button--light">Understand the process <ArrowUpRight size={16} /></a>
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
                <div><h3>{title}</h3><p>{description}</p></div>
                <ArrowUpRight size={17} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section updates-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">FROM THE NETWORK</span>
            <h2>Stories, guidance & updates</h2>
          </div>
          <a className="text-link" href="#updates">View all updates <ArrowRight size={15} /></a>
        </div>
        <div className="updates-grid" id="updates">
          {updates.map((update) => (
            <article className={`update-card ${update.className}`} key={update.title}>
              <img src={update.image} alt="" loading="lazy" />
              <div className="update-card__content">
                <span>{update.category}</span>
                <h3>{update.title}</h3>
                <p>{update.description}</p>
                <a href="#help">Read more <ArrowUpRight size={14} /></a>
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
        <a className="button button--orange" href="#portal-access">Join the network <ArrowUpRight size={16} /></a>
      </section>

      <footer className="site-footer" id="help">
        <div className="footer-main">
          <div className="footer-brand">
            <a className="brand brand--footer" href="#">
              <span className="brand-mark"><PawPrint size={23} /></span>
              <span className="brand-copy"><strong>RESCREW</strong><small>ANIMAL RESCUE NETWORK</small></span>
            </a>
            <p>Connecting people, organizations and resources to improve animal rescue and welfare.</p>
            <a className="footer-contact" href="#portal-access">Explore partnership access <ArrowUpRight size={14} /></a>
          </div>
          <div className="footer-links">
            <div><h3>For citizens</h3><a href="#report">Report an emergency</a><a href="#services">Track a rescue</a><a href="#services">Lost & Found</a><a href="#services">Rescue resources</a></div>
            <div><h3>Rescue network</h3><a href="#services">Find an NGO</a><a href="#services">Volunteer network</a><a href="#services">Shelter network</a><a href="#services">Healthcare</a></div>
            <div><h3>About</h3><a href="#how-it-works">Our approach</a><a href="#updates">Updates</a><a href="#help">Contact</a><a href="#help">Privacy & safety</a></div>
          </div>
          <div className="footer-aside">
            <span className="footer-aside__icon"><PawPrint size={24} /></span>
            <span className="eyebrow eyebrow--light">A MORE CONNECTED RESPONSE</span>
            <h3>Every animal deserves a chance.</h3>
            <p>One shared network for people who care and teams who respond.</p>
            <a href="#report">Explore RESCREW <ArrowUpRight size={14} /></a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 RESCREW · Concept and development in progress</span>
          <div><a href="#help">Privacy</a><a href="#help">Accessibility</a><a href="#help">Site information</a><span><Languages size={14} /> English</span></div>
        </div>
      </footer>
    </main>
  );
}
