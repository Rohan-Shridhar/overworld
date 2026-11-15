import {
  Map as MapLibreMap,
  setWorkerUrl,
  type GeoJSONSource,
  type MapLayerMouseEvent,
  type MapMouseEvent,
} from 'maplibre-gl';
import mapLibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Maximize2, Minus, Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PROVINCE_ZOOM } from '@/config/map-modes';
import { cn } from '@/lib/utils';
import type {
  CountryFeatureProperties,
  FeatureCollection,
  MapMode,
  ProvinceFeatureProperties,
} from '@/types/world';

interface WorldMapProps {
  countries?: FeatureCollection<CountryFeatureProperties>;
  provinces?: FeatureCollection<ProvinceFeatureProperties>;
  mode: MapMode;
  selectedCode: string | null;
  onSelect: (code: string | null) => void;
  onHover: (name: string | null) => void;
}

const COUNTRIES_SOURCE = 'countries';
const PROVINCES_SOURCE = 'provinces';
const OCEAN_COLOUR = '#070b11';

setWorkerUrl(mapLibreWorkerUrl);

const EMPTY_COLLECTION = { type: 'FeatureCollection', features: [] };

/** Political mode paints each state's own colour; other modes dim to one wash. */
const MODE_FILL: Record<MapMode, { colour: string | unknown[]; opacity: number }> = {
  political: { colour: ['get', 'colour'], opacity: 0.58 },
  diplomatic: { colour: '#3f6076', opacity: 0.3 },
  military: { colour: '#6b4636', opacity: 0.3 },
  economic: { colour: '#47624c', opacity: 0.28 },
  resources: { colour: '#5b5136', opacity: 0.28 },
  control: { colour: '#3f574f', opacity: 0.28 },
};

