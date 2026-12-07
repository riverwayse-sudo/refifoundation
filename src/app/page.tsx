import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Gamepad2, HeartHandshake, Trophy } from "lucide-react";
import { refiImages } from "@/lib/media";
import { getHomeSettings, getPublishedProjects, getPublishedStories, getVerifiedImpactMetrics } from "@/lib/content";
import { SiteFooter, SiteHeader } from "./_components/site-chrome";

export const revalidate = 3600;

const work = [
  { number: "01", title: "Education & opportunity", text: "Creating practical pathways for children and young people to learn, grow and participate fully in their communities." },
  { number: "02", title: "Community support", text: "Supporting initiatives that strengthen families, local communities and the people already doing meaningful work on the ground." },
  { number: "03", title: "Sport & wellbeing", text: "Using sport, play and shared experiences to build confidence, belonging, discipline and healthier futures." },
];

export default async function Home() {
  const [settings, projects, stories, verifiedMetrics] = await Promise.all([getHomeSettings(), getPublishedProjects(), getPublishedStories(), getVerifiedImpactMetrics()]);
  const displayedWork = projects.length ? projects.slice(0, 3).map((project, index) => ({ number: String(index + 1).padStart(2, "0"), title: project.title, text: project.summary, href: "/our-work" })) : work.map((item) => ({ ...item, href: "/our-work" }));
  const heroEyebrow = settings?.heroEyebrow || "Rooted in community · Focused on possibility";
  const heroTitle = settings?.heroTitle || "Every child deserves a chance to thrive.";
  const heroDescription = settings?.heroDescription || "REFI Foundation supports practical opportunities that help children, young people and communities build stronger futures across Africa.";
  return (
    <main>
      <SiteHeader />
      <section id="top" className="refi-hero"><div className="refi-hero-media">{settings?.heroImageUrl ? <img src={settings.heroImageUrl} alt="" fetchPriority="high" /> : <Image src={refiImages.hero.src} alt={refiImages.hero.alt} fill priority sizes="100vw" />}<div className="refi-hero-overlay" /><div className="refi-hero-layer refi-hero-layer-blue" aria-hidden="true" /><div className="refi-hero-layer refi-hero-layer-gold" aria-hidden="true" /></div><div className="refi-container refi-hero-content refi-grid-12"><div className="refi-col-8"><div className="refi-eyebrow">{heroEyebrow}</div><h1 className="refi-serif">{heroTitle}</h1><p>{heroDescription}</p><div className="refi-actions"><a className="refi-button refi-button-primary" href={settings?.primaryCtaUrl || "/donate"}>{settings?.primaryCtaLabel || "Support the Foundation"} <ArrowRight size={16} /></a><a className="refi-button refi-button-secondary" href={settings?.secondaryCtaUrl || "/our-work"}>{settings?.secondaryCtaLabel || "Explore our work"}</a></div><div className="refi-hero-index" aria-hidden="true"><span>01</span><span>Opportunity begins with being seen.</span></div></div></div></section>
      <section id="about" className="refi-intro refi-reveal"><div className="refi-container refi-intro-grid refi-grid-12"><div className="refi-col-4"><div className="refi-eyebrow refi-blue-label">Why REFI</div><h2 className="refi-serif">{settings?.introHeading || "Good intentions need practical action."}</h2><div className="refi-rule" /></div><div className="refi-col-8"><p className="refi-lead">{settings?.introBody || "We believe lasting impact starts by listening to people, understanding what is already working and investing in opportunities that can make a real difference."}</p><p className="refi-body-copy">From education and community initiatives to sport and support for vulnerable children, our work is designed around dignity, participation and measurable progress.</p></div></div></section>
      <section id="work" className="refi-section refi-section-blue refi-reveal"><div className="refi-container"><div className="refi-section-head refi-grid-12"><div className="refi-col-5"><div className="refi-eyebrow">What we do</div><h2 className="refi-serif">Investing in people, not just projects.</h2></div><p className="refi-col-7">Our programmes are built around practical needs and the long-term strength of the communities they serve.</p></div><div className="refi-work-grid refi-grid-12">{displayedWork.map((item) => <a className="refi-work-card refi-col-4" href={item.href} key={item.number}><span className="refi-work-number">{item.number}</span><div><h3>{item.title}</h3><p>{item.text}</p></div><ArrowRight size={20} aria-hidden="true" /></a>)}</div></div></section>
      <section id="centres" className="refi-section refi-home-centres refi-reveal">
        <div className="refi-container">
          <div className="refi-section-head refi-grid-12">
            <div className="refi-col-5"><div className="refi-eyebrow refi-blue-label">Sport, play & participation</div><h2 className="refi-serif">Be part of the action.</h2></div>
            <p className="refi-col-7">Follow the matches you care about, or take part in games that help bring people together around a shared purpose.</p>
          </div>
          <div className="refi-centre-grid refi-grid-12">
            <article className="refi-centre-card refi-centre-match refi-col-6">
              <div className="refi-centre-icon"><Trophy size={25} aria-hidden="true" /></div>
              <span className="refi-centre-kicker">MATCH CENTRE</span>
              <h3>Follow every moment.</h3>
              <p>Fixtures, live scores and results across Nigerian football, the Premier League and the UEFA Champions League — using verified match data when the feed is available.</p>
              <Link className="refi-button refi-button-primary" href="/matches">Open Match Centre <ArrowRight size={16} /></Link>
            </article>
            <article className="refi-centre-card refi-centre-game refi-col-6">
              <div className="refi-centre-icon"><Gamepad2 size={25} aria-hidden="true" /></div>
              <span className="refi-centre-kicker">GAME CENTRE · PLAY FOR IMPACT</span>
              <h3>Play. Challenge yourself. Share the fun.</h3>
              <p>Explore quick, accessible games and invite others to take part. Playing is free; a game score is not a donation, prize or measure of funds raised.</p>
              <Link className="refi-button refi-button-primary" href="/play">Explore Game Centre <ArrowRight size={16} /></Link>
            </article>
          </div>
        </div>
      </section>
      <section id="impact" className="refi-section refi-reveal"><div className="refi-container refi-impact refi-grid-12"><div className="refi-impact-image refi-col-6"><Image src={refiImages.education.src} alt={refiImages.education.alt} fill sizes="(max-width: 800px) 100vw, 50vw" /></div><div className="refi-col-6"><div className="refi-eyebrow refi-blue-label">Impact with evidence</div><h2 className="refi-serif">Show the work. Measure what changes.</h2><p className="refi-lead refi-lead-small">The foundation will make its programmes, milestones and outcomes visible — because trust grows when people can see what support makes possible.</p><div className="refi-stat-grid">{verifiedMetrics.length ? verifiedMetrics.slice(0, 4).map((metric) => <div className="refi-stat" key={metric.id}><strong>{metric.value}</strong><span>{metric.label}{metric.context ? " · " + metric.context : ""}</span></div>) : <><div className="refi-stat"><strong>01</strong><span>Community-first programme design</span></div><div className="refi-stat"><strong>03</strong><span>Core areas of intervention</span></div><div className="refi-stat"><strong>100%</strong><span>Commitment to transparent reporting</span></div><div className="refi-stat"><strong>∞</strong><span>Potential unlocked through opportunity</span></div></>}</div><Link className="refi-button refi-button-secondary refi-button-dark" href="/impact" style={{ marginTop: 22 }}>Explore our approach</Link></div></div></section>
      <section id="stories" className="refi-section refi-stories-section refi-reveal"><div className="refi-container"><div className="refi-section-head refi-grid-12"><div className="refi-col-5"><div className="refi-eyebrow refi-blue-label">Stories</div><h2 className="refi-serif">People are the point.</h2></div><p className="refi-col-7">We will use this space to document the people, communities and moments behind the work.</p></div>{stories.length ? <div className="refi-home-cms-stories refi-grid-12">{stories.slice(0, 2).map((story) => <article className="refi-col-6" key={story.id}><span>{story.category || "REFI story"}</span><h3>{story.title}</h3>{story.excerpt && <p>{story.excerpt}</p>}<Link href={"/stories/" + story.slug}>Read story <ArrowRight size={15} /></Link></article>)}</div> : <div className="refi-stories-grid refi-grid-12"><article className="refi-story refi-col-8"><Image src={refiImages.girls.src} alt={refiImages.girls.alt} fill sizes="(max-width: 800px) 100vw, 65vw" /><div className="refi-story-content"><span>Education</span><h3>When opportunity reaches the classroom, possibility becomes visible.</h3></div></article><article className="refi-story refi-col-4"><Image src={refiImages.community.src} alt={refiImages.community.alt} fill sizes="(max-width: 800px) 100vw, 35vw" /><div className="refi-story-content"><span>Community</span><h3>Stronger futures are built together.</h3></div></article></div>}<Link className="refi-button refi-button-secondary refi-button-dark" href="/stories" style={{ marginTop: 24 }}>Read the stories <ArrowRight size={16} /></Link></div></section>
      <section id="get-involved" className="refi-cta refi-reveal"><div className="refi-container refi-cta-inner refi-grid-12"><div className="refi-col-8"><div className="refi-eyebrow refi-red-label">Get involved</div><h2 className="refi-serif">There is more than one way to help build what comes next.</h2></div><Link className="refi-button refi-button-primary refi-col-4" href="/donate"><HeartHandshake size={17} /> Support REFI</Link></div></section>
      <SiteFooter />
    </main>
  );
}
