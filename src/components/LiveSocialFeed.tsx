import React, { useEffect, useState } from 'react';
import { Facebook, Instagram, ExternalLink, Radio, RefreshCw } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';
import { getImage } from '../utils/imageStore';
import pan1Img from '../assets/pan1.jpg';
import pan2Img from '../assets/pan2.jpg';

interface LiveSocialFeedProps {
  compact?: boolean;
}

export const LiveSocialFeed: React.FC<LiveSocialFeedProps> = ({ compact = false }) => {
  const [embedKey, setEmbedKey] = useState<number>(0);
  const [fbWidth, setFbWidth] = useState<number>(() =>
    typeof window !== 'undefined' && window.innerWidth < 540 ? 320 : 500
  );

  useEffect(() => {
    const updateWidth = () => {
      setFbWidth(window.innerWidth < 540 ? 320 : 500);
    };
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Only load Tagembed if an active widget ID is configured via environment variable
  const activeTagembedId = (import.meta.env.VITE_TAGEMBED_WIDGET_ID as string | undefined)?.trim();

  useEffect(() => {
    if (!activeTagembedId) return;

    const existingScripts = document.querySelectorAll('script[src*="widget.tagembed.com/embed.min.js"]');
    existingScripts.forEach((s) => s.remove());

    const script = document.createElement('script');
    script.src = 'https://widget.tagembed.com/embed.min.js';
    script.type = 'text/javascript';
    script.async = true;
    document.body.appendChild(script);

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, [activeTagembedId, embedKey]);

  const embedHeight = compact ? 460 : 540;
  const normalizedFacebookUrl = RESTAURANT_INFO.facebookUrl.replace(
    'https://facebook.com/',
    'https://www.facebook.com/'
  );
  const facebookPageEmbedUrl = `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(
    normalizedFacebookUrl
  )}&tabs=timeline&width=${fbWidth}&height=${embedHeight}&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=true`;

  if (activeTagembedId) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-zinc-950/80 border border-zinc-800 rounded-2xl p-3">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-orange-400">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            <span>Instagram & Facebook en Vivo</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEmbedKey((k) => k + 1)}
              className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-orange-400 transition-colors"
              title="Actualizar publicaciones"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <a
              href={normalizedFacebookUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 bg-blue-600/15 hover:bg-blue-600/25 border border-blue-500/30 text-blue-400 font-bold text-[11px] rounded-xl transition-all flex items-center gap-1.5"
            >
              <Facebook className="w-3.5 h-3.5" />
              <span>Facebook</span>
              <ExternalLink className="w-3 h-3 opacity-75" />
            </a>
            <a
              href={RESTAURANT_INFO.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 bg-pink-600/15 hover:bg-pink-600/25 border border-pink-500/30 text-pink-400 font-bold text-[11px] rounded-xl transition-all flex items-center gap-1.5"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span>@panescongallina_benitez</span>
              <ExternalLink className="w-3 h-3 opacity-75" />
            </a>
          </div>
        </div>

        <div
          key={embedKey}
          className="rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950"
          style={{ minHeight: `${embedHeight}px` }}
        >
          <div
            className="tagembed-widget"
            style={{
              width: '100%',
              height: '100%',
              minHeight: `${embedHeight}px`,
              overflow: 'auto',
            }}
            data-widget-id={activeTagembedId}
            data-website="1"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Live Official Facebook Timeline Plugin */}
      <div className="lg:col-span-7 bg-zinc-950 border border-blue-500/30 rounded-2xl p-4 space-y-4 flex flex-col">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white shrink-0">
              <Facebook className="w-4 h-4 fill-current" />
            </div>
            <div>
              <div className="font-extrabold text-sm text-white flex items-center gap-2">
                <span>Facebook en Vivo</span>
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  <Radio className="w-2.5 h-2.5 animate-pulse" />
                  Tiempo Real
                </span>
              </div>
              <div className="text-[11px] text-zinc-400">facebook.com/PanesConGallinaBenitez</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEmbedKey((k) => k + 1)}
              className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-blue-400 transition-colors"
              title="Recargar muro de Facebook"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <a
              href={normalizedFacebookUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px] rounded-xl transition-all flex items-center gap-1.5"
            >
              <span>Abrir</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center bg-zinc-900/50 rounded-xl p-2 border border-zinc-800/80 overflow-hidden gap-3">
          <iframe
            key={`${embedKey}-${fbWidth}`}
            title="Publicaciones en vivo de Facebook Panes con Gallina Benítez"
            src={facebookPageEmbedUrl}
            width={fbWidth}
            height={embedHeight}
            style={{ border: 'none', overflow: 'hidden', maxWidth: '100%' }}
            scrolling="no"
            frameBorder="0"
            allowFullScreen
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            className="rounded-lg bg-white"
          />
          <a
            href={normalizedFacebookUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full py-2.5 rounded-xl bg-blue-600/15 hover:bg-blue-600/25 border border-blue-500/30 text-blue-400 font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2"
          >
            <Facebook className="w-4 h-4" />
            <span>Ver Muro Completo en Facebook</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Official Instagram Profile Showcase */}
      <div className="lg:col-span-5 bg-zinc-950 border border-pink-500/30 rounded-2xl p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full p-0.5 bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 shrink-0">
                <div className="w-full h-full rounded-full bg-zinc-950 flex items-center justify-center text-pink-400">
                  <Instagram className="w-5 h-5" />
                </div>
              </div>
              <div>
                <div className="font-black text-sm text-white">@panescongallina_benitez</div>
                <div className="text-[11px] text-zinc-400">Instagram Oficial • Usulután Este</div>
              </div>
            </div>

            <a
              href={RESTAURANT_INFO.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2 bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 hover:opacity-90 text-white font-black text-[11px] uppercase tracking-wider rounded-xl transition-all flex items-center gap-1.5 shrink-0"
            >
              <span>Seguir</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <p className="text-xs text-zinc-300 leading-relaxed bg-zinc-900/70 p-3.5 rounded-xl border border-zinc-800">
            🥖🐔 Auténtico sabor criollo desde 1968 en Barrio El Calvario, Usulután Este. Sábados de 4:00 PM a 10:00 PM.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <a
              href={RESTAURANT_INFO.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="aspect-square rounded-xl overflow-hidden border border-zinc-800 hover:border-pink-500/50 transition-all group relative"
            >
              <img
                src={getImage('pan1', pan1Img)}
                alt="Pan Con Pechuga Benítez"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/pan1.jpg';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-2.5">
                <span className="text-[10px] font-bold text-white">Pan Con Pechuga $6.00</span>
              </div>
            </a>
            <a
              href={RESTAURANT_INFO.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="aspect-square rounded-xl overflow-hidden border border-zinc-800 hover:border-pink-500/50 transition-all group relative"
            >
              <img
                src={getImage('pan2', pan2Img)}
                alt="Pan Con Entre Pierna Benítez"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/pan2.jpg';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-2.5">
                <span className="text-[10px] font-bold text-white">Pan Con Entre Pierna $6.00</span>
              </div>
            </a>
          </div>
        </div>

        <a
          href={RESTAURANT_INFO.instagramUrl}
          target="_blank"
          rel="noreferrer"
          className="w-full py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-pink-500/30 text-pink-400 font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2"
        >
          <Instagram className="w-4 h-4" />
          <span>Ver Publicaciones en Instagram</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