export function WorldMap({
  countries,
  provinces,
  mode,
  selectedCode,
  onSelect,
  onHover,
}: WorldMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [ready, setReady] = useState(false);
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    name: string;
    capital: string;
    code: string;
    continent: string;
  } | null>(null);

  // Map event handlers are bound once, so the latest callbacks are kept in refs.
  const selectRef = useRef(onSelect);
  const hoverRef = useRef(onHover);

  useEffect(() => {
    selectRef.current = onSelect;
    hoverRef.current = onHover;
  }, [onSelect, onHover]);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    const map = new MapLibreMap({
      container,
      style: {
        version: 8,
        sources: {},
        layers: [{ id: 'ocean', type: 'background', paint: { 'background-color': OCEAN_COLOUR } }],
      },
      center: [-8, 10],
      zoom: 1.3,
      minZoom: 1,
      maxZoom: 8,
      dragRotate: false,
      pitchWithRotate: false,
      attributionControl: false,
    });

    mapRef.current = map;

    map.on('load', () => {
      map.addSource(COUNTRIES_SOURCE, {
        type: 'geojson',
        data: EMPTY_COLLECTION as never,
        promoteId: 'id',
      });
      map.addSource(PROVINCES_SOURCE, {
        type: 'geojson',
        data: EMPTY_COLLECTION as never,
        promoteId: 'id',
      });

      map.addLayer({
        id: 'country-fill',
        type: 'fill',
        source: COUNTRIES_SOURCE,
        paint: { 'fill-color': ['get', 'colour'], 'fill-opacity': 0.58 },
      });

      map.addLayer({
        id: 'country-hover',
        type: 'fill',
        source: COUNTRIES_SOURCE,
        paint: {
          'fill-color': '#ffffff',
          'fill-opacity': [
            'case',
            ['boolean', ['feature-state', 'selected'], false],
            0.14,
            ['boolean', ['feature-state', 'hover'], false],
            0.08,
            0,
          ],
        },
      });

      map.addLayer({
        id: 'country-borders',
        type: 'line',
        source: COUNTRIES_SOURCE,
        paint: { 'line-color': '#050a10', 'line-width': 1.3, 'line-opacity': 0.95 },
      });

      map.addLayer({
        id: 'country-selected',
        type: 'line',
        source: COUNTRIES_SOURCE,
        paint: {
          'line-color': '#e6c05a',
          'line-width': ['case', ['boolean', ['feature-state', 'selected'], false], 2.2, 0],
        },
      });

      // Province boundaries only draw once the camera is close enough to read them.
      map.addLayer({
        id: 'province-fill',
        type: 'fill',
        source: PROVINCES_SOURCE,
        minzoom: PROVINCE_ZOOM,
        paint: { 'fill-color': '#7d97ae', 'fill-opacity': 0.06 },
      });

      map.addLayer({
        id: 'province-borders',
        type: 'line',
        source: PROVINCES_SOURCE,
        minzoom: PROVINCE_ZOOM,
        paint: { 'line-color': '#a8bed2', 'line-width': 0.6, 'line-opacity': 0.4 },
      });

      let hoveredId: string | number | null = null;

      map.on('mousemove', 'country-fill', (event: MapLayerMouseEvent) => {
        const feature = event.features?.[0];

        if (!feature) return;

        const properties = feature.properties as CountryFeatureProperties;

        map.getCanvas().style.cursor = 'pointer';
        hoverRef.current(properties.name);
        setTooltip({
          x: event.point.x,
          y: event.point.y,
          name: properties.name,
          capital: properties.capital,
          code: properties.code,
          continent: properties.continent,
        });

        if (feature.id === undefined || feature.id === hoveredId) return;

        if (hoveredId !== null) {
          map.setFeatureState({ source: COUNTRIES_SOURCE, id: hoveredId }, { hover: false });
        }

        map.setFeatureState({ source: COUNTRIES_SOURCE, id: feature.id }, { hover: true });
        hoveredId = feature.id;
      });

      map.on('mouseleave', 'country-fill', () => {
        map.getCanvas().style.cursor = '';
        hoverRef.current(null);
        setTooltip(null);

        if (hoveredId !== null) {
          map.setFeatureState({ source: COUNTRIES_SOURCE, id: hoveredId }, { hover: false });
          hoveredId = null;
        }
      });

      map.on('click', 'country-fill', (event: MapLayerMouseEvent) => {
        const properties = event.features?.[0]?.properties as CountryFeatureProperties | undefined;

        if (properties) selectRef.current(properties.code);
      });

      map.on('click', (event: MapMouseEvent) => {
        const hits = map.queryRenderedFeatures(event.point, { layers: ['country-fill'] });

        if (hits.length === 0) selectRef.current(null);
      });

      setReady(true);
    });

    return () => {
      map.remove();
      mapRef.current = null;
      setReady(false);
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;

    if (!ready || !map || !countries) return;

    (map.getSource(COUNTRIES_SOURCE) as GeoJSONSource | undefined)?.setData(countries as never);
  }, [ready, countries]);

  useEffect(() => {
    const map = mapRef.current;

    if (!ready || !map || !provinces) return;

    (map.getSource(PROVINCES_SOURCE) as GeoJSONSource | undefined)?.setData(provinces as never);
  }, [ready, provinces]);

  useEffect(() => {
    const map = mapRef.current;

    if (!ready || !map) return;

    const paint = MODE_FILL[mode];

    map.setPaintProperty('country-fill', 'fill-color', paint.colour as never);
    map.setPaintProperty('country-fill', 'fill-opacity', paint.opacity);
  }, [ready, mode]);

  useEffect(() => {
    const map = mapRef.current;

    if (!ready || !map || !countries) return;

    countries.features.forEach((feature) => {
      map.setFeatureState(
        { source: COUNTRIES_SOURCE, id: feature.id },
        { selected: feature.properties.code === selectedCode },
      );
    });
  }, [ready, countries, selectedCode]);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    const observer = new ResizeObserver(() => {
      mapRef.current?.resize();
    });

    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative h-full w-full" role="region" aria-label="World map">
      <div ref={containerRef} className="h-full w-full" />

      {tooltip ? (
        <div
          className="pointer-events-none absolute z-20 max-w-[230px] rounded-sm border border-border bg-popover/95 px-2.5 py-1.5 shadow-lg"
          style={{ left: tooltip.x + 14, top: tooltip.y + 12 }}
        >
          <p className="text-[12px] font-medium text-foreground">{tooltip.name}</p>
          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            {tooltip.code}
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {tooltip.continent} — capital {tooltip.capital}
          </p>
        </div>
      ) : null}

      <div className="absolute bottom-4 right-4 flex flex-col overflow-hidden rounded-sm border border-border bg-card/95 shadow-lg">
        <button
          type="button"
          onClick={() => mapRef.current?.zoomTo(mapRef.current.getZoom() + 0.8, { duration: 240 })}
          aria-label="Zoom in"
          className="flex size-8 items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <Plus className="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => mapRef.current?.zoomTo(mapRef.current.getZoom() - 0.8, { duration: 240 })}
          aria-label="Zoom out"
          className={cn(
            'flex size-8 items-center justify-center border-t border-border text-muted-foreground',
            'transition-colors hover:bg-accent hover:text-foreground',
          )}
        >
          <Minus className="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() =>
            mapRef.current?.flyTo({ center: [-8, 10], zoom: 1.3, bearing: 0, pitch: 0, duration: 700 })
          }
          aria-label="Reset camera"
          className="flex size-8 items-center justify-center border-t border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <Maximize2 className="size-3.5" aria-hidden="true" />
        </button>
      </div>

      <p className="pointer-events-none absolute right-4 top-3 font-mono text-[10px] text-muted-foreground/70">
        provinces at zoom {PROVINCE_ZOOM}
      </p>
    </div>
  );
}
