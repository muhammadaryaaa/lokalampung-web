"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Compass, Info, List, Map as MapIcon, MapPin, ZoomIn, ZoomOut } from "lucide-react";
import "leaflet/dist/leaflet.css";
import { REGIONS_15 } from "@/data/regions";
import { CULTURE_ENTRIES } from "@/data/cultures";
import { ALL_CULTURE_CATEGORIES } from "@/data/types";
import lampungGeoJson from "@/data/lampung-geojson.json";
import { getJuraiTokens } from "@/lib/jurai-theme";
import { TanyaLokaLogo } from "./TanyaLokaLogo";
import { useTanyaLoka } from "./TanyaLokaProvider";

const TRANSPARENT_TILE =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVQI12NgAAIAAAUAAeImBZsAAAAASUVORK5CYII=";

const JURAI_MAP_COLORS: Record<string, string> = {
  Pepadun: "#8E2A2F",
  Saibatin: "#1F5F7A",
  Campuran: "#B84A39",
};

const GEOGRAPHIC_MARKERS = [
  { name: "Gunung Anak Krakatau", note: "Kawasan vulkanik Selat Sunda, Kab. Lampung Selatan", lat: -6.102, lng: 105.423 },
  { name: "Teluk Lampung", note: "Teluk utama di selatan Kota Bandar Lampung & Pesawaran", lat: -5.56, lng: 105.28 },
  { name: "Teluk Semangka", note: "Teluk pesisir barat-selatan di Kab. Tanggamus", lat: -5.58, lng: 104.72 },
  { name: "Selat Sunda", note: "Perairan penghubung Pulau Sumatera dan Jawa", lat: -5.92, lng: 105.78 },
];

function normalizeRegionSlug(kabkot: string): string {
  return kabkot.trim().toLowerCase().replace(/\s+/g, "-");
}

