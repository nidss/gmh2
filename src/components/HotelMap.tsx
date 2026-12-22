"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { Map, Marker, setWorkerUrl } from "maplibre-gl";
import { Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { link } from "./ui";

// bundler เดาที่อยู่ worker ของ MapLibre เองไม่ได้ จึงให้มัน emit ไฟล์นี้เป็น asset แล้วบอก URL ตรง ๆ
setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href);

const STYLE = "https://tiles.openfreemap.org/styles/positron";
const MIN = 10;
const MAX = 18;

/** แผนที่จริงจาก OpenFreeMap (ข้อมูล OpenStreetMap) ไม่ต้องใช้ API key */
export default function HotelMap({ name, position: { lat, lng } }: { name: string; position: { lat: number; lng: number } }) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<Map>(null);
  const [zoom, setZoom] = useState(14.6);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let ready = false;
    let m: Map;
    try {
      m = new Map({
        container: box.current!,
        style: STYLE,
        center: [lng, lat],
        zoom: 14.6,
        minZoom: MIN,
        maxZoom: MAX,
        dragRotate: false,
        pitchWithRotate: false,
        attributionControl: false,
        // หน้าเลื่อนผ่านแผนที่ได้ตามปกติ ซูมด้วย Ctrl + ล้อเมาส์ หรือสองนิ้วบนมือถือ
        cooperativeGestures: true,
        locale: {
          "Map.Title": `แผนที่ตำแหน่ง${name}`,
          "Marker.Title": name,
          "CooperativeGesturesHandler.WindowsHelpText": "กด Ctrl ค้างแล้วเลื่อนเพื่อซูมแผนที่",
          "CooperativeGesturesHandler.MacHelpText": "กด ⌘ ค้างแล้วเลื่อนเพื่อซูมแผนที่",
          "CooperativeGesturesHandler.MobileHelpText": "ใช้สองนิ้วเพื่อเลื่อนแผนที่",
        },
      });
    } catch {
      // เบราว์เซอร์ไม่มี WebGL
      setFailed(true);
      return;
    }
    map.current = m;
    m.touchZoomRotate.disableRotation();
    m.on("style.load", () => {
      ready = true;
      // สีน้ำทะเลและชื่อสถานที่ภาษาไทยตาม design
      m.setPaintProperty("water", "fill-color", "#b3dcf2");
      for (const layer of m.getStyle().layers) {
        if (layer.type === "symbol" && JSON.stringify(layer.layout?.["text-field"] ?? "").includes("name"))
          m.setLayoutProperty(layer.id, "text-field", ["coalesce", ["get", "name:th"], ["get", "name"]]);
      }
    });
    m.on("error", () => !ready && setFailed(true));
    m.on("zoomend", () => setZoom(m.getZoom()));
    const pin = document.createElement("span");
    pin.className = "block size-4 rounded-full border-2 border-white bg-[#4b45e5] shadow-[0_1px_4px_rgba(0,0,0,.35)]";
    new Marker({ element: pin }).setLngLat([lng, lat]).addTo(m);
    return () => {
      map.current = null;
      m.remove();
    };
  }, [lat, lng, name]);

  if (failed)
    return (
      <div className="grid h-full place-content-center justify-items-center gap-1 px-6 text-center text-[14px]/[22px] text-muted">
        โหลดแผนที่ไม่สำเร็จ
        <a href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`} target="_blank" rel="noreferrer" className={link}>เปิดใน OpenStreetMap</a>
      </div>
    );

  const key = "grid size-11 place-items-center hover:bg-soft disabled:opacity-40";
  return (
    <>
      <div ref={box} className="size-full" />
      <div className="absolute top-2.5 right-2.5 overflow-hidden rounded border border-line bg-white">
        <button type="button" aria-label="ซูมเข้า" disabled={zoom >= MAX} onClick={() => map.current?.zoomIn()} className={`${key} border-b border-line`}><Plus size={24} /></button>
        <button type="button" aria-label="ซูมออก" disabled={zoom <= MIN} onClick={() => map.current?.zoomOut()} className={key}><Minus size={24} /></button>
      </div>
      <p className="absolute right-0 bottom-0 bg-white px-1.5 text-[11px]/[16.5px] [&>a]:hover:underline">
        <a href="https://openfreemap.org" target="_blank" rel="noreferrer">OpenFreeMap</a>{" "}
        <a href="https://www.openmaptiles.org/" target="_blank" rel="noreferrer">© OpenMapTiles</a> Data from{" "}
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>
      </p>
    </>
  );
}
