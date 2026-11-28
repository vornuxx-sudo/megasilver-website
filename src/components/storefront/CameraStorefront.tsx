import { useEffect, useRef } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowDown, ArrowRight, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cameraAtlases, cameraPoster, CAMERA_FRAME_COUNT, CAMERA_FPS, CAMERA_SHEET_FRAMES } from '@/lib/camera-assets';
import { cameraTime, cameraFocal, cameraCards, cameraCardAmount, cameraRange, clampCamera, advanceCameraProgress } from '@/lib/camera-timeline';
import { CameraFrameCache } from '@/lib/camera-frame-cache';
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
    let mobile = window.innerWidth < 768;
    const tileWidth = mobile ? 1024 : 1600;
    const tileHeight = mobile ? 578 : 904;
    const urls = mobile ? cameraAtlases.m : cameraAtlases.d;
    let animated = !motion.matches && cms.theme.animationsEnabled !== false && !previewMode;
    sectionEl.dataset['animated'] = String(animated);
    let dirty = true, W = 0, H = 0, lastTime = performance.now(), progress = 0, lastKey = '';
    const cards = Array.from(sectionEl.querySelectorAll<HTMLElement>('.camera-product-panel'));
    const hero = sectionEl.querySelector<HTMLElement>('.camera-intro');
    const ending = sectionEl.querySelector<HTMLElement>('.camera-ending');
    const film = sectionEl.querySelector<HTMLVideoElement>('video');
    const poster = sectionEl.querySelector<HTMLElement>('.camera-poster');
    const rail = sectionEl.querySelector<HTMLElement>('.camera-chapters');
    const preload = sectionEl.querySelector<HTMLElement>('.camera-loading');
    let headerHeight = 64;
    let panelHeight = 0;
    const resize = () => {
      W = canvasEl.clientWidth; H = canvasEl.clientHeight;
      mobile = window.innerWidth < 768;
      headerHeight = document.querySelector('.cinema-header')?.getBoundingClientRect().height ?? 64;
      panelHeight = cards[0]?.offsetHeight ?? 0;
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      const nextW = Math.round(W * dpr), nextH = Math.round(H * dpr);
      if (canvasEl.width !== nextW || canvasEl.height !== nextH) {
        canvasEl.width = nextW;
        canvasEl.height = nextH;
      }
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = mobile ? 'medium' : 'high'; dirty = true;
    };
    const observer = new ResizeObserver(resize); observer.observe(canvasEl); resize();
    const markReady = () => {
      if (preload) preload.hidden = true;
      dirty = true;
    };
    const cache = new CameraFrameCache(urls, () => { markReady(); dirty = true; });
    if (!animated) markReady();
    else if (customFilm && film) {
      film.addEventListener('loadeddata',markReady);
      film.addEventListener('error',markReady);
    } else {
      if (animated) cache.request(0);
    }
    const timeout = window.setTimeout(markReady,5000);
    let lastRequestedSheet = -1;
    let lastRequestedNeighbors = true;
    const tick = (now: number) => {
      if(disposed || !W || !H) return;
      const rect = sectionEl.getBoundingClientRect();
      const dt = Math.min(.05,Math.max(0,(now-lastTime)/1000)); lastTime=now;
      if (!animated || rect.bottom < 0 || rect.top > window.innerHeight || document.hidden) return;
      const target = clampCamera((headerHeight-rect.top)/Math.max(1,rect.height-H));
      const fastScroll = Math.abs(target - progress) > 0.025;
      const next = advanceCameraProgress(progress,target,dt);
      const playhead = cameraTime(next);
      const exactFrame = Math.min(CAMERA_FRAME_COUNT-1,playhead*CAMERA_FPS);
      const frame = Math.floor(exactFrame);
      const sheet = Math.floor(frame/CAMERA_SHEET_FRAMES);
      const targetFrame = Math.min(CAMERA_FRAME_COUNT-1, Math.floor(cameraTime(target)*CAMERA_FPS));
      const desiredSheet = fastScroll ? Math.floor(targetFrame/CAMERA_SHEET_FRAMES) : sheet;
      const wantNeighbors = !fastScroll;
      if (!customFilm) {
        if (desiredSheet !== lastRequestedSheet || wantNeighbors !== lastRequestedNeighbors) {
          lastRequestedSheet = desiredSheet;
          lastRequestedNeighbors = wantNeighbors;
          cache.request(desiredSheet, wantNeighbors);
        }
      } else if (film) {
        if (!Number.isFinite(film.duration) || film.duration <= 0 || film.seeking) return;
        const time = playhead/20*film.duration;
        if (Math.abs(film.currentTime-time) > .04) film.currentTime = time;
      }
      const image = customFilm ? undefined : cache.get(sheet);
      const moved = Math.abs(next - progress) > 1e-6;
      progress = next;
      const u = progress;
      if (moved || dirty) {
        sectionEl.dataset['progress']=u.toFixed(4);
        cards.forEach((card,i)=>{
          const e = cameraCardAmount(u,i);
          card.style.transform = mobile ? `translate3d(0,${(1-e)*100}%,0)` : `translate3d(${(cameraCards[i]?.side==='left'?-1:1)*(1-e)*100}%,0,0)`;
          card.style.visibility = e<.002?'hidden':'visible';
          card.inert = e<.6;
        });
        if(hero){const k=animated?cameraRange(u,.006,.07):0; hero.style.opacity=String(1-k);hero.style.transform=`translateY(${-k*26}px)`;hero.inert=k>.95;}
        const out = cameraRange(u,.9,.97);
        if(ending){ending.style.opacity=String(out);ending.style.transform=`translateY(${(1-out)*35}px)`;ending.inert=out<.6;}
        if(rail){rail.style.opacity=String(cameraRange(u,.1,.16)*(1-cameraRange(u,.87,.92)));rail.style.setProperty('--camera-progress',String(cameraRange(u,.12,.88)));rail.querySelectorAll<HTMLElement>('[data-chapter]').forEach((node,i)=>node.toggleAttribute('data-active',i===(u<.39?0:u<.63?1:2)));}
      }
      // A fixed film viewport prevents the image from lurching whenever a panel slides in.
      const w=W, h=mobile ? H-panelHeight*cameraRange(u,.08,.17) : H;
      const key=`${exactFrame.toFixed(2)}|${h.toFixed(1)}`;
      if(!dirty && key===lastKey)return;
      if(film && customFilm) {
        lastKey=key;dirty=false;
        film.style.width=`${w}px`;film.style.height=`${h}px`;
        return;
      }
      if(!image || image.width === 0 || image.height === 0)return;
      lastKey=key;dirty=false;
      const [fx,fy]=cameraFocal(playhead);
      const scale=Math.max(w/tileWidth,h/tileHeight);
      const sw=w/scale,sh=h/scale;
      const sx=Math.max(0,Math.min(tileWidth-sw,fx*tileWidth-sw/2));
      const sy=Math.max(0,Math.min(tileHeight-sh,fy*tileHeight-sh/2));
      ctx.clearRect(0,0,W,H);
      const draw = (bitmap: ImageBitmap, local: number) => ctx.drawImage(bitmap,(local%4)*tileWidth+sx,Math.floor(local/4)*tileHeight+sy,sw,sh,0,0,w,h);
      draw(image,frame%CAMERA_SHEET_FRAMES);
      if (!fastScroll) {
        const following = Math.min(CAMERA_FRAME_COUNT-1,frame+1);
        const nextImage = cache.get(Math.floor(following/CAMERA_SHEET_FRAMES));
        if (nextImage && nextImage.width > 0 && nextImage.height > 0 && exactFrame > frame) {
          ctx.globalAlpha = exactFrame-frame;
          draw(nextImage,following%CAMERA_SHEET_FRAMES);
          ctx.globalAlpha = 1;
        }
      }
      if(poster)poster.style.opacity='0';
      sectionEl.dataset['frame']=String(frame);
    };
    const off=subscribeAnimationFrame(tick);
    tick(performance.now());
    const change = () => {
      animated = !motion.matches && cms.theme.animationsEnabled !== false && !previewMode;
      sectionEl.dataset['animated']=String(animated);
      cards.forEach(card=>{card.style.transform='';card.style.visibility='';card.inert=false;});
      if (!animated && hero) { hero.style.opacity='1'; hero.style.transform=''; hero.inert=false; }
      if (!animated && poster) poster.style.opacity = '1';
      if (animated && !customFilm) cache.request(0);
      dirty=true;
    };
    motion.addEventListener('change',change);
    return()=>{disposed=true;cache.dispose();off();observer.disconnect();window.clearTimeout(timeout);motion.removeEventListener('change',change);film?.removeEventListener('loadeddata',markReady);film?.removeEventListener('error',markReady);};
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