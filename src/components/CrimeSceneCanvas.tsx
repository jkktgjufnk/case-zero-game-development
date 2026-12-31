import React, { useState } from 'react';
import { ZoomIn, ZoomOut, Eye, CheckCircle2, MapPin } from 'lucide-react';
import type { CrimeSceneConfig, CrimeSceneHotspot } from '../types/game';

interface CrimeSceneCanvasProps {
  scene: CrimeSceneConfig;
  inspectedHotspotIds: string[];
  onInspectHotspot: (hotspot: CrimeSceneHotspot) => void;
}

function renderSceneArtwork(sceneType: CrimeSceneConfig['sceneType'], activeRoom?: string) {
  switch (sceneType) {
    case 'alley':
      return (
        <svg viewBox="0 0 800 440" className="h-full w-full select-none" aria-hidden="true">
          <defs>
            <linearGradient id="alleySky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#070B12" />
              <stop offset="100%" stopColor="#131E33" />
            </linearGradient>
            <radialGradient id="streetLamp" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(201, 164, 92, 0.35)" />
              <stop offset="100%" stopColor="rgba(201, 164, 92, 0)" />
            </radialGradient>
          </defs>
          <rect width="800" height="440" fill="url(#alleySky)" />
          {/* مباني الممر الجانبي */}
          <polygon points="0,0 240,60 240,340 0,440" fill="#0C1320" stroke="#1E2C46" strokeWidth="1.5" />
          <polygon points="800,0 560,70 560,340 800,440" fill="#0B111C" stroke="#1E2C46" strokeWidth="1.5" />
          {/* أرضية الممر الرطبة */}
          <polygon points="240,340 560,340 800,440 0,440" fill="#0E1726" stroke="#22314E" />
          {/* نافذة المكتب الخلفي */}
          <rect x="335" y="125" width="130" height="90" fill="#182742" stroke="#C9A45C" strokeOpacity="0.45" />
          <line x1="400" y1="125" x2="400" y2="215" stroke="#0C1320" strokeWidth="3" />
          {/* مصباح الشارع */}
          <circle cx="290" cy="110" r="110" fill="url(#streetLamp)" />
          <line x1="250" y1="90" x2="250" y2="345" stroke="#364B6E" strokeWidth="5" />
          <circle cx="290" cy="95" r="8" fill="#E7C983" />
          {/* ساعة ساقطة ومظروف ومقعد حديدي */}
          <rect x="440" y="295" width="90" height="32" rx="3" fill="#182438" stroke="#304466" />
          <rect x="595" y="280" width="75" height="65" rx="4" fill="#152033" stroke="#2B3E5E" />
          {/* شريط مسرح التحقيق */}
          <line x1="200" y1="355" x2="610" y2="365" stroke="#C9A45C" strokeWidth="3" strokeDasharray="16 8" opacity="0.65" />
        </svg>
      );
    case 'bank':
      return (
        <svg viewBox="0 0 800 440" className="h-full w-full select-none" aria-hidden="true">
          <rect width="800" height="440" fill="#090F1A" />
          {/* جدار الخزنة الفولاذي */}
          <rect x="60" y="45" width="680" height="330" rx="6" fill="#111B2D" stroke="#283A5A" strokeWidth="2" />
          {/* باب الخزنة الدائري */}
          <circle cx="240" cy="215" r="105" fill="#17243B" stroke="#C9A45C" strokeOpacity="0.5" strokeWidth="4" />
          <circle cx="240" cy="215" r="78" fill="#0F1828" stroke="#384E75" strokeWidth="2" />
          <circle cx="240" cy="215" r="18" fill="#C9A45C" opacity="0.7" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <line
              key={deg}
              x1="240"
              y1="215"
              x2={240 + 70 * Math.cos((deg * Math.PI) / 180)}
              y2={215 + 70 * Math.sin((deg * Math.PI) / 180)}
              stroke="#4D668E"
              strokeWidth="4"
            />
          ))}
          {/* محطة السجلات الرقمية ومكتب الحارس */}
          <rect x="420" y="110" width="160" height="105" rx="4" fill="#0B1320" stroke="#3B537B" strokeWidth="2" />
          <rect x="435" y="125" width="130" height="75" fill="#10253A" />
          <line x1="448" y1="145" x2="550" y2="145" stroke="#3FA378" strokeWidth="2" />
          <line x1="448" y1="162" x2="520" y2="162" stroke="#C8323B" strokeWidth="2" />
          <rect x="400" y="250" width="290" height="90" rx="4" fill="#18243A" stroke="#2D4164" />
          {/* كاميرا المراقبة */}
          <polygon points="650,65 710,80 700,105 640,90" fill="#23334F" stroke="#C9A45C" strokeOpacity="0.5" />
        </svg>
      );
    case 'house':
      return (
        <svg viewBox="0 0 800 440" className="h-full w-full select-none" aria-hidden="true">
          <rect width="800" height="440" fill="#080D16" />
          {/* مخطط غرف المنزل */}
          <rect x="55" y="40" width="690" height="360" fill="#101827" stroke="#2D3E5E" strokeWidth="2" />
          <line x1="400" y1="40" x2="400" y2="400" stroke="#2B3D5B" strokeWidth="2" strokeDasharray="8 6" />
          <line x1="55" y1="220" x2="745" y2="220" stroke="#2B3D5B" strokeWidth="2" strokeDasharray="8 6" />
          {/* تمييز الغرفة النشطة */}
          {activeRoom === 'hall' && <rect x="58" y="43" width="339" height="174" fill="rgba(201,164,92,0.06)" />}
          {activeRoom === 'study' && <rect x="403" y="43" width="339" height="174" fill="rgba(201,164,92,0.06)" />}
          {activeRoom === 'attic' && <rect x="58" y="223" width="684" height="174" fill="rgba(201,164,92,0.06)" />}
          {/* أثاث تخطيطي */}
          <rect x="115" y="90" width="110" height="65" fill="#19253B" stroke="#364C72" />
          <rect x="480" y="85" width="170" height="75" fill="#19253B" stroke="#C9A45C" strokeOpacity="0.35" />
          <rect x="145" y="265" width="160" height="80" fill="#162135" stroke="#364C72" />
          <rect x="510" y="275" width="130" height="70" fill="#162135" stroke="#C8323B" strokeOpacity="0.35" />
          <text x="220" y="68" fill="#8EA0BA" fontSize="14" textAnchor="middle">الردهة السفلية</text>
          <text x="570" y="68" fill="#8EA0BA" fontSize="14" textAnchor="middle">غرفة المكتب</text>
          <text x="400" y="248" fill="#8EA0BA" fontSize="14" textAnchor="middle">القبو والممر الخلفي</text>
        </svg>
      );
    case 'hotel':
      return (
        <svg viewBox="0 0 800 440" className="h-full w-full select-none" aria-hidden="true">
          <rect width="800" height="440" fill="#090E18" />
          <rect x="60" y="45" width="680" height="350" fill="#111A2B" stroke="#33486C" strokeWidth="2" />
          {/* ممر الطابق الثالث */}
          <rect x="60" y="45" width="680" height="85" fill="#0D1523" stroke="#2A3C5C" />
          <text x="400" y="92" fill="#9AA8BD" fontSize="15" textAnchor="middle">ممر الطابق الثالث — أمام الغرفة 309</text>
          {/* الغرفة 309 */}
          <rect x="130" y="150" width="330" height="225" fill="#162238" stroke="#C9A45C" strokeOpacity="0.45" />
          <rect x="160" y="185" width="130" height="90" rx="4" fill="#1F2F4C" stroke="#3A5078" />
          <rect x="330" y="185" width="95" height="60" fill="#1D2A42" stroke="#3A5078" />
          {/* الشرفة ومنور الخدمة */}
          <rect x="490" y="150" width="210" height="225" fill="#121C2E" stroke="#C8323B" strokeOpacity="0.4" />
          <line x1="510" y1="260" x2="680" y2="260" stroke="#33486C" strokeDasharray="6 6" />
          <text x="595" y="205" fill="#9AA8BD" fontSize="14" textAnchor="middle">الشرفة / ممر الخدمة</text>
        </svg>
      );
    case 'train':
      return (
        <svg viewBox="0 0 800 440" className="h-full w-full select-none" aria-hidden="true">
          <rect width="800" height="440" fill="#070B13" />
          {/* سكة الحديد */}
          <line x1="20" y1="365" x2="780" y2="365" stroke="#2D3E5E" strokeWidth="4" />
          <line x1="20" y1="380" x2="780" y2="380" stroke="#2D3E5E" strokeWidth="4" />
          {/* العربات الثلاث */}
          <rect x="55" y="110" width="210" height="215" rx="10" fill="#131E31" stroke="#3A4F73" strokeWidth="2" />
          <rect x="295" y="110" width="210" height="215" rx="10" fill="#18263E" stroke="#C9A45C" strokeOpacity="0.6" strokeWidth="2" />
          <rect x="535" y="110" width="210" height="215" rx="10" fill="#131E31" stroke="#3A4F73" strokeWidth="2" />
          {/* وصلات العربات */}
          <rect x="265" y="195" width="30" height="45" fill="#233452" />
          <rect x="505" y="195" width="30" height="45" fill="#233452" />
          <text x="160" y="145" fill="#9AA8BD" fontSize="14" textAnchor="middle">العربة A (الدرجة الأولى)</text>
          <text x="400" y="145" fill="#C9A45C" fontSize="14" textAnchor="middle">العربة B (المطعم والممر)</text>
          <text x="640" y="145" fill="#9AA8BD" fontSize="14" textAnchor="middle">العربة C (الأمتعة)</text>
          {/* مقاعد ومقصورات */}
          <rect x="85" y="185" width="60" height="90" fill="#1B2A44" stroke="#34486B" />
          <rect x="175" y="185" width="60" height="90" fill="#1B2A44" stroke="#34486B" />
          <rect x="330" y="185" width="140" height="80" fill="#1E304F" stroke="#46608B" />
          <rect x="565" y="185" width="150" height="95" fill="#1B2A44" stroke="#34486B" />
        </svg>
      );
    case 'zero':
      return (
        <svg viewBox="0 0 800 440" className="h-full w-full select-none" aria-hidden="true">
          <defs>
            <radialGradient id="zeroGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(200, 50, 59, 0.25)" />
              <stop offset="65%" stopColor="rgba(201, 164, 92, 0.08)" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
          </defs>
          <rect width="800" height="440" fill="#060910" />
          <circle cx="400" cy="220" r="200" fill="url(#zeroGlow)" />
          <circle cx="400" cy="220" r="150" fill="none" stroke="#C9A45C" strokeOpacity="0.35" strokeDasharray="8 6" />
          <circle cx="400" cy="220" r="85" fill="#101828" stroke="#C8323B" strokeWidth="2" />
          <text x="400" y="212" fill="#C9A45C" fontSize="22" fontWeight="bold" textAnchor="middle">CASE ZERO</text>
          <text x="400" y="238" fill="#9AA8BD" fontSize="13" textAnchor="middle">غرفة الأرشيف المغلق — الطابق تحت الأرضي</text>
          {/* خزانات الملفات المحيطة */}
          <rect x="85" y="75" width="130" height="100" rx="4" fill="#121C2E" stroke="#354B70" />
          <rect x="585" y="75" width="130" height="100" rx="4" fill="#121C2E" stroke="#354B70" />
          <rect x="85" y="265" width="130" height="100" rx="4" fill="#121C2E" stroke="#354B70" />
          <rect x="585" y="265" width="130" height="100" rx="4" fill="#121C2E" stroke="#354B70" />
          <line x1="215" y1="125" x2="335" y2="175" stroke="#C8323B" strokeOpacity="0.5" strokeWidth="1.5" />
          <line x1="585" y1="125" x2="465" y2="175" stroke="#C8323B" strokeOpacity="0.5" strokeWidth="1.5" />
          <line x1="215" y1="315" x2="335" y2="265" stroke="#C9A45C" strokeOpacity="0.5" strokeWidth="1.5" />
          <line x1="585" y1="315" x2="465" y2="265" stroke="#C9A45C" strokeOpacity="0.5" strokeWidth="1.5" />
        </svg>
      );
    default:
      // مشهد مكتب/أرشيف/استوديو/خريطة مدينة عام احترافي
      return (
        <svg viewBox="0 0 800 440" className="h-full w-full select-none" aria-hidden="true">
          <rect width="800" height="440" fill="#090F1B" />
          {/* شبكة مخطط جغرافي أو معماري */}
          {[100, 200, 300, 400, 500, 600, 700].map((x) => (
            <line key={x} x1={x} y1="30" x2={x} y2="410" stroke="#18243A" strokeWidth="1" />
          ))}
          {[90, 170, 250, 330].map((y) => (
            <line key={y} x1="40" y1={y} x2="760" y2={y} stroke="#18243A" strokeWidth="1" />
          ))}
          <rect x="65" y="55" width="670" height="330" rx="6" fill="rgba(19, 29, 48, 0.72)" stroke="#2E4266" strokeWidth="2" />
          {/* طاولة فحص مركزية */}
          <rect x="235" y="135" width="330" height="170" rx="6" fill="#18253D" stroke="#C9A45C" strokeOpacity="0.45" strokeWidth="2" />
          <rect x="95" y="85" width="110" height="130" rx="4" fill="#131E31" stroke="#364C72" />
          <rect x="595" y="85" width="110" height="130" rx="4" fill="#131E31" stroke="#364C72" />
          <rect x="115" y="285" width="90" height="75" rx="4" fill="#131E31" stroke="#364C72" />
          <rect x="595" y="285" width="90" height="75" rx="4" fill="#131E31" stroke="#364C72" />
        </svg>
      );
  }
}

