import {useEffect, useRef} from 'react';
import type {LinksFunction} from 'react-router';
import type {Route} from './+types/_index';
import landingPageStyles from '~/styles/landingpage.css?url';

export const meta: Route.MetaFunction = () => {
  return [{title: 'Home'}];
};

export const links: LinksFunction = () => [
  {rel: 'stylesheet', href: landingPageStyles},
];

export default function Homepage() {
  const initialized = useRef(false);

  useEffect(() => {
    // Dynamically imported so this WebGL/GSAP module (and its DOM-touching
    // top-level code) only ever loads and runs in the browser, never during
    // Hydrogen's server-side render.
    if (!initialized.current) {
      initialized.current = true;
      import('~/lib/slideshow.client')
        .then(({initSlider}) => initSlider())
        .catch((error) => {
          console.error('Failed to initialize the landing page slider:', error);
        });
    }
  }, []);

  return (
    <main
      className="image-slider"
      role="region"
      aria-label="Image carousel"
      data-image-slider-init
    >
      <canvas className="webgl-canvas" data-webgl-canvas aria-hidden="true"></canvas>

      <aside className="corner-text corner-text-top-right" aria-hidden="true">
        <div>MADNESS</div>
        <div>RISES</div>
      </aside>

      <aside className="corner-text corner-text-bottom-right" aria-hidden="true">
        <div>ELDRITCH</div>
        <div>AWAKENS</div>
      </aside>

      <aside className="corner-text corner-text-center" aria-hidden="true">
        <div>R&apos;LYEH</div>
        <div></div>
        <div>FHTAGN</div>
        <div></div>
        <div></div>
        <div></div>
        <div>CTHULHU</div>
        <div></div>
        <div>THE</div>
        <div>SLEEPER</div>
        <div>STIRS</div>
      </aside>

      <section className="featured-image" data-featured-image>
        <div className="featured-image-wrapper" data-featured-wrapper>
          <img src="https://assets.codepen.io/7558/horror-01.jpg" alt="Awakening Abyss" />
        </div>
      </section>

      <header className="slide-text" data-slide-text>
        <div className="slide-number" data-slide-number>
          <span>∅1</span>
        </div>
        <div className="slide-title" data-slide-title>
          <h1>Awakening Abyss</h1>
        </div>
        <div className="slide-description" data-slide-description>
          <p>Eldritch Emergence</p>
        </div>
      </header>

      <div className="slide-paragraph" data-slide-paragraph>
        <div className="slide-paragraph-line" data-paragraph-line-1>
          <span>Archived VHS documentary footage captures the moment</span>
        </div>
        <div className="slide-paragraph-line" data-paragraph-line-2>
          <span>an ancient cosmic entity ruptures frozen silence.</span>
        </div>
      </div>
    </main>
  );
}
