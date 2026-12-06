import { useEffect, useState } from "react";
import logoSvg from "../plump-logo.svg?raw";

const logo = `data:image/svg+xml,${encodeURIComponent(logoSvg)}`;

const categories = [
  { slug: "hijab-series", name: "Hijab Series", description: "For the hijabi girl who loves a feminine silhouette. Modest, effortless, and always a little extra.", image: "photo-1583391733956-6c78276477e3" },
  { slug: "backless-series", name: "Backless Series", description: "For the girl who loves a little unexpected detail. Feminine, flattering, and effortlessly bold.", image: "photo-1539109136881-3be0616acf4b" },
  { slug: "short-kurti", name: "Short Kurti", description: "A playful take on everyday dressing. Easy, feminine, and made for effortless styling.", image: "photo-1610030469983-98e550d6193c" },
  { slug: "long-kurti", name: "Long Kurti", description: "A little more flow, a little more elegance. Timeless silhouettes with an effortlessly feminine feel.", image: "photo-1583391733981-849840e4f3f1" },
  { slug: "sleeveless", name: "Sleeveless", description: "Simple, chic, and easy to style. A fresh take on everyday femininity.", image: "photo-1534528741775-53994a69daeb" },
  { slug: "short-sleeve-spaghetti", name: "All Kurti", description: "For warmer days and effortless looks. Lightweight, feminine, and made for easy layering.", image: "photo-1529139574466-a303027c1d8b" },
];
const slides = [
  { image: "photo-1483985988355-763728e1935b", title: "A little curve, a little charm.", tagline: "Made to flatter.", note: "Feminine silhouettes with corset-back details, blending South Asian influences and batik-inspired prints into effortless everyday wear." },
  { image: "photo-1485230895905-ec40ba36b9bc", title: "A touch of tradition.", tagline: "Shaped your way.", note: "Modern South Asian-inspired pieces with flattering corset backs, bringing a little culture and a lot of femininity into everyday dressing." },
  { image: "photo-1539109136881-3be0616acf4b", title: "Feel good in your shape.", tagline: "Naturally feminine.", note: "Thoughtfully designed corset backs, effortless cuts, and a mix of South Asian and Indonesian influences for a style that feels uniquely yours." },
];
const photo = (id, width = 1000) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;
const whatsapp = "https://wa.me/6285733055593";

function SocialIcon({ kind }) {
  return kind === "shopee"
    ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16l-1.2 13H5.2L4 8Zm4-1V5a4 4 0 0 1 8 0v2h-2V5a2 2 0 0 0-4 0v2H8Z" /></svg>
    : kind === "instagram"
      ? <svg className="instagram-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.25" y="3.25" width="17.5" height="17.5" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.75" cy="6.5" r=".8" className="instagram-dot" /></svg>
    : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.6 3c.3 2.5 1.7 4 4.4 4.2v3.2a9 9 0 0 1-4.4-1.3v6.4a6.5 6.5 0 1 1-6.5-6.5c.5 0 1 .1 1.5.2v3.4a3.2 3.2 0 1 0 1.8 2.9V3h3.2Z" /></svg>;
}

function ProductGrid({ category }) {
  return <>
    <header className="site-header">
      <a className="wordmark" href="/" aria-label="Plump home"><img className="brand-logo" src={logo} alt="Plump ID" /></a>
      <nav className="top-nav" aria-label="Social links">
        <a className="icon-link" href="https://shopee.com" target="_blank" rel="noreferrer" aria-label="Shopee"><SocialIcon kind="shopee" /></a>
        <a className="icon-link" href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram"><SocialIcon kind="instagram" /></a>
        <a className="icon-link" href="https://tiktok.com" target="_blank" rel="noreferrer" aria-label="TikTok"><SocialIcon kind="tiktok" /></a>
      </nav>
    </header>
    <main className="collection-page">
      <a className="back-link" href="/">← <span>Back to Homepage</span></a>
      <p className="eyebrow collection-message">Showcase only. Shop via Shopee or WhatsApp.</p>
      <h1>{category.name}</h1>
      <p className="collection-intro">{category.description}</p>
      <div className="product-grid">{[1, 2, 3, 4, 5, 6].map((number) => {
        const image = categories[(number + categories.indexOf(category)) % categories.length].image;
        return <article className="product-card" key={number}>
          <img src={photo(image, 700)} alt={`${category.name} style ${number}`} />
          <div className="product-caption"><h2>{category.name} Look {String(number).padStart(2, "0")}</h2><span>PL-{category.slug.slice(0, 2).toUpperCase()}0{number}</span></div>
        </article>;
      })}</div>
      <footer className="page-footer"><a href={whatsapp} target="_blank" rel="noreferrer">Message us on WhatsApp ↗</a><a href="mailto:hi@plump.id">hi@plump.id</a></footer>
    </main>
  </>;
}

