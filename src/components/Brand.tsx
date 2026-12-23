import Image from "next/image";
import agoda from "@/assets/brand/agoda.svg";
import booking from "@/assets/brand/booking.svg";
import expedia from "@/assets/brand/expedia.svg";
import logo from "@/assets/brand/logo.svg";
import trip from "@/assets/brand/trip.svg";
import { providers, type OfferSource, type ProviderId } from "@/lib/data";

export function Logo({ width = 181, className = "" }: { width?: number; className?: string }) {
  return (
    <Image src={logo} alt="Go More Hub" width={width} height={Math.round((width * 50) / 181.11)} className={className} loading="eager" />
  );
}

// อัตราส่วนกว้างต่อสูงของไฟล์ และความสูงเทียบกับโลโก้ Agoda ที่ design ใช้ให้ดูเท่ากันด้วยตา
const marks: Record<ProviderId, { src: { src: string }; ratio: number; scale: number }> = {
  agoda: { src: agoda, ratio: 139.5 / 71.07, scale: 1 },
  trip: { src: trip, ratio: 134.6 / 32.51, scale: 25 / 34 },
  booking: { src: booking, ratio: 500 / 83.08, scale: 22.4 / 34 },
  expedia: { src: expedia, ratio: 210.17 / 42.28, scale: 25 / 34 },
};

/** size คือความสูงของโลโก้ Agoda ในจุดนั้น เว็บอื่นย่อตามสัดส่วนเดียวกัน */
export function ProviderLogo({ id, size }: { id: OfferSource; size: number }) {
  if (id === "direct") return <Logo width={Math.round(size * 3.1)} className="shrink-0" />;
  const m = marks[id];
  const h = size * m.scale;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={m.src.src} alt={providers[id].name} style={{ width: h * m.ratio, height: h }} className="shrink-0" />
  );
}
