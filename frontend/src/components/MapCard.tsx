import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import { useStore } from '../state/store';
import type { Location } from '../types';
import { CloseIcon, ExpandIcon, LocationIcon } from './icons';

const TILE_URL = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
const TILE_ATTR = '&copy; <a href="https://carto.com/">CARTO</a>';
const SINGAPORE: [number, number] = [1.3521, 103.8198];
const DEFAULT_ZOOM = 11;

function buildPinIcon(loc: Location, isSelected: boolean): L.DivIcon {
  const area = loc.weather.area ?? `${loc.latitude.toFixed(2)}, ${loc.longitude.toFixed(2)}`;
  const temp =
    loc.weather.temperature_c != null ? `${Math.round(loc.weather.temperature_c)}°` : '--';
  const bg = isSelected ? 'rgba(255,255,255,0.28)' : 'rgba(15,20,30,0.72)';
  const border = isSelected
    ? '1.5px solid rgba(255,255,255,0.75)'
    : '1px solid rgba(255,255,255,0.25)';
  const stemOpacity = isSelected ? '0.75' : '0.40';
  const dotOpacity = isSelected ? '0.90' : '0.55';
  const fontSize = isSelected ? '12' : '11';
  const fontWeight = isSelected ? '700' : '500';

  const html = `<div style="position:relative;transform:translateX(-50%);display:inline-flex;flex-direction:column;align-items:center;cursor:pointer;pointer-events:none;">
    <div style="background:${bg};border:${border};border-radius:99px;padding:3px 8px;color:rgba(255,255,255,0.95);font-size:${fontSize}px;font-weight:${fontWeight};font-family:-apple-system,sans-serif;white-space:nowrap;backdrop-filter:blur(8px);box-shadow:0 2px 8px rgba(0,0,0,0.35);">${area} ${temp}</div>
    <div style="width:1.5px;height:6px;background:rgba(255,255,255,${stemOpacity});"></div>
    <div style="width:5px;height:5px;border-radius:50%;background:rgba(255,255,255,${dotOpacity});"></div>
  </div>`;

  return L.divIcon({ html, className: '', iconAnchor: [0, 33] });
}

interface BoundsControllerProps {
  locations: Location[];
  isFullscreen: boolean;
}

function BoundsController({ locations, isFullscreen }: BoundsControllerProps) {
  const map = useMap();

  useEffect(() => {
    map.invalidateSize();
    if (locations.length === 0) {
      map.setView(SINGAPORE, DEFAULT_ZOOM, { animate: false });
      return;
    }
    if (locations.length === 1) {
      map.setView([locations[0].latitude, locations[0].longitude], DEFAULT_ZOOM, { animate: true });
      return;
    }
    map.fitBounds(
      locations.map((l) => [l.latitude, l.longitude] as [number, number]),
      { padding: [40, 40], maxZoom: 14, animate: true },
    );
  }, [map, locations, isFullscreen]);

  return null;
}

interface MapInnerProps {
  locations: Location[];
  selectedId: number | null;
  select: (id: number) => void;
  isFullscreen: boolean;
}

function MapInner({ locations, selectedId, select, isFullscreen }: MapInnerProps) {
  return (
    <>
      <TileLayer url={TILE_URL} attribution={TILE_ATTR} />
      <BoundsController locations={locations} isFullscreen={isFullscreen} />
      {locations.map((loc) => (
        <Marker
          key={loc.id}
          position={[loc.latitude, loc.longitude]}
          icon={buildPinIcon(loc, loc.id === selectedId)}
          zIndexOffset={loc.id === selectedId ? 1000 : 0}
          eventHandlers={{ click: () => select(loc.id) }}
        />
      ))}
    </>
  );
}

export function MapCard() {
  const { locations, selectedId, select } = useStore();
  const [isFullscreen, setIsFullscreen] = useState(false);

  const innerProps: MapInnerProps = { locations, selectedId, select, isFullscreen };

  return (
    <>
      <section
        className="flex flex-col overflow-hidden rounded-2xl border border-white/15 bg-white/[0.08] backdrop-blur-xl"
        style={{ height: '280px' }}
      >
        <header className="flex shrink-0 items-center justify-between px-4 py-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">
            <LocationIcon className="h-3.5 w-3.5" />
            <span>Map</span>
          </div>
          <button
            type="button"
            onClick={() => setIsFullscreen(true)}
            aria-label="Expand map"
            className="rounded-md p-1 text-white/50 transition hover:bg-white/10 hover:text-white/80"
          >
            <ExpandIcon className="h-3.5 w-3.5" />
          </button>
        </header>
        <div className="min-h-0 flex-1">
          <MapContainer
            center={SINGAPORE}
            zoom={DEFAULT_ZOOM}
            style={{ height: '100%', width: '100%' }}
            zoomControl={false}
            attributionControl={false}
          >
            <MapInner {...innerProps} />
          </MapContainer>
        </div>
      </section>

      {isFullscreen &&
        createPortal(
          <div
            style={{ position: 'fixed', inset: 0, zIndex: 9999 }}
            role="dialog"
            aria-label="Map fullscreen"
          >
            <MapContainer
              center={SINGAPORE}
              zoom={DEFAULT_ZOOM}
              style={{ height: '100%', width: '100%' }}
              zoomControl
            >
              <MapInner {...innerProps} />
            </MapContainer>
            <button
              type="button"
              onClick={() => setIsFullscreen(false)}
              aria-label="Close fullscreen map"
              style={{
                position: 'absolute',
                top: 12,
                right: 12,
                zIndex: 10000,
                background: 'rgba(15,20,30,0.75)',
                border: '1px solid rgba(255,255,255,0.22)',
                borderRadius: 8,
                padding: 8,
                cursor: 'pointer',
                backdropFilter: 'blur(8px)',
                color: 'rgba(255,255,255,0.85)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}
