import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

export default function AttackMap({ attacks }) {
  const mapContainer = useRef(null);
  const mapRef = useRef(null);
  const isMapLoadedRef = useRef(false);

  useEffect(() => {
    if (!MAPBOX_TOKEN) {
      console.error("Missing VITE_MAPBOX_TOKEN");
      return;
    }

    mapboxgl.accessToken = MAPBOX_TOKEN;

    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/dark-v11",
      center: [0, 25],
      zoom: 1.4
    });

    mapRef.current = map;

    map.on("load", () => {
      isMapLoadedRef.current = true;
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !isMapLoadedRef.current) return;
    const map = mapRef.current;

    const lastAttack = attacks[attacks.length - 1];
    if (!lastAttack) return;

    const { id, source, target, severity } = lastAttack;
    const lineId = `attack-line-${id}`;
    const color =
      severity === "High"
        ? "#f97373"
        : severity === "Medium"
        ? "#facc15"
        : "#22c55e";

    if (!map.getSource(lineId)) {
      map.addSource(lineId, {
        type: "geojson",
        data: {
          type: "Feature",
          geometry: {
            type: "LineString",
            coordinates: [
              [source.lon, source.lat],
              [target.lon, target.lat]
            ]
          }
        }
      });

      map.addLayer({
        id: lineId,
        type: "line",
        source: lineId,
        paint: {
          "line-color": color,
          "line-width": 2,
          "line-opacity": 0.8
        }
      });

      setTimeout(() => {
        if (!map.getLayer(lineId)) return;
        map.setPaintProperty(lineId, "line-opacity", 0.0);
        setTimeout(() => {
          if (map.getLayer(lineId)) map.removeLayer(lineId);
          if (map.getSource(lineId)) map.removeSource(lineId);
        }, 800);
      }, 1500);
    }
  }, [attacks]);

  return (
    <div className="relative h-[360px] sm:h-[420px] md:h-[480px]">
      <div ref={mapContainer} className="w-full h-full" />
      <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md border border-white/10 rounded-2xl px-3 py-2 text-xs sm:text-sm">
        <p className="text-gray-300">Global Attack Surface</p>
        <p className="font-semibold">Live Cyber Attack Map</p>
      </div>
    </div>
  );
}