export const CrimeSceneCanvas: React.FC<CrimeSceneCanvasProps> = ({
  scene,
  inspectedHotspotIds,
  onInspectHotspot,
}) => {
  const [zoomed, setZoomed] = useState(false);
  const [activeRoom, setActiveRoom] = useState<string | undefined>(scene.rooms?.[0]?.id);
  const [selectedHotspot, setSelectedHotspot] = useState<CrimeSceneHotspot | null>(null);

  const visibleHotspots = scene.rooms?.length
    ? scene.hotspots.filter((h) => !h.sceneRoom || h.sceneRoom === activeRoom)
    : scene.hotspots;

  const handleSelect = (hotspot: CrimeSceneHotspot) => {
    setSelectedHotspot(hotspot);
    onInspectHotspot(hotspot);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-[#EDF1F7]">{scene.title}</h3>
          <p className="text-sm text-[#A3B1C6]">{scene.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {scene.rooms?.map((room) => (
            <button
              key={room.id}
              type="button"
              onClick={() => setActiveRoom(room.id)}
              className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeRoom === room.id
                  ? 'bg-[#C9A45C] text-[#070B12]'
                  : 'border border-[#2C3E5E] bg-[#131D30] text-[#A3B1C6] hover:text-[#EDF1F7]'
              }`}
            >
              {room.name}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            aria-label={zoomed ? 'تصغير مشهد مسرح الجريمة' : 'تكبير مشهد مسرح الجريمة'}
            className="inline-flex items-center gap-1.5 rounded border border-[#2E4266] bg-[#131D30] px-3 py-1.5 text-xs font-medium text-[#EDF1F7] hover:border-[#C9A45C]"
          >
            {zoomed ? <ZoomOut className="h-4 w-4" aria-hidden="true" /> : <ZoomIn className="h-4 w-4" aria-hidden="true" />}
            <span>{zoomed ? 'إلغاء التكبير' : 'تكبير المشهد'}</span>
          </button>
        </div>
      </div>

      <p className="rounded border border-[#243450] bg-[#0D1422] px-3 py-2 text-xs text-[#A3B1C6]">
        {scene.atmosphereNote}
      </p>

      {/* المسرح البصري */}
      <div className="relative overflow-hidden rounded-lg border border-[#2C3F60] bg-[#070B12]">
        <div
          className="relative aspect-[16/9] w-full transition-transform duration-300"
          style={{ transform: zoomed ? 'scale(1.22)' : 'scale(1)', transformOrigin: 'center center' }}
        >
          {renderSceneArtwork(scene.sceneType, activeRoom)}

          {visibleHotspots.map((hotspot, idx) => {
            const inspected = inspectedHotspotIds.includes(hotspot.id);
            const isSelected = selectedHotspot?.id === hotspot.id;
            return (
              <button
                key={hotspot.id}
                type="button"
                onClick={() => handleSelect(hotspot)}
                aria-label={`فحص نقطة: ${hotspot.label}`}
                style={{
                  left: `${hotspot.xPercent}%`,
                  top: `${hotspot.yPercent}%`,
                }}
                className={`group absolute -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-bold transition-transform hover:scale-110 ${
                  inspected
                    ? 'border-[#3FA378] bg-[#132924] text-[#7BE0B2]'
                    : 'hotspot-active border-[#C8323B] bg-[#2D1016] text-[#F9C6C9]'
                } ${isSelected ? 'ring-2 ring-[#C9A45C] ring-offset-2 ring-offset-[#070B12]' : ''}`}
              >
                <span className="tabular-nums">{idx + 1}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* تفاصيل النقطة المختارة */}
      {selectedHotspot && (
        <div
          className="dossier-paper p-4"
          role="region"
          aria-live="polite"
          aria-label="نتيجة فحص النقطة"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#C9A45C]">
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                نتيجة الفحص الميداني
              </span>
              <h4 className="mt-1 text-base font-bold text-[#EDF1F7]">{selectedHotspot.label}</h4>
            </div>
            {selectedHotspot.evidenceId && (
              <span className="rounded bg-[#1E3B31] px-2.5 py-1 text-xs font-semibold text-[#7BE0B2]">
                تم توثيق دليل مرتبط
              </span>
            )}
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#D7E0EC]">{selectedHotspot.description}</p>
          {selectedHotspot.secondaryNote && (
            <p className="mt-2 border-r-2 border-[#C9A45C] pr-3 text-xs text-[#A3B1C6]">
              ملاحظة ميدانية: {selectedHotspot.secondaryNote}
            </p>
          )}
        </div>
      )}

      {/* البديل النصي / قائمة النقاط لسهولة الوصول والهواتف */}
      <div>
        <h4 className="mb-2 text-xs font-bold text-[#9AA8BD]">
          قائمة نقاط الفحص ({inspectedHotspotIds.length}/{scene.hotspots.length})
        </h4>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {scene.hotspots.map((hotspot) => {
            const inspected = inspectedHotspotIds.includes(hotspot.id);
            const active = selectedHotspot?.id === hotspot.id;
            return (
              <button
                key={hotspot.id}
                type="button"
                onClick={() => {
                  if (hotspot.sceneRoom) setActiveRoom(hotspot.sceneRoom);
                  handleSelect(hotspot);
                }}
                className={`flex items-center justify-between gap-2 rounded border px-3 py-2 text-right text-sm transition-colors ${
                  active
                    ? 'border-[#C9A45C] bg-[#1D2B44] text-[#EDF1F7]'
                    : 'border-[#253552] bg-[#111A2B] text-[#C8D3E3] hover:border-[#49638E]'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <MapPin
                    className={`h-4 w-4 shrink-0 ${inspected ? 'text-[#3FA378]' : 'text-[#C8323B]'}`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{hotspot.label}</span>
                </span>
                {inspected ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#3FA378]" aria-hidden="true" />
                ) : (
                  <span className="shrink-0 text-xs text-[#C9A45C]">افحص</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
