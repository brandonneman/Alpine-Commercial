import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import '../styles/landing.css';

function LandingPage() {
  const navRef = useRef(null);
  const stripRef = useRef(null);

  // Carousel state for listing cards
  const [lcStates, setLcStates] = useState({});
  // Carousel state for tenant cards
  const [tcStates, setTcStates] = useState({});
  // Carousel state for portfolio tiles
  const [tileStates, setTileStates] = useState({});

  // Nav scroll listener
  useEffect(() => {
    const handleScroll = () => {
      if (navRef.current) {
        navRef.current.classList.toggle('scrolled', window.scrollY > 60);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Photo strip drag-to-scroll
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;

    let isDown = false;
    let startX;
    let scrollLeft;

    const onMouseDown = (e) => {
      isDown = true;
      strip.classList.add('grabbing');
      startX = e.pageX - strip.offsetLeft;
      scrollLeft = strip.scrollLeft;
    };
    const onMouseLeave = () => {
      isDown = false;
      strip.classList.remove('grabbing');
    };
    const onMouseUp = () => {
      isDown = false;
      strip.classList.remove('grabbing');
    };
    const onMouseMove = (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - strip.offsetLeft;
      const walk = (x - startX) * 2;
      strip.scrollLeft = scrollLeft - walk;
    };

    strip.addEventListener('mousedown', onMouseDown);
    strip.addEventListener('mouseleave', onMouseLeave);
    strip.addEventListener('mouseup', onMouseUp);
    strip.addEventListener('mousemove', onMouseMove);

    return () => {
      strip.removeEventListener('mousedown', onMouseDown);
      strip.removeEventListener('mouseleave', onMouseLeave);
      strip.removeEventListener('mouseup', onMouseUp);
      strip.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  // Listing card carousel handler
  const handleLcCarousel = useCallback((id, slideCount, dir) => {
    setLcStates((prev) => {
      const current = prev[id] !== undefined ? prev[id] : 0;
      const next = (current + dir + slideCount) % slideCount;
      return { ...prev, [id]: next };
    });
  }, []);

  // Tenant card carousel handler
  const handleTcCarousel = useCallback((id, slideCount, dir) => {
    setTcStates((prev) => {
      const current = prev[id] !== undefined ? prev[id] : 0;
      const next = (current + dir + slideCount) % slideCount;
      return { ...prev, [id]: next };
    });
  }, []);

  // Portfolio tile carousel handler
  const handleTileCarousel = useCallback((id, slideCount, dir) => {
    setTileStates((prev) => {
      const current = prev[id] !== undefined ? prev[id] : 0;
      const next = (current + dir + slideCount) % slideCount;
      return { ...prev, [id]: next };
    });
  }, []);

  // Helper to get active index with default 0
  const lcIndex = (id) => lcStates[id] || 0;
  const tcIndex = (id) => tcStates[id] || 0;
  const tileIndex = (id) => tileStates[id] || 0;

  return (
    <>
      {/* NAVIGATION */}
      <nav id="main-nav" ref={navRef}>
        <a href="#hero" className="nav-logo">Alpine Commercial</a>
        <div className="nav-links">
          <a href="#services">Services</a>
          <a href="#listings">Listings</a>
          <a href="#portfolio">Portfolio</a>
          <a href="#tenants">Tenants</a>
          <a href="#work">Work</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
          <Link to="/login">Sign In</Link>
        </div>
      </nav>

      {/* HERO */}
      <section id="hero">
        <div className="hero-mark">
          <svg width="72" height="64" viewBox="0 0 72 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M36 4L4 60H68L36 4Z" stroke="#F5F2ED" strokeWidth="1.2" fill="none" strokeLinejoin="round" />
            <path d="M21 34L36 16L51 34" stroke="#F5F2ED" strokeWidth="1.2" fill="none" strokeLinejoin="round" />
            <path d="M29 25L31.5 27.5" stroke="#F5F2ED" strokeWidth="1.1" strokeLinecap="round" />
            <path d="M43 25L40.5 27.5" stroke="#F5F2ED" strokeWidth="1.1" strokeLinecap="round" />
            <path d="M31.5 27.5Q36 23 40.5 27.5" stroke="#F5F2ED" strokeWidth="0.9" fill="none" />
          </svg>
        </div>
        <div className="hero-wordmark">Alpine Commercial</div>
        <div className="hero-city">Los Angeles</div>
        <div className="hero-rule"></div>
        <div className="hero-desc">
          The brokerage for brands and buildings<br />
          that define the culture of Los Angeles.
        </div>
        <div className="hero-cta">
          <a href="#contact">Get in touch &rarr;</a>
        </div>
        <div className="hero-scroll">Scroll to explore</div>
      </section>

      {/* PHOTO STRIP */}
      <div className="photo-strip" id="photo-strip" ref={stripRef}>
        <div className="photo-panel photo-a">
          <img className="panel-img" style={{ objectPosition: 'center 60%' }} src="/images/img-00-6553a66c.png" alt="Erewhon, Beverly Hills" />
          <div className="photo-inner"><div className="photo-neighborhood">Beverly Hills</div><div className="photo-tag">Los Angeles</div></div>
        </div>
        <div className="photo-panel photo-b">
          <img className="panel-img" style={{ objectPosition: 'center center' }} src="/images/img-01-6553a66c.png" alt="Toteme, West Hollywood" />
          <div className="photo-inner"><div className="photo-neighborhood">West Hollywood</div><div className="photo-tag">Los Angeles</div></div>
        </div>
        <div className="photo-panel photo-c">
          <img className="panel-img" style={{ objectPosition: 'left center' }} src="/images/img-02-6553a66c.jpg" alt="Sunset Row, Silver Lake" />
          <div className="photo-inner"><div className="photo-neighborhood">Silver Lake</div><div className="photo-tag">Los Angeles</div></div>
        </div>
        <div className="photo-panel photo-d">
          <img className="panel-img" style={{ objectPosition: 'center center' }} src="/images/img-03-71d86f11.jpg" alt="Venice" />
          <div className="photo-inner"><div className="photo-neighborhood">Venice</div><div className="photo-tag">Los Angeles</div></div>
        </div>
        <div className="photo-panel photo-f">
          <img className="panel-img" style={{ objectPosition: 'center center' }} src="/images/img-04-6553a66c.png" alt="Hollywood" />
          <div className="photo-inner"><div className="photo-neighborhood">Hollywood</div><div className="photo-tag">Los Angeles</div></div>
        </div>
        <div className="photo-panel photo-e">
          <img className="panel-img" style={{ objectPosition: 'center 55%' }} src="/images/img-05-5f3e0383.jpg" alt="Brentwood" />
          <div className="photo-inner"><div className="photo-neighborhood">Brentwood</div><div className="photo-tag">Los Angeles</div></div>
        </div>
      </div>

      {/* SERVICES */}
      <section className="section" id="services">
        <div className="sec-label">What we do</div>
        <div className="services-header">
          <div className="sec-title">Three disciplines.<br />One standard.</div>
          <div className="sec-body">Alpine Commercial works at the intersection of real estate and brand {'\u2014'} finding the right space for operators who care about where they land, and the right tenants for owners who care about what they build. Founder-operated and selective by design. Every client works directly with the principal.</div>
        </div>
        <div className="services-list">
          <div className="service-row">
            <div className="svc-num">01</div>
            <div className="svc-name">Landlord Representation</div>
            <div className="svc-desc">We represent landlords and developers who want more than occupancy {'\u2014'} they want the right tenant. Alpine brings a curatorial eye to leasing, sourcing operators and brands that elevate an asset and hold long-term. Active across retail, creative office, and mixed-use corridors in Los Angeles.</div>
            <div className="svc-arrow">{'\u2192'}</div>
          </div>
          <div className="service-row">
            <div className="svc-num">02</div>
            <div className="svc-name">Tenant Representation</div>
            <div className="svc-desc">We represent brands and operators for whom location is an expression of identity, not just a lease. First stores, flagship searches, and expansion strategy {'\u2014'} we know which spaces are available before they hit the market, and how to position a brand to get them.</div>
            <div className="svc-arrow">{'\u2192'}</div>
          </div>
          <div className="service-row">
            <div className="svc-num">03</div>
            <div className="svc-name">Investment Sales</div>
            <div className="svc-desc">Acquisitions and dispositions across retail, creative office, and mixed-use assets in Los Angeles. We work with owners and investors who are building for the long term {'\u2014'} sourcing off-market opportunities and executing with the same rigor we bring to every lease.</div>
            <div className="svc-arrow">{'\u2192'}</div>
          </div>
        </div>
      </section>

      {/* CURRENT LISTINGS */}
      <section id="listings">
        <div className="sec-label">Current listings</div>
        <div className="listings-header">
          <div className="sec-title">Active Listings</div>
          <div className="sec-body">Properties currently available through Alpine Commercial. Inquire directly for additional details, tour availability, and deal structure.</div>
        </div>
        <div className="listings-grid">

          {/* 3101 W Exposition Blvd */}
          <div className="listing-card listing-card-with-photo">
            <div className="listing-tag">For Sublease</div>
            <div className="listing-card-photo" id="lc-3101">
              <div className="lc-carousel">
                <div className={`lc-slide${lcIndex('lc-3101') === 0 ? ' lc-slide-active' : ''}`}>
                  <img className="lc-img" src="/images/img-06-6553a66c.png" alt="3101 W Exposition Blvd" />
                </div>
              </div>
            </div>
            <div className="listing-card-info">
              <div className="listing-status"><span className="listing-status-dot "></span>Available Now</div>
              <div className="listing-address">3101 W Exposition Blvd</div>
              <div className="listing-neighborhood">West Adams &middot; Los Angeles</div>
              <div className="listing-desc">Former Sweetgreen campus headquarters available for sublease in one of Los Angeles's fastest-growing creative and commercial districts. Phase 1 available immediately {'\u2014'} ideal for a single large user or creative enterprise tenant.</div>
              <div className="listing-specs">
                <div><div className="listing-spec-label">Size</div><div className="listing-spec-val">57,681 SF</div></div>
                <div><div className="listing-spec-label">Term</div><div className="listing-spec-val">Through Feb 2032</div></div>
                <div><div className="listing-spec-label">Type</div><div className="listing-spec-val">Creative Office</div></div>
              </div>
              <div className="listing-loopnet">
                <a href="https://www.loopnet.com/Listing/3101-3102W-Exposition-Blvd-Los-Angeles-CA/35748958/" target="_blank" rel="noopener noreferrer">View on LoopNet {'\u2197'}</a>
              </div>
            </div>
          </div>

          {/* 3300 W Sunset Blvd */}
          <div className="listing-card listing-card-with-photo">
            <div className="listing-tag">Space Available</div>
            <div className="listing-card-photo" id="lc-3300">
              <div className="lc-carousel">
                <div className={`lc-slide${lcIndex('lc-3300') === 0 ? ' lc-slide-active' : ''}`}>
                  <img className="lc-img" src="/images/img-07-6553a66c.jpg" alt="3300 W Sunset Blvd" />
                </div>
              </div>
            </div>
            <div className="listing-card-info">
              <div className="listing-status"><span className="listing-status-dot pending"></span>Leasing Now</div>
              <div className="listing-address">3300 W Sunset Blvd</div>
              <div className="listing-neighborhood">Silver Lake &middot; Los Angeles</div>
              <div className="listing-desc">Anchor retail position at Sunset Row {'\u2014'} one of Silver Lake's most active mixed-use corridors. Opportunity to join a curated roster of category-defining brands.</div>
              <div className="listing-tenant-row">
                <span className="listing-tenant-tag">Loquat</span>
                <span className="listing-tenant-tag">AKILA</span>
                <span className="listing-tenant-tag">Baggu</span>
                <span className="listing-tenant-tag">New Balance</span>
                <span className="listing-tenant-tag">DS &amp; Durga</span>
                <span className="listing-tenant-tag">Bar di Bello</span>
              </div>
              <div className="listing-specs">
                <div><div className="listing-spec-label">Size</div><div className="listing-spec-val">13,000 SF</div></div>
                <div><div className="listing-spec-label">Type</div><div className="listing-spec-val">Retail / F&amp;B</div></div>
                <div><div className="listing-spec-label">Market</div><div className="listing-spec-val">Silver Lake</div></div>
              </div>
              <div className="listing-loopnet">
                <a href="https://www.loopnet.com/Listing/3300-W-Sunset-Blvd-Los-Angeles-CA/25959046/" target="_blank" rel="noopener noreferrer">View on LoopNet {'\u2197'}</a>
              </div>
            </div>
          </div>

          {/* 3225 W Sunset Blvd */}
          <div className="listing-card listing-card-with-photo">
            <div className="listing-tag">Space Available</div>
            <div className="listing-card-photo" id="lc-3225">
              <div className="lc-carousel">
                <div className={`lc-slide${lcIndex('lc-3225') === 0 ? ' lc-slide-active' : ''}`}>
                  <img className="lc-img" src="/images/img-08-6553a66c.jpg" alt="3225 W Sunset Blvd" />
                </div>
              </div>
            </div>
            <div className="listing-card-info">
              <div className="listing-status"><span className="listing-status-dot pending"></span>Leasing Now</div>
              <div className="listing-address">3225 W Sunset Blvd</div>
              <div className="listing-neighborhood">Silver Lake &middot; Los Angeles</div>
              <div className="listing-desc">Retail space on Sunset Boulevard in Silver Lake, steps from the Sunset Row corridor. Currently home to OPEN Mindfulness {'\u2014'} additional retail space available for the right operator.</div>
              <div className="listing-tenant-row"><span className="listing-tenant-tag">OPEN</span></div>
              <div className="listing-specs">
                <div><div className="listing-spec-label">Size</div><div className="listing-spec-val">13,500 SF</div></div>
                <div><div className="listing-spec-label">Type</div><div className="listing-spec-val">Retail</div></div>
                <div><div className="listing-spec-label">Market</div><div className="listing-spec-val">Silver Lake</div></div>
              </div>
              <div className="listing-loopnet">
                <a href="https://www.loopnet.com/Listing/3225-W-Sunset-Blvd-Los-Angeles-CA/30475469/" target="_blank" rel="noopener noreferrer">View on LoopNet {'\u2197'}</a>
              </div>
            </div>
          </div>

          {/* 3210 W Sunset Blvd */}
          <div className="listing-card listing-card-with-photo">
            <div className="listing-tag">Space Available</div>
            <div className="listing-card-photo" id="lc-3210">
              <div className="lc-carousel">
                <div className={`lc-slide${lcIndex('lc-3210') === 0 ? ' lc-slide-active' : ''}`}>
                  <img className="lc-img" src="/images/img-09-6553a66c.jpg" alt="3210 W Sunset Blvd" />
                </div>
              </div>
            </div>
            <div className="listing-card-info">
              <div className="listing-status"><span className="listing-status-dot pending"></span>Leasing Now</div>
              <div className="listing-address">3210 W Sunset Blvd</div>
              <div className="listing-neighborhood">Silver Lake &middot; Los Angeles</div>
              <div className="listing-desc">Mixed-use retail on Sunset Boulevard with existing tenants across apparel, footwear, and lifestyle. Additional space available for the right operator on the corridor.</div>
              <div className="listing-tenant-row">
                <span className="listing-tenant-tag">Filson</span>
                <span className="listing-tenant-tag">Golden Age</span>
                <span className="listing-tenant-tag">Blundstone</span>
                <span className="listing-tenant-tag">Free People</span>
              </div>
              <div className="listing-specs">
                <div><div className="listing-spec-label">Type</div><div className="listing-spec-val">Retail</div></div>
                <div><div className="listing-spec-label">Market</div><div className="listing-spec-val">Silver Lake</div></div>
                <div><div className="listing-spec-label">Role</div><div className="listing-spec-val">Landlord Rep</div></div>
              </div>
            </div>
          </div>

          {/* 3129 W Sunset Blvd */}
          <div className="listing-card listing-card-with-photo">
            <div className="listing-tag">Space Available</div>
            <div className="listing-card-photo" id="lc-3129">
              <div className="lc-carousel">
                <div className={`lc-slide${lcIndex('lc-3129') === 0 ? ' lc-slide-active' : ''}`}>
                  <img className="lc-img" src="/images/img-10-6553a66c.jpg" alt="3129 W Sunset Blvd" />
                </div>
              </div>
            </div>
            <div className="listing-card-info">
              <div className="listing-status"><span className="listing-status-dot pending"></span>Leasing Now</div>
              <div className="listing-address">3129 W Sunset Blvd</div>
              <div className="listing-neighborhood">Silver Lake &middot; Los Angeles</div>
              <div className="listing-desc">Ground-floor retail and F&amp;B opportunity on Sunset Boulevard in Silver Lake. Ideal for a restaurant, bar, or specialty retail operator seeking a prominent position on the corridor.</div>
              <div className="listing-specs">
                <div><div className="listing-spec-label">Type</div><div className="listing-spec-val">Retail / F&amp;B</div></div>
                <div><div className="listing-spec-label">Market</div><div className="listing-spec-val">Silver Lake</div></div>
                <div><div className="listing-spec-label">Role</div><div className="listing-spec-val">Landlord Rep</div></div>
              </div>
              <div className="listing-loopnet">
                <a href="https://www.loopnet.com/Listing/3129-W-Sunset-Blvd-Los-Angeles-CA/36217324/" target="_blank" rel="noopener noreferrer">View on LoopNet {'\u2197'}</a>
              </div>
            </div>
          </div>

          {/* 3231 W Sunset Blvd */}
          <div className="listing-card listing-card-with-photo">
            <div className="listing-tag">Coming to Market</div>
            <div className="listing-card-photo" id="lc-3231">
              <div className="lc-carousel">
                <div className={`lc-slide${lcIndex('lc-3231') === 0 ? ' lc-slide-active' : ''}`}>
                  <img className="lc-img" src="/images/img-11-6553a66c.png" alt="3231 W Sunset Blvd" />
                </div>
              </div>
            </div>
            <div className="listing-card-info">
              <div className="listing-status"><span className="listing-status-dot "></span>Coming Soon</div>
              <div className="listing-address">3231 W Sunset Blvd</div>
              <div className="listing-neighborhood">Silver Lake &middot; Los Angeles</div>
              <div className="listing-desc">Approximately 2,000 SF of retail or restaurant space coming to market on Sunset Boulevard. Steps from Sunset Row. Ideal for an independent operator or emerging brand.</div>
              <div className="listing-specs">
                <div><div className="listing-spec-label">Size</div><div className="listing-spec-val">2,000 SF</div></div>
                <div><div className="listing-spec-label">Type</div><div className="listing-spec-val">Retail / Restaurant</div></div>
                <div><div className="listing-spec-label">Market</div><div className="listing-spec-val">Silver Lake</div></div>
              </div>
            </div>
          </div>

        </div>
        <div className="listings-contact">
          For listing inquiries, contact <a href="mailto:brandon@alpinecommercial.ai">brandon@alpinecommercial.ai</a> or call <a href="tel:+13106510090">310-651-0090</a>.
        </div>
      </section>

      {/* SILVER LAKE PORTFOLIO */}
      <section id="portfolio">
        <div className="portfolio-header">
          <div className="portfolio-header-left">
            <div className="sec-label-light">Silver Lake portfolio</div>
            <div className="sec-title-light">Sunset Boulevard,<br />Silver Lake.</div>
          </div>
          <div className="portfolio-header-right">
            <div className="portfolio-stat-row">
              <div className="portfolio-stat"><div className="portfolio-stat-num">10+</div><div className="portfolio-stat-label">Properties</div></div>
              <div className="portfolio-stat"><div className="portfolio-stat-num">50K</div><div className="portfolio-stat-label">SF retail</div></div>
              <div className="portfolio-stat"><div className="portfolio-stat-num">20+</div><div className="portfolio-stat-label">Tenants Placed</div></div>
            </div>
            <div className="portfolio-desc">A contiguous collection of mixed-use properties along Sunset Boulevard in Silver Lake {'\u2014'} leased with category-defining brands across retail, food &amp; beverage, wellness, and apparel. Every tenant placed by Alpine Commercial.</div>
          </div>
        </div>
        <div className="portfolio-grid">

          {/* 3300 W Sunset -- anchor with tenant carousel */}
          <div className="portfolio-tile portfolio-tile-lg" id="tile-3300">
            <img className="ptile-img" src="/images/img-12-6553a66c.jpg" alt="3300 W Sunset Blvd" style={{ objectPosition: 'center center' }} />
            <div className="portfolio-tile-overlay"></div>
            <div className="portfolio-tile-content">
              <div className="ptile-address">3300 W Sunset Blvd</div>
              <div className="ptile-label">Sunset Row {'\u2014'} 13,000 SF &nbsp;&middot;&nbsp; <a href="https://www.loopnet.com/Listing/3300-W-Sunset-Blvd-Los-Angeles-CA/25959046/" target="_blank" rel="noopener noreferrer" style={{ color: 'rgba(245,242,237,0.55)', textDecoration: 'underline', textUnderlineOffset: '2px', fontSize: '10px', letterSpacing: '0.1em' }}>View on LoopNet {'\u2197'}</a></div>
              <div className="ptile-tenants">
                <span className="ptile-tenant">Loquat</span>
                <span className="ptile-tenant">AKILA</span>
                <span className="ptile-tenant">Baggu</span>
                <span className="ptile-tenant">New Balance</span>
                <span className="ptile-tenant">DS &amp; Durga</span>
                <span className="ptile-tenant">Bar di Bello</span>
              </div>
              <div className="ptile-status"><span className="ptile-dot"></span>Fully Leased</div>
            </div>
          </div>

          {/* 3225 W Sunset */}
          <div className="portfolio-tile">
            <img className="ptile-img" src="/images/img-13-6553a66c.jpg" alt="3225 W Sunset" style={{ objectPosition: 'center center' }} />
            <div className="portfolio-tile-overlay"></div>
            <div className="portfolio-tile-content">
              <div className="ptile-address">3225 W Sunset Blvd</div>
              <div className="ptile-label">Retail {'\u2014'} 13,500 SF</div>
              <div className="ptile-tenants">
                <span className="ptile-tenant">OPEN</span>
              </div>
              <div className="ptile-status" style={{ color: 'var(--accent)' }}>
                <span className="ptile-dot" style={{ background: 'var(--accent)' }}></span>Space Available
              </div>
            </div>
          </div>

          {/* 3210 W Sunset */}
          <div className="portfolio-tile">
            <div className="portfolio-tile-img portfolio-img-3210">
              <img className="ptile-img" src="/images/img-14-6553a66c.jpg" alt="3210 W Sunset Blvd" style={{ objectPosition: 'center 60%' }} />
            </div>
            <div className="portfolio-tile-overlay"></div>
            <div className="portfolio-tile-content">
              <div className="ptile-address">3210 W Sunset Blvd</div>
              <div className="ptile-label">Mixed-Use &middot; Retail</div>
              <div className="ptile-tenants">
                <span className="ptile-tenant">Filson</span>
                <span className="ptile-tenant">Golden Age</span>
                <span className="ptile-tenant">Blundstone</span>
                <span className="ptile-tenant">Free People</span>
              </div>
              <div className="ptile-status" style={{ color: 'var(--accent)' }}><span className="ptile-dot" style={{ background: 'var(--accent)' }}></span>Space Available</div>
            </div>
          </div>

          {/* 3501 W Sunset */}
          <div className="portfolio-tile">
            <div className="portfolio-tile-img portfolio-img-3501">
              <img className="ptile-img" src="/images/img-15-6553a66c.jpg" alt="3501 W Sunset Blvd" style={{ objectPosition: 'center center' }} />
            </div>
            <div className="portfolio-tile-overlay"></div>
            <div className="portfolio-tile-content">
              <div className="ptile-address">3501 W Sunset Blvd</div>
              <div className="ptile-label">Retail</div>
              <div className="ptile-tenants">
                <span className="ptile-tenant">Kreation Organic</span>
                <span className="ptile-tenant">HeyDay</span>
                <span className="ptile-tenant">Sonmari Sushi</span>
              </div>
              <div className="ptile-status"><span className="ptile-dot"></span>Fully Leased</div>
            </div>
          </div>

          {/* 3129 W Sunset */}
          <div className="portfolio-tile">
            <div className="portfolio-tile-img portfolio-img-3129">
              <img className="ptile-img" src="/images/img-16-6553a66c.jpg" alt="3129 W Sunset Blvd" style={{ objectPosition: 'center center' }} />
            </div>
            <div className="portfolio-tile-overlay"></div>
            <div className="portfolio-tile-content">
              <div className="ptile-address">3129 W Sunset Blvd</div>
              <div className="ptile-label">Retail + F&amp;B</div>
              <div className="ptile-tenants"><span className="ptile-tenant">Restaurant / Bar</span></div>
              <div className="ptile-status" style={{ color: 'var(--accent)' }}><span className="ptile-dot" style={{ background: 'var(--accent)' }}></span>Space Available</div>
            </div>
          </div>

          {/* 3231 W Sunset -- coming to market */}
          <div className="portfolio-tile">
            <div className="portfolio-tile-img portfolio-img-3231">
              <img className="ptile-img" src="/images/img-17-6553a66c.png" alt="3231 W Sunset Blvd" style={{ objectPosition: 'center 70%' }} />
            </div>
            <div className="portfolio-tile-overlay"></div>
            <div className="portfolio-tile-content">
              <div className="ptile-address">3231 W Sunset Blvd</div>
              <div className="ptile-label">Retail / Restaurant</div>
              <div className="ptile-tenants">
                <span className="ptile-tenant">2,000 SF</span>
              </div>
              <div className="ptile-status" style={{ color: 'var(--accent)' }}>
                <span className="ptile-dot" style={{ background: 'var(--accent)' }}></span>Coming to Market
              </div>
            </div>
          </div>

          {/* 1529 Griffith Park Blvd -- fully leased */}
          <div className="portfolio-tile">
            <div className="portfolio-tile-img portfolio-img-griffith">
              <img className="ptile-img" src="/images/img-18-6553a66c.jpg" alt="1529 Griffith Park Blvd" style={{ objectPosition: 'center center' }} />
            </div>
            <div className="portfolio-tile-overlay"></div>
            <div className="portfolio-tile-content">
              <div className="ptile-address">1529 Griffith Park Blvd</div>
              <div className="ptile-label">Retail + F&amp;B</div>
              <div className="ptile-tenants">
                <span className="ptile-tenant">The Win-Dow</span>
                <span className="ptile-tenant">Modern Bread &amp; Bagel</span>
                <span className="ptile-tenant">Mashti Malone</span>
              </div>
              <div className="ptile-status"><span className="ptile-dot"></span>Fully Leased</div>
            </div>
          </div>

        </div>
      </section>

      {/* TENANTS */}
      <section id="tenants">
        <div className="sec-label">Tenants</div>
        <div className="tenants-intro">
          <div className="sec-title">The brands<br />behind the work.</div>
          <div className="sec-body">A selection of the operators, founders, and brands Alpine Commercial has represented, placed, and partnered with across Los Angeles. Each one chosen for the caliber of their craft {'\u2014'} and the conviction with which they build.</div>
        </div>

        <div className="tenants-grid">

          {/* AKILA */}
          <div className="tenant-card" id="tc-akila">
            <div className="tenant-card-photo">
              <div className="tenant-carousel">
                <div className={`tc-slide${tcIndex('tc-akila') === 0 ? ' tc-active' : ''}`}>
                  <img className="tc-img" src="/images/img-19-6553a66c.jpg" alt="AKILA" style={{ objectPosition: 'center center' }} />
                </div>
                <div className={`tc-slide${tcIndex('tc-akila') === 1 ? ' tc-active' : ''}`}>
                  <img className="tc-img" src="/images/img-20-6553a66c.jpg" alt="AKILA" style={{ objectPosition: 'left center' }} />
                </div>
              </div>
              <div className="tc-nav">
                <button className="tc-prev" onClick={() => handleTcCarousel('tc-akila', 2, -1)}>{'\u2190'}</button>
                <div className="tc-dots" id="tc-akila-dots">
                  <span className={`tc-dot${tcIndex('tc-akila') === 0 ? ' active' : ''}`}></span>
                  <span className={`tc-dot${tcIndex('tc-akila') === 1 ? ' active' : ''}`}></span>
                </div>
                <button className="tc-next" onClick={() => handleTcCarousel('tc-akila', 2, 1)}>{'\u2192'}</button>
              </div>
            </div>
            <div className="tenant-card-body">
              <div className="tenant-cat">Eyewear &middot; Silver Lake</div>
              <div className="tenant-name">AKILA</div>
              <div className="tenant-desc">Los Angeles-based eyewear brand occupying a custom-designed flagship at 3300 W Sunset Blvd. The space {'\u2014'} a bespoke Japanese-influenced interior of warm oak and backlit display walls {'\u2014'} set a new benchmark for independent retail on the Sunset corridor.</div>
              <div className="tenant-role"><span className="tenant-role-label">Role</span><span className="tenant-role-val">Tenant Representation</span></div>
            </div>
          </div>

          {/* BAR DI BELLO */}
          <div className="tenant-card" id="tc-bdb">
            <div className="tenant-card-photo">
              <div className="tenant-carousel">
                <div className={`tc-slide${tcIndex('tc-bdb') === 0 ? ' tc-active' : ''}`}>
                  <img className="tc-img" src="/images/img-21-6553a66c.jpg" alt="Bar di Bello" style={{ objectPosition: 'center center' }} />
                </div>
                <div className={`tc-slide${tcIndex('tc-bdb') === 1 ? ' tc-active' : ''}`}>
                  <img className="tc-img" src="/images/img-22-6553a66c.jpg" alt="Bar di Bello" style={{ objectPosition: 'center center' }} />
                </div>
                <div className={`tc-slide${tcIndex('tc-bdb') === 2 ? ' tc-active' : ''}`}>
                  <img className="tc-img" src="/images/img-23-6553a66c.jpg" alt="Bar di Bello" style={{ objectPosition: 'center center' }} />
                </div>
                <div className={`tc-slide${tcIndex('tc-bdb') === 3 ? ' tc-active' : ''}`}>
                  <img className="tc-img" src="/images/img-24-6553a66c.jpg" alt="Bar di Bello" style={{ objectPosition: 'center center' }} />
                </div>
              </div>
              <div className="tc-nav">
                <button className="tc-prev" onClick={() => handleTcCarousel('tc-bdb', 4, -1)}>{'\u2190'}</button>
                <div className="tc-dots" id="tc-bdb-dots">
                  <span className={`tc-dot${tcIndex('tc-bdb') === 0 ? ' active' : ''}`}></span>
                  <span className={`tc-dot${tcIndex('tc-bdb') === 1 ? ' active' : ''}`}></span>
                  <span className={`tc-dot${tcIndex('tc-bdb') === 2 ? ' active' : ''}`}></span>
                  <span className={`tc-dot${tcIndex('tc-bdb') === 3 ? ' active' : ''}`}></span>
                </div>
                <button className="tc-next" onClick={() => handleTcCarousel('tc-bdb', 4, 1)}>{'\u2192'}</button>
              </div>
            </div>
            <div className="tenant-card-body">
              <div className="tenant-cat">Bar &middot; Silver Lake</div>
              <div className="tenant-name">Bar di Bello</div>
              <div className="tenant-desc">Bar di Bello is a Milan-inspired bar and restaurant in Silver Lake created by Alex Wilmot and designed by Dean Levin from 22RE. The dark walnut millwork, curved banquettes, and sculptural back bar have made it one of Silver Lake's most sought-after evening destinations since opening in March of 2026.</div>
              <div className="tenant-role"><span className="tenant-role-label">Role</span><span className="tenant-role-val">Landlord Representation</span></div>
            </div>
          </div>

          {/* LOQUAT */}
          <div className="tenant-card" id="tc-loquat">
            <div className="tenant-card-photo">
              <div className="tenant-carousel">
                <div className={`tc-slide${tcIndex('tc-loquat') === 0 ? ' tc-active' : ''}`}>
                  <img className="tc-img" src="/images/img-25-6553a66c.jpg" alt="Loquat" style={{ objectPosition: 'center center' }} />
                </div>
                <div className={`tc-slide${tcIndex('tc-loquat') === 1 ? ' tc-active' : ''}`}>
                  <img className="tc-img" src="/images/img-26-6553a66c.jpg" alt="Loquat" style={{ objectPosition: 'center center' }} />
                </div>
                <div className={`tc-slide${tcIndex('tc-loquat') === 2 ? ' tc-active' : ''}`}>
                  <img className="tc-img" src="/images/img-27-6553a66c.jpg" alt="Loquat" style={{ objectPosition: 'center center' }} />
                </div>
                <div className={`tc-slide${tcIndex('tc-loquat') === 3 ? ' tc-active' : ''}`}>
                  <img className="tc-img" src="/images/img-28-6553a66c.jpg" alt="Loquat" style={{ objectPosition: 'center center' }} />
                </div>
                <div className={`tc-slide${tcIndex('tc-loquat') === 4 ? ' tc-active' : ''}`}>
                  <img className="tc-img" src="/images/img-29-6553a66c.jpg" alt="Loquat" style={{ objectPosition: 'center center' }} />
                </div>
              </div>
              <div className="tc-nav">
                <button className="tc-prev" onClick={() => handleTcCarousel('tc-loquat', 5, -1)}>{'\u2190'}</button>
                <div className="tc-dots" id="tc-loquat-dots">
                  <span className={`tc-dot${tcIndex('tc-loquat') === 0 ? ' active' : ''}`}></span>
                  <span className={`tc-dot${tcIndex('tc-loquat') === 1 ? ' active' : ''}`}></span>
                  <span className={`tc-dot${tcIndex('tc-loquat') === 2 ? ' active' : ''}`}></span>
                  <span className={`tc-dot${tcIndex('tc-loquat') === 3 ? ' active' : ''}`}></span>
                  <span className={`tc-dot${tcIndex('tc-loquat') === 4 ? ' active' : ''}`}></span>
                </div>
                <button className="tc-next" onClick={() => handleTcCarousel('tc-loquat', 5, 1)}>{'\u2192'}</button>
              </div>
            </div>
            <div className="tenant-card-body">
              <div className="tenant-cat">Coffee &middot; Silver Lake</div>
              <div className="tenant-name">Loquat Coffee</div>
              <div className="tenant-desc">Specialty coffee platform anchoring the ground floor of 3300 W Sunset Blvd. Loquat's minimalist, material-forward interior {'\u2014'} raw steel, custom millwork, and a glowing glass-block bar {'\u2014'} became a defining image of the Sunset Row development.</div>
              <div className="tenant-role"><span className="tenant-role-label">Role</span><span className="tenant-role-val">Tenant &amp; Landlord Representation</span></div>
            </div>
          </div>

          {/* OPEN */}
          <div className="tenant-card" id="tc-open">
            <div className="tenant-card-photo">
              <div className="tenant-carousel">
                <div className={`tc-slide${tcIndex('tc-open') === 0 ? ' tc-active' : ''}`}>
                  <img className="tc-img" src="/images/img-30-6553a66c.png" alt="OPEN" style={{ objectPosition: 'center center' }} />
                </div>
                <div className={`tc-slide${tcIndex('tc-open') === 1 ? ' tc-active' : ''}`}>
                  <img className="tc-img" src="/images/img-31-29548f51.jpg" alt="OPEN" style={{ objectPosition: 'center center' }} />
                </div>
              </div>
              <div className="tc-nav">
                <button className="tc-prev" onClick={() => handleTcCarousel('tc-open', 2, -1)}>{'\u2190'}</button>
                <div className="tc-dots" id="tc-open-dots">
                  <span className={`tc-dot${tcIndex('tc-open') === 0 ? ' active' : ''}`}></span>
                  <span className={`tc-dot${tcIndex('tc-open') === 1 ? ' active' : ''}`}></span>
                </div>
                <button className="tc-next" onClick={() => handleTcCarousel('tc-open', 2, 1)}>{'\u2192'}</button>
              </div>
            </div>
            <div className="tenant-card-body">
              <div className="tenant-cat">Mindfulness &middot; Silver Lake</div>
              <div className="tenant-name">OPEN</div>
              <div className="tenant-desc">A mindfulness and movement studio occupying 5,500 SF at 3225 W Sunset Blvd. OPEN's custom-designed practice space {'\u2014'} a sculpted elliptical skylight, natural plaster, and warm timber {'\u2014'} is among the most architecturally distinctive wellness concepts in Los Angeles.</div>
              <div className="tenant-role"><span className="tenant-role-label">Role</span><span className="tenant-role-val">Landlord Representation</span></div>
            </div>
          </div>

        </div>
      </section>

      {/* SELECTED WORK */}
      <section className="section" id="work">
        <div className="sec-label">Selected work</div>
        <div className="work-intro">
          <div className="sec-title">The work<br />behind the firm.</div>
          <div className="sec-body">Alpine Commercial was built on a decade of real transactions {'\u2014'} signing tenants for mixed-use developments in Silver Lake, managing a 22-property portfolio across Los Angeles, and executing enterprise leasing for one of the fastest-growing operators in the country. Every engagement draws on that foundation directly.</div>
        </div>
        <div className="work-grid">
          <div className="work-card">
            <div className="work-cat">Retail Leasing</div>
            <div className="work-title">Sunset Row {'\u2014'} Silver Lake</div>
            <div className="work-body">Led all tenant acquisition and lease execution for Sunset Row at 3300 W Sunset Blvd {'\u2014'} one of Silver Lake{'\u2019'}s defining mixed-use developments. Signed 14 tenants across apparel, food &amp; beverage, wellness, and lifestyle on Sunset Blvd{'\u2019'}s most active retail corridor.</div>
            <div className="work-stat"><div className="work-stat-num">20+</div><div className="work-stat-label">Retail leases executed</div></div>
          </div>
          <div className="work-card">
            <div className="work-cat">Portfolio Management</div>
            <div className="work-title">22-Property Portfolio {'\u2014'} Los Angeles</div>
            <div className="work-body">Oversaw leasing, tenant relations, rent rolls, and capital strategy across a 22-property, 180,000 SF portfolio of retail, office, mixed-use, and residential assets throughout Los Angeles {'\u2014'} including active management of the Sunset Row retail corridor in Silver Lake.</div>
            <div className="work-stat"><div className="work-stat-num">100K</div><div className="work-stat-label">Square feet under management</div></div>
          </div>
          <div className="work-card">
            <div className="work-cat">Enterprise Leasing</div>
            <div className="work-title">Enterprise Leasing {'\u2014'} Cloud Kitchens</div>
            <div className="work-body">Served as Head of Leasing &amp; Sales for Cloud Kitchens, executing 106 leases across national markets simultaneously. Built the enterprise real estate function from the ground up {'\u2014'} site identification, landlord negotiation, and lease execution at scale across multiple cities.</div>
            <div className="work-stat"><div className="work-stat-num">100+</div><div className="work-stat-label">Leases executed nationally</div></div>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="section" id="about">
        <div className="sec-label">About</div>
        <div className="founder-block">
          <div className="founder-img-wrap">
            <img src="/images/img-32-6553a66c.jpg" alt="Brandon Neman" className="founder-img" />
          </div>
          <div className="founder-content">
            <div className="founder-label">Founder &amp; Principal</div>
            <div className="founder-name">Brandon Neman</div>
            <div className="founder-bio">Brandon Neman founded Alpine Commercial to do something straightforward: represent the buildings and brands that are shaping the next chapter of Los Angeles. He grew up in the city, has spent his career transacting in it, and knows its corridors the way a broker should {'\u2014'} street by street, block by block.</div>
            <div className="founder-bio">Prior to founding Alpine Commercial, Brandon served as Head of Leasing &amp; Sales at Cloud Kitchens, where he executed over 106 leases across national markets, and as Head of Leasing at RYDA Ventures, where he led all tenant acquisition across a 22-property, 180,000 SF portfolio including Sunset Row in Silver Lake.</div>
            <div className="founder-bio">Alpine Commercial is the extension of that experience {'\u2014'} a small, deliberate firm built for clients who want their broker in the deal, not managing it from a distance. Every engagement is handled personally. That is not a marketing line. It is how the firm operates.</div>
            <div className="founder-meta">
              <div className="founder-meta-item"><span className="founder-meta-label">Education</span><span className="founder-meta-val">Georgetown University {'\u2014'} B.S. Business Administration, 2018</span></div>
              <div className="founder-meta-item"><span className="founder-meta-label">License</span><span className="founder-meta-val">CA DRE Broker, California</span></div>
              <div className="founder-meta-item"><span className="founder-meta-label">Contact</span><span className="founder-meta-val"><a href="mailto:brandon@alpinecommercial.ai">brandon@alpinecommercial.ai</a></span></div>
            </div>
          </div>
        </div>
        <div className="about-footer-rule"></div>
      </section>

      {/* CONTACT */}
      <section className="section" id="contact">
        <div className="sec-label">Contact</div>
        <div className="contact-grid">
          <div className="contact-title">Get in<br />touch.</div>
          <div className="contact-intro">If you are a landlord who wants the right brand in your building, a founder searching for your first or flagship location in Los Angeles, or an investor looking at retail and creative assets {'\u2014'} we would like to hear from you.<br /><br />Alpine takes on a limited number of engagements at a time. That is not a disclaimer. It is the point.</div>
        </div>
        <div className="contact-details">
          <div><div className="cd-label">Email</div><div className="cd-val"><a href="mailto:brandon@alpinecommercial.ai">brandon@alpinecommercial.ai</a></div></div>
          <div><div className="cd-label">Phone</div><div className="cd-val"><a href="tel:+13106510090">310-651-0090</a></div></div>
          <div><div className="cd-label">Location</div><div className="cd-val">Los Angeles, California</div></div>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="footer-copy">&copy; 2026 Alpine Commercial. All rights reserved.</div>
        <div className="footer-links">
          <a href="https://alpinecommercial.ai">AlpineCommercial.AI</a>
          <a href="mailto:brandon@alpinecommercial.ai">brandon@alpinecommercial.ai</a>
        </div>
      </footer>
    </>
  );
}

export default LandingPage;
