import { useEffect, useRef } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowDown, ArrowRight, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cameraAtlases, cameraPoster, CAMERA_FRAME_COUNT } from '@/lib/camera-assets';
import { cameraTime, cameraFocal, cameraCards, cameraCardAmount, cameraRange, clampCamera } from '@/lib/camera-timeline';
import { subscribeAnimationFrame } from '@/lib/animation-frame';
import { getLocalizedCategoryName, getLocalizedProductName } from '@/lib/cms-defaults';
import { formatUZS, getMetalLabel, resolveProductImageUrl } from '@/lib/format';
import { useStore } from '@/storefront/StoreContext';
import { t } from '@/locales/translations';
import type { Category, HomeSectionConfig, Product, SiteContent } from '@/lib/types';

export function CameraStorefront({ section, cms, products, categories, previewMode }: {
  section: HomeSectionConfig; cms: SiteContent; products: Product[]; categories: Category[]; previewMode: boolean;
}) {
  const { lang, addToCart, setCartOpen } = useStore();
  const copy = t(lang);
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cfg = section.settings ?? {};
  const categorySlugs = ['sirgalar', 'zanjirlar', 'uzuklar'];
  const featured = categorySlugs.map((slug, index) => {
    const category = categories.find(c => c.slug.replace(/[^a-z]/g,'').includes(slug));
    return products.find(p => p.category_id === category?.id && p.is_available) ?? products.filter(p=>p.is_available)[index];
  });
  const title = cfg.title?.[lang] || (cms.captions.heroHeadline[lang] === 'Timeless Beauty. Crafted to Last.' ? 'Mega Silver' : cms.captions.heroHeadline[lang]);
  const customFilm = cfg.cameraVideoUrl?.trim();

  useEffect(() => {
    const sectionEl = root.current;
    const canvasEl = canvas.current;
    if (!sectionEl || !canvasEl) return;
    const ctx = canvasEl.getContext('2d');
    if (!ctx) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let disposed = false;
    const images: (HTMLImageElement | undefined)[] = [];
    const mobile = window.innerWidth < 768;
    const tileWidth = 960;
    const tileHeight = Math.round(tileWidth * 904 / 1600);
    const urls = cameraAtlases.d;
    let animated = !motion.matches && cms.theme.animationsEnabled !== false && !previewMode;
    sectionEl.dataset['animated'] = String(animated);
    let dirty = true, W = 0, H = 0, lastTime = performance.now(), playhead = 0, lastKey = '';
    const cards = Array.from(sectionEl.querySelectorAll<HTMLElement>('.camera-product-panel'));
    const hero = sectionEl.querySelector<HTMLElement>('.camera-intro');
    const ending = sectionEl.querySelector<HTMLElement>('.camera-ending');
    const film = sectionEl.querySelector<HTMLVideoElement>('video');
    const poster = sectionEl.querySelector<HTMLElement>('.camera-poster');
    const rail = sectionEl.querySelector<HTMLElement>('.camera-chapters');
    const preload = sectionEl.querySelector<HTMLElement>('.camera-loading');
    const resize = () => {
      W = canvasEl.clientWidth; H = canvasEl.clientHeight;
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvasEl.width = Math.round(W*dpr); canvasEl.height = Math.round(H*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0); dirty = true;
    };
    const observer = new ResizeObserver(resize); observer.observe(canvasEl); resize();
    const markReady = () => {
      if (preload) preload.hidden = true;
      dirty = true;
    };
    if (customFilm && film) {
      film.addEventListener('loadeddata',markReady);
      film.addEventListener('error',markReady);
    } else {
      const load = async (index: number) => {
        const url = urls[index]; if (!url) return;
        const image = new Image(); image.src = url;
        try { await image.decode(); if (disposed) return; images[index] = image; if(index===0) markReady(); dirty = true; } catch { if(index===0) markReady(); }
      };
      void (async () => {
        await load(0);
        if(disposed || !animated) return;
        await Promise.all([load(3),load(5),load(7)]);
        if(disposed) return;
        await Promise.all([load(1),load(2),load(4),load(6)]);
      })();
    }
    const timeout = window.setTimeout(markReady,5000);
    const tick = (now: number) => {
      if(disposed || !W || !H) return;
      const rect = sectionEl.getBoundingClientRect();
      const headerHeight = document.querySelector('.cinema-header')?.getBoundingClientRect().height ?? 64;
      const u = animated ? clampCamera((headerHeight-rect.top)/Math.max(1,rect.height-H)) : 0;
      const dt = Math.min(.05,(now-lastTime)/1000); lastTime=now;
      const target = cameraTime(u);
      const diff = target-playhead;
      const step = Math.max(1.25,Math.abs(diff)*5)*dt;
      playhead = Math.abs(diff)<=step ? target : playhead+Math.sign(diff)*step;
      let active=-1,amount=0;
      cards.forEach((card,i)=>{
        const e = animated ? cameraCardAmount(u,i) : 1;
        if(animated) {
          card.style.transform = mobile ? `translateY(${(1-e)*100}%)` : `translateX(${(cameraCards[i]?.side==='left'?-1:1)*(1-e)*100}%)`;
          card.style.visibility = e<.002?'hidden':'visible';
          card.inert = e<.6;
        }
        if(e>amount){active=i;amount=e;}
      });
      if(hero){const k=animated?cameraRange(u,.006,.07):0; hero.style.opacity=String(1-k);hero.style.transform=`translateY(${-k*26}px)`;hero.inert=k>.95;}
      const out = animated ? cameraRange(u,.955,.99) : 0;
      if(ending){ending.style.opacity=String(out);ending.style.transform=`translateY(${(1-out)*35}px)`;ending.inert=out<.6;}
      if(rail){rail.style.opacity=u<.12||u>.9?'0':'1';rail.style.setProperty('--camera-progress',String(cameraRange(u,.12,.88)));rail.querySelectorAll<HTMLElement>('[data-chapter]').forEach((node,i)=>node.toggleAttribute('data-active',i===(u<.39?0:u<.63?1:2)));}
      if(rect.bottom<0 || rect.top>window.innerHeight) return;
      let x=0,y=0,w=W,h=H;
      if(animated && active>=0){const card=cards[active]; if(card){if(mobile){h=H-card.offsetHeight*amount;}else{const cw=card.offsetWidth*amount;w=W-cw;if(cameraCards[active]?.side==='left')x=cw;}}}
      const frame = Math.min(CAMERA_FRAME_COUNT-1,Math.round(playhead*12));
      const key=`${frame}|${x.toFixed(1)}|${h.toFixed(1)}|${amount.toFixed(3)}`;
      if(!dirty && key===lastKey)return;lastKey=key;dirty=false;
      if(film && customFilm) {
        film.style.left=`${x}px`;film.style.width=`${w}px`;film.style.height=`${h}px`;
        if(Number.isFinite(film.duration) && film.duration>0 && Math.abs(film.currentTime-playhead/20*film.duration)>.04)film.currentTime=playhead/20*film.duration;
        return;
      }
      const sheet=Math.floor(frame/32);
      let image=images[sheet],local=frame%32;
      if(!image){const nearest=images.findIndex(Boolean);if(nearest<0)return;image=images[nearest];local=nearest<sheet?31:0;}
      if(!image)return;
      const [fx,fy]=cameraFocal(playhead);
      const scale=Math.max(w/tileWidth,h/tileHeight)*(1+.06*amount);
      const sw=w/scale,sh=h/scale;
      const sx=Math.max(0,Math.min(tileWidth-sw,fx*tileWidth-sw/2));
      const sy=Math.max(0,Math.min(tileHeight-sh,fy*tileHeight-sh/2));
      ctx.clearRect(0,0,W,H);
      ctx.drawImage(image,(local%8)*tileWidth+sx,Math.floor(local/8)*tileHeight+sy,sw,sh,x,y,w,h);
      if(poster)poster.style.opacity='0';
      sectionEl.dataset['frame']=String(frame);
    };
    const off=subscribeAnimationFrame(tick);
    tick(performance.now());
    const change = () => {
      animated = !motion.matches && cms.theme.animationsEnabled !== false && !previewMode;
      sectionEl.dataset['animated']=String(animated);
      cards.forEach(card=>{card.style.transform='';card.style.visibility='';card.inert=false;});
      dirty=true;
    };
    motion.addEventListener('change',change);
    return()=>{disposed=true;off();observer.disconnect();window.clearTimeout(timeout);motion.removeEventListener('change',change);film?.removeEventListener('loadeddata',markReady);film?.removeEventListener('error',markReady);};
  },[cms.theme.animationsEnabled,customFilm,previewMode]);

  return <section ref={root} className="camera-stage" aria-label="Mega Silver jewelry collection">
    <div className="camera-pin">
      <img className="camera-poster" src={cfg.imageUrl || cms.images.heroUrl || cameraPoster} alt="Jewelry campaign beside a pool at night" fetchPriority="high" />
      {customFilm && <video src={customFilm} muted playsInline preload="auto" className="camera-video" aria-hidden="true" />}
      <canvas ref={canvas} className="camera-canvas" aria-hidden="true" />
      <div className="camera-loading"><span>MEGA SILVER</span><span className="camera-loading-line" /></div>
      <div className="camera-intro">
        <p className="camera-label">{cfg.subtitle?.[lang] || cms.captions.heroEyebrow[lang]}</p>
        <h1>{title === 'Mega Silver | SEREBRO 925' ? 'Mega Silver' : title}<em>SEREBRO 925</em></h1>
        <div className="camera-intro-bottom"><p>{cfg.body?.[lang] || cms.captions.heroSubheadline[lang]}</p><Button asChild variant="ghost" className="camera-explore"><Link to="/catalog">{cfg.ctaLabel?.[lang] || cms.captions.heroCta[lang]}<ArrowRight /></Link></Button><ArrowDown aria-hidden="true" /></div>
      </div>
      {featured.map((product,i)=>product && <article key={product.id} className={`camera-product-panel camera-panel-${cameraCards[i]?.side}`}>
        <div className="camera-panel-top"><span className="camera-label">0{i+1} / SEREBRO 925</span><span className="camera-label">{lang==='ru'?'Из коллекции':lang==='en'?'From the collection':'Kolleksiyadan'}</span></div>
        <Link to="/product/$slug" params={{slug:product.slug}} className="camera-panel-product"><img src={resolveProductImageUrl(product.images[0]?.url || '',product.images[0]?.storage_path ?? null)} alt={getLocalizedProductName(product,lang)} /><h2>{getLocalizedProductName(product,lang)}</h2></Link>
        <dl className="camera-specs"><div><dt>{lang==='ru'?'Материал':lang==='en'?'Material':'Material'}</dt><dd>{getMetalLabel(product.metal_type,lang)}</dd></div>{product.weight_grams && <div><dt>{lang==='ru'?'Вес':lang==='en'?'Weight':'Vazni'}</dt><dd>{product.weight_grams} g</dd></div>}<div><dt>{lang==='ru'?'Размер':lang==='en'?'Size':"O‘lcham"}</dt><dd>{product.available_sizes.join(' / ') || '—'}</dd></div></dl>
        <div className="camera-purchase"><span>{formatUZS(product.price_uzs,lang)}</span><Button disabled={!product.is_available||product.stock_quantity<=0} onClick={()=>{addToCart(product,product.available_sizes[0]??null,1);setCartOpen(true);}}><ShoppingBag />{copy.product.addToCart}</Button></div>
      </article>)}
      <div className="camera-chapters" aria-hidden="true"><span data-chapter>01</span><span className="camera-rail-line" /><span data-chapter>02</span><span data-chapter>03</span></div>
      <div className="camera-ending"><p className="camera-label">MEGA SILVER — 925</p><h2>{cms.captions.collectionsTitle[lang]}</h2><Button asChild variant="ghost" className="camera-explore"><Link to="/catalog">{copy.sections.viewAll}<ArrowRight /></Link></Button></div>
    </div>
  </section>;
}