export function LampungMapClient() {
  const searchParams = useSearchParams();
  const initialRegion = searchParams.get("wilayah") || REGIONS_15[0].id;
  const { openWithQuestion, setCustomPageMeta } = useTanyaLoka();

  const [juraiFilter, setJuraiFilter] = useState<"all" | "Pepadun" | "Saibatin">("all");
  const [catFilter, setCatFilter] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string>(initialRegion);
  const [listMode, setListMode] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [tileOffline, setTileOffline] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<import("leaflet").Map | null>(null);
  const layerGroupRef = useRef<import("leaflet").LayerGroup | null>(null);
  const fittedOnceRef = useRef(false);

  const visibleRegions = useMemo(() => {
    return REGIONS_15.filter((r) => {
      if (juraiFilter !== "all" && r.jurai !== juraiFilter) return false;
      if (catFilter !== "all") {
        const hasCat = CULTURE_ENTRIES.some(
          (c) => c.regionIds.includes(r.id) && c.category === catFilter
        );
        if (!hasCat) return false;
      }
      return true;
    });
  }, [juraiFilter, catFilter]);

  const selectedRegion = useMemo(
    () => REGIONS_15.find((r) => r.id === selectedId) || REGIONS_15[0],
    [selectedId]
  );

  const regionCultures = useMemo(
    () =>
      CULTURE_ENTRIES.filter(
        (c) =>
          c.regionIds.includes(selectedRegion.id) &&
          (catFilter === "all" || c.category === catFilter)
      ),
    [selectedRegion.id, catFilter]
  );

  const juraiToken = getJuraiTokens(selectedRegion.jurai);

  // Sync Tanya Loka contextual prompts with selected region
  useEffect(() => {
    setCustomPageMeta({
      label: selectedRegion.name,
      contextPrompt: `Pengunjung sedang memilih ${selectedRegion.name} (Ibu Kota: ${selectedRegion.capital}, Jurai: ${selectedRegion.jurai}, Dialek: ${selectedRegion.dialect}).`,
      suggestions: [
        `Budaya apa saja yang berasal dari ${selectedRegion.name}?`,
        `Apa ciri khas dialek di ${selectedRegion.name}?`,
        `Jelaskan adat ${selectedRegion.jurai} di wilayah ini`,
        "Di mana persebaran wilayah Saibatin dan Pepadun di Lampung?",
      ],
    });
    return () => setCustomPageMeta(null);
  }, [selectedRegion, setCustomPageMeta]);

  useEffect(() => {
    if (listMode || !mapContainerRef.current) return;
    let cancelled = false;

    async function initMap() {
      try {
        const L = (await import("leaflet")).default;
        if (cancelled || !mapContainerRef.current) return;

        if (!mapInstanceRef.current) {
          const map = L.map(mapContainerRef.current, {
            center: [-4.85, 104.95],
            zoom: 8,
            minZoom: 7,
            maxZoom: 13,
            scrollWheelZoom: false,
            zoomControl: false,
          });
          const tiles = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "&copy; OpenStreetMap",
            maxZoom: 18,
            errorTileUrl: TRANSPARENT_TILE,
          });
          tiles.on("tileerror", () => setTileOffline(true));
          tiles.addTo(map);
          mapInstanceRef.current = map;
          layerGroupRef.current = L.layerGroup().addTo(map);
        }

        const layerGroup = layerGroupRef.current;
        const map = mapInstanceRef.current;
        if (!layerGroup || !map) return;

        layerGroup.clearLayers();

        const visibleSet = new Set(visibleRegions.map((r) => r.id));

        // 1. Render Real Administrative GeoJSON Boundaries for all 15 districts + Danau Ranau
        const geoLayer = L.geoJSON(lampungGeoJson as unknown as GeoJSON.GeoJsonObject, {
          style: (feature) => {
            const kabkot = String(feature?.properties?.kabkot || "");
            if (kabkot.toLowerCase() === "danau") {
              return {
                color: "#1F5F7A",
                weight: 1,
                fillColor: "#5DA7C4",
                fillOpacity: 0.45,
              };
            }
            const slug = normalizeRegionSlug(kabkot);
            const reg = REGIONS_15.find((r) => r.id === slug);
            const visible = visibleSet.has(slug);
            const selected = slug === selectedId;
            const color = reg ? JURAI_MAP_COLORS[reg.jurai] || "#5A161D" : "#64748B";

            return {
              color: selected ? "#D4AF37" : visible ? color : "#94A3B8",
              weight: selected ? 3 : 1.4,
              fillColor: visible ? color : "#CBD5E1",
              fillOpacity: selected ? 0.52 : visible ? 0.28 : 0.12,
            };
          },
          onEachFeature: (feature, layer) => {
            const kabkot = String(feature?.properties?.kabkot || "");
            if (kabkot.toLowerCase() === "danau") {
              layer.bindTooltip("Danau Ranau (Batas Lampung Barat–Sumatera Selatan)", { sticky: true });
              return;
            }
            const slug = normalizeRegionSlug(kabkot);
            const reg = REGIONS_15.find((r) => r.id === slug);
            if (!reg) return;

            const entryCount = CULTURE_ENTRIES.filter((c) => c.regionIds.includes(reg.id)).length;
            layer.bindTooltip(
              `<div style="font-family:inherit;padding:2px 0">
                <strong style="color:#2B0C10;font-size:12px">${reg.name}</strong><br/>
                <span style="font-size:11px;color:#555">${reg.jurai} • ${entryCount} entri budaya</span>
              </div>`,
              { sticky: true }
            );

            layer.on({
              mouseover: (e) => {
                if (slug !== selectedId && visibleSet.has(slug)) {
                  (e.target as import("leaflet").Path).setStyle({
                    weight: 2.6,
                    fillOpacity: 0.44,
                  });
                }
              },
              mouseout: () => {
                geoLayer.resetStyle();
              },
              click: () => {
                setSelectedId(reg.id);
              },
            });
          },
        });
        geoLayer.addTo(layerGroup);

        if (!fittedOnceRef.current) {
          const b = geoLayer.getBounds();
          if (b.isValid()) {
            map.fitBounds(b, { padding: [18, 18] });
            fittedOnceRef.current = true;
          }
        }

        // 2. Render District Center Markers
        visibleRegions.forEach((reg) => {
          const color = JURAI_MAP_COLORS[reg.jurai] || "#5A161D";
          const isSelected = reg.id === selectedId;
          const marker = L.circleMarker([reg.lat, reg.lng], {
            radius: isSelected ? 8.5 : 5.5,
            color: isSelected ? "#D4AF37" : "#FFFFFF",
            weight: isSelected ? 3 : 1.75,
            fillColor: color,
            fillOpacity: 0.96,
          });
          marker.bindPopup(
            `<div style="min-width:170px">
              <strong style="color:#2B0C10;font-size:13px">${reg.name}</strong><br/>
              <span style="font-size:11px;color:#555">Ibu Kota: ${reg.capital} • ${reg.jurai}</span>
            </div>`
          );
          marker.on("click", () => {
            setSelectedId(reg.id);
            map.panTo([reg.lat, reg.lng]);
          });
          marker.addTo(layerGroup);
        });

        // 3. Verified Coastal & Volcanic Geographic Reference Points
        GEOGRAPHIC_MARKERS.forEach((geo) => {
          const pin = L.circleMarker([geo.lat, geo.lng], {
            radius: 4.5,
            color: "#1F5F7A",
            weight: 1.5,
            fillColor: "#E8CF7A",
            fillOpacity: 0.9,
          });
          pin.bindTooltip(`<strong>${geo.name}</strong><br/>${geo.note}`, { direction: "top" });
          pin.addTo(layerGroup);
        });
      } catch {
        setMapError(true);
      }
    }

    initMap();
    return () => {
      cancelled = true;
    };
  }, [visibleRegions, selectedId, listMode]);

  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        fittedOnceRef.current = false;
      }
    };
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-tapisDeep/15">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-terracotta">
            Geografis &amp; Persebaran 15 Wilayah
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl text-tapisDeep mt-1">
            Peta Budaya Provinsi Lampung
          </h1>
          <p className="text-sm text-gray-600 mt-1.5 max-w-2xl">
            Batas administratif 15 kabupaten/kota Provinsi Lampung beserta konteks perairan Teluk Lampung, Teluk Semangka, Selat Sunda, dan Gunung Anak Krakatau.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["all", "Pepadun", "Saibatin"] as const).map((j) => (
            <button
              key={j}
              type="button"
              onClick={() => setJuraiFilter(j)}
              className={`px-3.5 py-2 rounded-full text-xs font-bold min-h-[38px] transition-colors ${
                juraiFilter === j
                  ? j === "Saibatin"
                    ? "bg-laut text-white"
                    : "bg-tapisDeep text-white"
                  : "bg-white border border-gray-200 text-tapisDeep hover:border-tapisGold"
              }`}
            >
              {j === "all" ? "Semua Jurai" : `Dominan ${j}`}
            </button>
          ))}

          <select
            aria-label="Filter kategori budaya di peta"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="px-3.5 py-2 rounded-full bg-white border border-gray-200 text-xs font-semibold text-tapisDeep min-h-[38px] max-w-[210px] truncate"
          >
            <option value="all">Semua Kategori</option>
            {ALL_CULTURE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setListMode((v) => !v)}
            className="px-3.5 py-2 rounded-full bg-sand text-tapisDeep text-xs font-bold inline-flex items-center gap-1.5 min-h-[38px]"
          >
            {listMode ? <MapIcon className="w-3.5 h-3.5" /> : <List className="w-3.5 h-3.5" />}
            <span>{listMode ? "Mode Peta" : "Mode Daftar"}</span>
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 mt-6 items-start">
        {/* Map or Accessible Fallback List */}
        <div className="lg:col-span-7 min-w-0 w-full space-y-2.5">
          {!listMode && !mapError ? (
            <div className="relative rounded-2xl overflow-hidden border border-tapisDeep/15 shadow-md bg-[#E8DFCC]">
              <div
                ref={mapContainerRef}
                className="w-full h-[420px] sm:h-[480px] lg:h-[560px]"
                style={{ backgroundColor: "#E8DFCC" }}
              />

              {/* Custom Zoom Controls */}
              <div className="absolute top-3 left-3 z-[400] flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => mapInstanceRef.current?.zoomIn()}
                  aria-label="Perbesar peta"
                  className="w-9 h-9 rounded-lg bg-white/95 border border-tapisDeep/15 text-tapisDeep shadow flex items-center justify-center hover:bg-ivory"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => mapInstanceRef.current?.zoomOut()}
                  aria-label="Perkecil peta"
                  className="w-9 h-9 rounded-lg bg-white/95 border border-tapisDeep/15 text-tapisDeep shadow flex items-center justify-center hover:bg-ivory"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
              </div>

              {tileOffline && (
                <div className="absolute top-3 right-3 z-[400] bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-lg shadow border border-tapisDeep/15 text-[11px] text-tapisDeep max-w-[230px]">
                  Lapisan jalan offline — batas GeoJSON 15 wilayah tetap akurat &amp; interaktif.
                </div>
              )}

              <div className="absolute bottom-3 left-3 z-[400] bg-white/95 backdrop-blur-md px-3.5 py-2.5 rounded-xl shadow-lg border border-gray-200 text-[11px] space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#8E2A2F] inline-block" />
                  <span className="font-semibold text-gray-800">Pepadun (Marun)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#1F5F7A] inline-block" />
                  <span className="font-semibold text-gray-800">Saibatin (Biru Laut)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#B84A39] inline-block" />
                  <span className="font-semibold text-gray-800">Campuran / Kota</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#E8CF7A] border border-laut inline-block" />
                  <span className="font-semibold text-gray-800">Teluk, Selat &amp; Krakatau</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-tapisDeep/15 p-5">
              <p className="text-xs font-bold text-terracotta mb-3">
                {mapError
                  ? "Peta interaktif tidak dapat dimuat (menampilkan tampilan daftar aksesibel)."
                  : "Tampilan Daftar 15 Kabupaten/Kota Lampung"}
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                {visibleRegions.map((reg) => (
                  <button
                    key={reg.id}
                    type="button"
                    onClick={() => setSelectedId(reg.id)}
                    className={`p-4 rounded-xl border text-left transition-colors ${
                      reg.id === selectedId
                        ? "border-tapisGold bg-ivory"
                        : "border-gray-200 hover:border-tapisDeep/40"
                    }`}
                  >
                    <p className="font-bold text-sm text-tapisDeep">{reg.name}</p>
                    <p className="text-xs text-gray-600 mt-0.5">
                      {reg.capital} • {reg.jurai}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <p className="text-[11px] text-gray-500 flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-tapisMaroon" />
            <span>
              Sumber batas administratif 15 kabupaten/kota: Indonesia Atlas (olah data spasial tingkat kabupaten/kota, proyeksi WGS84). Klik wilayah untuk detail budaya &amp; filter.
            </span>
          </p>
        </div>

        {/* Selected Region Detail (Adapts Pepadun vs Saibatin accent) + Region List */}
        <div className="lg:col-span-5 min-w-0 w-full flex flex-col gap-4 lg:h-[560px]">
          <div className={`p-6 rounded-2xl shadow-md shrink-0 transition-colors ${juraiToken.surfaceClass}`}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/15 text-tapisGoldSoft text-[11px] font-bold">
                  {selectedRegion.jurai} • {selectedRegion.dialect}
                </span>
                <h2 className="font-serif text-3xl mt-1.5">{selectedRegion.name}</h2>
                <p className="text-xs text-white/75">Ibu Kota: {selectedRegion.capital}</p>
              </div>
              <Link
                href={`/budaya?wilayah=${selectedRegion.id}`}
                className="px-3.5 py-2 rounded-xl bg-tapisGold text-tapisDeep text-xs font-bold hover:bg-tapisGoldSoft transition-colors shrink-0"
              >
                Lihat Entri →
              </Link>
            </div>

            <p className="text-xs sm:text-sm text-white/85 mt-3 leading-relaxed">
              {selectedRegion.summary}
            </p>

            <div className="mt-4 pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-tapisGold">
                Budaya Terkait ({regionCultures.length})
              </p>
              <button
                type="button"
                onClick={() =>
                  openWithQuestion(
                    `Ceritakan warisan budaya dan tradisi khas dari ${selectedRegion.name}`
                  )
                }
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-[11px] font-bold text-tapisGoldSoft transition-colors"
              >
                <TanyaLokaLogo className="w-3.5 h-3.5" />
                <span>Tanya Wilayah Ini</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 mt-2">
              {regionCultures.slice(0, 6).map((c) => (
                <Link
                  key={c.slug}
                  href={`/budaya/${c.slug}`}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white transition-colors"
                >
                  {c.title}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto pr-1 space-y-2">
            {visibleRegions.map((reg) => {
              const active = reg.id === selectedId;
              const regColor = JURAI_MAP_COLORS[reg.jurai] || "#5A161D";
              return (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(reg.id);
                    mapInstanceRef.current?.panTo([reg.lat, reg.lng]);
                  }}
                  className={`w-full p-3.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors ${
                    active
                      ? "bg-white border-tapisGold shadow-sm"
                      : "bg-white/80 border-gray-200 hover:border-tapisDeep/30"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <MapPin className="w-4 h-4 shrink-0" style={{ color: regColor }} />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-tapisDeep truncate">{reg.name}</p>
                      <p className="text-xs text-gray-500 truncate">
                        {reg.capital} • {reg.jurai}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-tapisMaroon shrink-0 inline-flex items-center gap-1">
                    <Compass className="w-3 h-3" />
                    {CULTURE_ENTRIES.filter((c) => c.regionIds.includes(reg.id)).length} entri
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
