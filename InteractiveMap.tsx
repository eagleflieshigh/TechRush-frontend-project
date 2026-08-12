import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { ItineraryItem, CategoryType } from '../types';

interface InteractiveMapProps {
  items: ItineraryItem[];
  centerLat?: number;
  centerLng?: number;
  activeLocation?: string;
  selectedDay?: number;
  onSelectActivity?: (item: ItineraryItem) => void;
  className?: string;
}

// Map style tile options
type MapTileStyle = 'voyager' | 'satellite' | 'dark' | 'osm';

const TILE_LAYERS: Record<MapTileStyle, { url: string; attribution: string; name: string }> = {
  voyager: {
    name: 'Carto Voyager (Clean)',
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
  },
  satellite: {
    name: 'Satellite View',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
  },
  dark: {
    name: 'Dark Canvas',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap &copy; CARTO',
  },
  osm: {
    name: 'Street Map',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
  },
};

// Default coordinates dictionary for popular destinations
const DESTINATION_COORDS: Record<string, { lat: number; lng: number }> = {
  kyoto: { lat: 35.0116, lng: 135.7681 },
  tokyo: { lat: 35.6762, lng: 139.6503 },
  bali: { lat: -8.4095, lng: 115.1889 },
  paris: { lat: 48.8566, lng: 2.3522 },
  amalfi: { lat: 40.634, lng: 14.6027 },
  'amalfi coast': { lat: 40.634, lng: 14.6027 },
  iceland: { lat: 64.1466, lng: -21.9426 },
  santorini: { lat: 36.3932, lng: 25.4615 },
  'new york': { lat: 40.7128, lng: -74.006 },
};