function HomePage() {
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setSlide((current) => (current + 1) % slides.length), 5000);
    return () => window.clearInterval(timer);
  }, []);
  return <>
    <header className="site-header">
      <a className="wordmark" href="/" aria-label="Plump home"><img className="brand-logo" src={logo} alt="Plump ID" /></a>
      <nav className="top-nav" aria-label="Main navigation">
        <a className="nav-contact" href="#contact">Contact</a>
        <a className="icon-link" href="https://shopee.com" target="_blank" rel="noreferrer" aria-label="Shopee"><SocialIcon kind="shopee" /></a>
        <a className="icon-link" href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram"><SocialIcon kind="instagram" /></a>
        <a className="icon-link" href="https://tiktok.com" target="_blank" rel="noreferrer" aria-label="TikTok"><SocialIcon kind="tiktok" /></a>
      </nav>
    </header>
    <main>
      <section className="hero" aria-label="Featured collection">
        {slides.map((item, index) => <div className={`hero-slide ${index === slide ? "is-active" : ""}`} key={item.title} style={{ backgroundImage: `url(${photo(item.image, 2000)})` }} aria-hidden={index !== slide} />)}
        <div className="hero-shade" />
        <div className="hero-copy" key={slide}><h1 className={slide === 0 ? "hero-title-smaller" : ""}>{slides[slide].title}</h1><p className="hero-tagline">{slides[slide].tagline}</p><p className="hero-description">{slides[slide].note}</p><a className="light-button" href="#collections">Explore collections <span>↘</span></a></div>
        <div className="slide-controls" aria-label="Carousel controls">{slides.map((item, index) => <button key={item.title} className={index === slide ? "active" : ""} onClick={() => setSlide(index)} aria-label={`Show slide ${index + 1}`} />)}</div>
        <span className="slide-count">0{slide + 1} <i /> 0{slides.length}</span>
      </section>
      <section className="collections-section" id="collections">
        <div className="section-heading"><div><p className="eyebrow">FIND YOUR KURTI</p><h2>Our collections</h2></div><p>A fresh take on South Asian dressing.<br />Reimagined with Indonesian flair.</p></div>
        <div className="category-grid">{categories.map((category, index) => <a className={`category-card category-${index + 1}`} href={`/?collection=${category.slug}`} target="_blank" rel="noreferrer" key={category.slug}>
          <img src={photo(category.image, 900)} alt="" /><span className="category-number">0{index + 1}</span><span className="category-title">{category.name}<b>↗</b></span>
        </a>)}</div>
      </section>
      <section className="contact-section" id="contact"><h2>Namaste</h2><p className="eyebrow">WE'RE JUST A MESSAGE AWAY</p><p>Questions about a piece? We'd love to hear from you.</p><div className="contact-links"><a href={whatsapp} target="_blank" rel="noreferrer">WhatsApp us <span>↗</span></a><a href="mailto:hi@plump.id">hi@plump.id <span>↗</span></a></div></section>
    </main>
    <footer className="site-footer"><a className="wordmark" href="/" aria-label="Plump home"><img className="brand-logo" src={logo} alt="Plump ID" /></a><p>South Asian charm. Everyday comfort.</p><span>© 2026 PLUMP</span></footer>
  </>;
}

export default function App() {
  const slug = new URLSearchParams(window.location.search).get("collection");
  const category = categories.find((item) => item.slug === slug);
  return category ? <ProductGrid category={category} /> : <HomePage />;
}
