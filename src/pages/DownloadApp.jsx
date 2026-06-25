/**
 * DownloadApp – APK download page for Pizza Bite Cafe.
 * Matches the site's Killarney Green theme, Poppins/Inter fonts,
 * and existing Navbar + Footer layout.
 */
import { useEffect, useRef } from 'react';
import { FiDownload, FiSmartphone, FiShield, FiTruck, FiTag, FiCheckCircle, FiSettings } from 'react-icons/fi';
import { GiPizzaSlice } from 'react-icons/gi';
import '../styles/download.css';

/* ── helpers ── */
const useScrollReveal = (selector) => {
    useEffect(() => {
        const els = document.querySelectorAll(selector);
        const observer = new IntersectionObserver(
            (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('revealed')),
            { threshold: 0.15 }
        );
        els.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, [selector]);
};

/* ── data ── */
const FEATURES = [
    { icon: <FiSmartphone />, title: 'Easy Online Ordering', desc: 'Browse our full menu and place orders in just a few taps — fast, simple, and accurate every time.' },
    { icon: <FiTruck />, title: 'Live Order Tracking', desc: 'Know exactly where your pizza is with real-time status updates from kitchen to your doorstep.' },
    { icon: <FiShield />, title: 'Secure Payments', desc: 'Pay safely with UPI, cards, or cash-on-delivery. Your data is always protected.' },
    { icon: <FiTag />, title: 'Exclusive App Offers', desc: 'Unlock app-only deals, loyalty rewards, and early access to new menu items.' },
];

const STEPS = [
    { num: '01', icon: <FiDownload />, title: 'Download the APK', desc: 'Tap the download button below and save the PizzaBiteCafe.apk file to your device.' },
    { num: '02', icon: <FiSettings />, title: 'Enable Unknown Sources', desc: 'Go to Settings → Security → enable "Install from Unknown Sources" (or "Install unknown apps").' },
    { num: '03', icon: <GiPizzaSlice />, title: 'Install & Enjoy!', desc: 'Open the downloaded file, tap Install, and start ordering your favourite pizzas!' },
];

/* ────────────────────────────────────────────── */

const DownloadApp = () => {
    useScrollReveal('.reveal');

    return (
        <main className="da-page">

            {/* ── HERO ── */}
            <section className="da-hero">
                {/* decorative blobs */}
                <span className="da-blob da-blob--1" aria-hidden />
                <span className="da-blob da-blob--2" aria-hidden />

                <div className="container da-hero__inner">
                    {/* App icon */}
                    <div className="da-hero__logo-wrap">
                        <img src="/logo.png" alt="Pizza Bite Cafe App Icon" className="da-hero__logo" />
                        <span className="da-hero__badge">
                            <FiCheckCircle /> Android App
                        </span>
                    </div>

                    <div className="da-hero__content">
                        <p className="da-hero__eyebrow">Download Now</p>
                        <h1 className="da-hero__title">Pizza Bite Cafe</h1>
                        <p className="da-hero__tagline">
                            Order Your Favorite Pizza<br className="da-br" /> Anytime, Anywhere!
                        </p>

                        {/* Meta pills */}
                        <div className="da-hero__meta">
                            <span className="da-meta-pill"><GiPizzaSlice /> Version&nbsp;1.0</span>
                            <span className="da-meta-pill"><FiSmartphone /> Android&nbsp;7.0+</span>
                            <span className="da-meta-pill"><FiShield /> Safe&nbsp;&amp;&nbsp;Secure</span>
                        </div>

                        <a
                            href="https://github.com/KspHarsh/KspHarsh/releases/download/v1.0/PizzaBiteCafe.apk"
                            className="da-hero__btn btn btn-accent btn-lg"
                        >
                            <FiDownload className="da-btn-icon" />
                            Download APK
                        </a>

                        <p className="da-hero__note">Free · No subscriptions · No sign-up required to download</p>
                    </div>
                </div>

                {/* wave divider */}
                <div className="da-wave" aria-hidden>
                    <svg viewBox="0 0 1440 80" preserveAspectRatio="none">
                        <path d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z" fill="var(--bg-secondary)" />
                    </svg>
                </div>
            </section>

            {/* ── FEATURES ── */}
            <section className="da-features section" style={{ background: 'var(--bg-secondary)' }}>
                <div className="container">
                    <p className="da-label reveal">Why Choose Our App?</p>
                    <h2 className="section-title text-center reveal">Packed with Premium Features</h2>
                    <p className="section-subtitle text-center reveal">Everything you need to enjoy pizza the smarter way</p>

                    <div className="da-features__grid">
                        {FEATURES.map((f, i) => (
                            <div
                                key={f.title}
                                className="da-feature-card reveal"
                                style={{ animationDelay: `${i * 0.1}s` }}
                            >
                                <span className="da-feature-icon">{f.icon}</span>
                                <h3>{f.title}</h3>
                                <p>{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── INSTALL STEPS ── */}
            <section className="da-steps section">
                <div className="container">
                    <p className="da-label reveal">Get Started</p>
                    <h2 className="section-title text-center reveal">3 Easy Installation Steps</h2>
                    <p className="section-subtitle text-center reveal">Up and running in under a minute</p>

                    <div className="da-steps__list">
                        {STEPS.map((s, i) => (
                            <div key={s.num} className="da-step reveal" style={{ animationDelay: `${i * 0.15}s` }}>
                                <div className="da-step__num">{s.num}</div>
                                <div className="da-step__icon">{s.icon}</div>
                                <div className="da-step__body">
                                    <h3>{s.title}</h3>
                                    <p>{s.desc}</p>
                                </div>
                                {i < STEPS.length - 1 && <span className="da-step__connector" aria-hidden />}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── VERSION INFO ── */}
            <section className="da-version section" style={{ background: 'var(--bg-secondary)' }}>
                <div className="container">
                    <p className="da-label reveal">Release Details</p>
                    <h2 className="section-title text-center reveal">App Information</h2>

                    <div className="da-version__grid">
                        {[
                            { label: 'App Name', value: 'Pizza Bite Cafe' },
                            { label: 'Version', value: '1.0 (Stable)' },
                            { label: 'Required Android', value: 'Android 7.0 (Nougat) or higher' },
                            { label: 'File Name', value: 'PizzaBiteCafe.apk' },
                            { label: 'SHA-256 Hash', value: 'b1f60fc1911261a5e4118648ae691895453b0a6354d2acb179bfe8c18ba16f3b' },
                            { label: 'Category', value: 'Food & Drink' },
                            { label: 'Last Updated', value: 'February 2026' },
                        ].map((r) => (
                            <div key={r.label} className="da-version__row reveal">
                                <span className="da-version__label">{r.label}</span>
                                <span className="da-version__value">{r.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── CTA BANNER ── */}
            <section className="da-cta">
                <div className="container da-cta__inner">
                    <div className="da-cta__text reveal">
                        <GiPizzaSlice className="da-cta__pizza" />
                        <h2>Ready to Order?</h2>
                        <p>Download the app now and get your first order placed in minutes.</p>
                    </div>
                    <a
                        href="https://github.com/KspHarsh/KspHarsh/releases/download/v1.0/PizzaBiteCafe.apk"
                        className="da-cta__btn btn btn-accent btn-lg reveal"
                    >
                        <FiDownload />
                        Download APK Free
                    </a>
                </div>
            </section>

        </main>
    );
};

export default DownloadApp;