// Offset generator for items without exact lat/lng so markers don't stack
function getOffsetCoords(baseLat: number, baseLng: number, index: number) {
  const angle = (index * 60 * Math.PI) / 180;
  const radius = 0.012 + (index % 3) * 0.008;
  return {
    lat: baseLat + radius * Math.cos(angle),
    lng: baseLng + radius * Math.sin(angle),
  };
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  items = [],
  centerLat,
  centerLng,
  activeLocation = 'Kyoto, Japan',
  selectedDay,
  onSelectActivity,
  className = 'h-[500px]',
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const polylineRef = useRef<L.Polyline | null>(null);

  const [tileStyle, setTileStyle] = useState<MapTileStyle>('voyager');
  const [geocodingQuery, setGeocodingQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<ItineraryItem | null>(null);

  // Derive initial center lat/lng
  const getInitialCenter = (): { lat: number; lng: number } => {
    if (centerLat && centerLng) return { lat: centerLat, lng: centerLng };
    const locLower = activeLocation.toLowerCase();
    for (const key in DESTINATION_COORDS) {
      if (locLower.includes(key)) return DESTINATION_COORDS[key];
    }
    return DESTINATION_COORDS.kyoto;
  };

  // Filter items by selected day if specified
  const filteredItems = selectedDay
    ? items.filter((i) => i.dayNumber === selectedDay)
    : items;

  // Initialize map instance
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const initial = getInitialCenter();
      const map = L.map(mapContainerRef.current, {
        center: [initial.lat, initial.lng],
        zoom: 13,
        zoomControl: false,
      });

      // Add Zoom Control to top right
      L.control.zoom({ position: 'topright' }).addTo(map);

      // Add Tile Layer
      const tileConfig = TILE_LAYERS[tileStyle];
      L.tileLayer(tileConfig.url, {
        attribution: tileConfig.attribution,
        maxZoom: 19,
      }).addTo(map);

      markersLayerRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update tile layer on style change
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        map.removeLayer(layer);
      }
    });

    const tileConfig = TILE_LAYERS[tileStyle];
    L.tileLayer(tileConfig.url, {
      attribution: tileConfig.attribution,
      maxZoom: 19,
    }).addTo(map);
  }, [tileStyle]);

  // Render markers and route polylines
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersLayerRef.current;
    if (!map || !markersGroup) return;

    markersGroup.clearLayers();
    if (polylineRef.current) {
      map.removeLayer(polylineRef.current);
      polylineRef.current = null;
    }

    const baseCoords = getInitialCenter();
    const latLngList: L.LatLngExpression[] = [];

    filteredItems.forEach((item, index) => {
      let lat = item.lat;
      let lng = item.lng;

      if (!lat || !lng) {
        const offset = getOffsetCoords(baseCoords.lat, baseCoords.lng, index);
        lat = offset.lat;
        lng = offset.lng;
      }

      latLngList.push([lat, lng]);

      // Category color mapping
      let categoryColor = '#d3e9c7'; // Stay
      let categoryIcon = 'hotel';
      if (item.category === 'Dining') {
        categoryColor = '#ffb5a0';
        categoryIcon = 'restaurant';
      } else if (item.category === 'Sights') {
        categoryColor = '#ffdbd1';
        categoryIcon = 'photo_camera';
      } else if (item.category === 'Travel') {
        categoryColor = '#d9e3f7';
        categoryIcon = 'directions_bus';
      }

      // Custom DivIcon marker
      const markerHtml = `
        <div style="
          background-color: #050e1c;
          color: white;
          border: 2px solid white;
          border-radius: 9999px;
          padding: 4px 10px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: sans-serif;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          transform: translate(-50%, -100%);
          white-space: nowrap;
        ">
          <span style="
            background-color: ${categoryColor};
            color: #050e1c;
            width: 18px;
            height: 18px;
            border-radius: 9999px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 10px;
          ">
            ${index + 1}
          </span>
          <span>${item.title.substring(0, 18)}${item.title.length > 18 ? '...' : ''}</span>
        </div>
      `;

      const customIcon = L.divIcon({
        html: markerHtml,
        className: 'custom-map-marker',
        iconSize: [120, 32],
        iconAnchor: [60, 32],
      });

      const marker = L.marker([lat, lng], { icon: customIcon });

      // Popup Content
      const userPhotoThumb = item.userPhotos && item.userPhotos.length > 0 ? item.userPhotos[0] : null;
      const popupHtml = `
        <div style="font-family: 'Work Sans', sans-serif; padding: 4px; max-width: 240px;">
          <div style="font-size: 10px; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 700; color: #9f4125; margin-bottom: 2px;">
            DAY ${item.dayNumber} • ${item.time}
          </div>
          <h4 style="font-size: 14px; font-weight: 700; color: #050e1c; margin: 0 0 6px 0;">${item.title}</h4>
          ${
            item.image || userPhotoThumb
              ? `<img src="${userPhotoThumb || item.image}" style="width: 100%; height: 110px; object-fit: cover; border-radius: 12px; margin-bottom: 8px;" />`
              : ''
          }
          <p style="font-size: 11px; color: #44474c; margin: 0 0 8px 0; line-height: 1.4;">${item.description}</p>
          <div style="display: flex; justify-content: space-between; align-items: center; font-size: 11px; font-weight: 600; border-top: 1px solid #eee; padding-top: 6px;">
            <span style="color: #75777d;">📍 ${item.location}</span>
            <span style="color: #050e1c; background: #f5f3ee; padding: 2px 8px; border-radius: 99px;">$${item.costUSD}</span>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml);
      marker.on('click', () => {
        setSelectedActivity(item);
        if (onSelectActivity) onSelectActivity(item);
      });

      markersGroup.addLayer(marker);
    });

    // Draw route polyline if there are 2+ points
    if (latLngList.length >= 2) {
      polylineRef.current = L.polyline(latLngList, {
        color: '#9f4125',
        weight: 3,
        dashArray: '6, 8',
        opacity: 0.85,
      }).addTo(map);
    }

    // Fit bounds if markers exist
    if (latLngList.length > 0) {
      const bounds = L.latLngBounds(latLngList);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
    }
  }, [filteredItems, activeLocation, centerLat, centerLng]);

  // Geocoding function using OpenStreetMap Nominatim
  const handleGeocodeSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!geocodingQuery.trim() || !mapInstanceRef.current) return;

    setIsSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          geocodingQuery
        )}`
      );
      const data = await res.json();

      if (data && data.length > 0) {
        const first = data[0];
        const lat = parseFloat(first.lat);
        const lon = parseFloat(first.lon);

        const map = mapInstanceRef.current;
        map.flyTo([lat, lon], 14, { duration: 1.5 });

        // Add search result marker
        if (markersLayerRef.current) {
          const searchMarkerHtml = `
            <div style="background: #9f4125; color: white; padding: 6px 12px; border-radius: 99px; font-weight: 700; font-size: 11px; border: 2px solid white; box-shadow: 0 4px 12px rgba(0,0,0,0.3);">
              📍 ${first.display_name.split(',')[0]}
            </div>
          `;
          const icon = L.divIcon({
            html: searchMarkerHtml,
            className: 'search-result-marker',
            iconSize: [120, 30],
          });
          const marker = L.marker([lat, lon], { icon }).addTo(markersLayerRef.current);
          marker.bindPopup(`<b>${first.display_name}</b>`).openPopup();
        }
      }
    } catch (err) {
      console.error('Geocoding error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  // Recenter map
  const handleRecenter = () => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const base = getInitialCenter();
    map.flyTo([base.lat, base.lng], 13, { duration: 1 });
  };

  return (
    <div
      className={`relative w-full rounded-3xl overflow-hidden border border-[#c5c6cc]/30 shadow-lg bg-[#f0eee9] ${
        isFullscreen ? 'fixed inset-4 z-50 h-[calc(100vh-32px)]' : className
      }`}
    >
      {/* Top Controls Overlay Bar */}
      <div className="absolute top-4 left-4 right-4 z-[400] flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Geocoder Search Bar */}
        <form
          onSubmit={handleGeocodeSearch}
          className="pointer-events-auto relative flex items-center w-full sm:w-72 bg-[#f8f6f0]/95 backdrop-blur-md border border-[#c8c1b0] rounded-full shadow-lg overflow-hidden"
        >
          <span className="material-symbols-outlined absolute left-3 text-[#5a6b47] text-sm">
            search
          </span>
          <input
            type="text"
            placeholder="Search location pin..."
            value={geocodingQuery}
            onChange={(e) => setGeocodingQuery(e.target.value)}
            className="w-full bg-transparent py-2 pl-9 pr-16 text-xs font-body-md text-[#242e1d] focus:outline-none"
          />
          <button
            type="submit"
            disabled={isSearching}
            className="absolute right-1 text-[10px] font-label-caps bg-[#2e3b22] text-white px-3 py-1 rounded-full hover:bg-[#3b482b] cursor-pointer"
          >
            {isSearching ? '...' : 'Pin'}
          </button>
        </form>

        {/* Map Tile & View Controls */}
        <div className="pointer-events-auto flex items-center gap-1.5 bg-[#f8f6f0]/95 backdrop-blur-md p-1.5 rounded-full border border-[#c8c1b0] shadow-lg">
          <select
            value={tileStyle}
            onChange={(e) => setTileStyle(e.target.value as MapTileStyle)}
            className="bg-transparent text-[11px] font-label-caps text-[#242e1d] font-semibold focus:outline-none cursor-pointer px-2"
          >
            <option value="voyager">🗺️ Voyager</option>
            <option value="satellite">🛰️ Satellite</option>
            <option value="dark">🌙 Dark</option>
            <option value="osm">🛣️ Street</option>
          </select>

          <button
            onClick={handleRecenter}
            title="Recenter Map"
            className="w-7 h-7 rounded-full bg-[#eae5d9] text-[#242e1d] flex items-center justify-center hover:bg-[#2e3b22] hover:text-white transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">my_location</span>
          </button>

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Map'}
            className="w-7 h-7 rounded-full bg-[#eae5d9] text-[#242e1d] flex items-center justify-center hover:bg-[#2e3b22] hover:text-white transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">
              {isFullscreen ? 'fullscreen_exit' : 'fullscreen'}
            </span>
          </button>
        </div>
      </div>

      {/* Map Element Container */}
      <div ref={mapContainerRef} className="w-full h-full z-10" />

      {/* Selected Activity Quick Info Banner at Bottom */}
      {selectedActivity && (
        <div className="absolute bottom-4 left-4 right-4 z-[400] bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-[#c5c6cc]/30 shadow-2xl flex items-center justify-between gap-3 animate-fade-in">
          <div className="flex items-center gap-3">
            {selectedActivity.image && (
              <img
                src={selectedActivity.image}
                alt={selectedActivity.title}
                className="w-12 h-12 rounded-xl object-cover border border-[#c5c6cc]/30"
              />
            )}
            <div>
              <span className="font-label-caps text-[10px] text-[#9f4125] font-semibold block">
                DAY {selectedActivity.dayNumber} • {selectedActivity.time}
              </span>
              <h4 className="font-headline-sm text-sm text-[#050e1c] font-bold">
                {selectedActivity.title}
              </h4>
              <p className="text-[11px] text-[#75777d] truncate max-w-xs">
                📍 {selectedActivity.location}
              </p>
            </div>
          </div>

          <button
            onClick={() => setSelectedActivity(null)}
            className="text-[#75777d] hover:text-[#050e1c] p-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">close</span>
          </button>
        </div>
      )}
    </div>
  );
};
