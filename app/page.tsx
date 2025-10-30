'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState, forwardRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Upload } from 'lucide-react';

const mockups = [
  // Galería: camiseta, taza, letrero y bolsa de tela (reemplaza carrito)
  { id: 'tshirt', name: 'Camiseta', fallback: '/mockups/tshirt.jpg' },
  { id: 'mug', name: 'Taza', fallback: '/mockups/mug.jpg' },
  { id: 'sign', name: 'Letrero', fallback: '/mockups/sign.jpg' },
  { id: 'bag', name: 'Bolsa de tela', fallback: '/mockups/tshirt.jpg' },
];

const logos = [
  // Mapeo directo: id 1→log1, 2→log2, 3→log3 (evita confusiones)
  { id: 1, image: '/logos/log1.png', name: 'Logo 1' },
  { id: 2, image: '/logos/log2.png', name: 'Logo 2' },
  { id: 3, image: '/logos/log3.png', name: 'Logo 3' },
];

// El color ahora será controlado por un slider de tonalidad (hue)
// y aplicado al recuadro del carrito, no al fondo.

// Imagen con fallback por múltiples candidatos (estable, fuera del componente principal)
type ImageWithFallbackProps = {
  candidates: string[];
  fallback: string;
  alt: string;
  className?: string;
  onLoad?: () => void;
  style?: React.CSSProperties;
};

const ImageWithFallback = forwardRef<HTMLImageElement, ImageWithFallbackProps>(
  ({ candidates, fallback, alt, className, onLoad, style }, ref) => {
    const [index, setIndex] = useState(0);
    const src = candidates[index] ?? fallback;
    return (
      <img
        ref={ref}
        src={src}
        alt={alt}
        className={className}
        style={style}
        onLoad={onLoad}
        onError={() => setIndex((i) => i + 1)}
      />
    );
  }
);

export default function Home() {
  const [selectedLogo, setSelectedLogo] = useState(1);
  // La vista previa es exclusivamente el carrito; mantenemos este estado por compatibilidad pero no afecta la vista previa
  const [selectedMockup, setSelectedMockup] = useState('cart');
  // Controles HSL para el color del recuadro del carrito
  const [hue, setHue] = useState(30);
  const [sat, setSat] = useState(80); // %
  const [light, setLight] = useState(50); // %
  const [customImage, setCustomImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [overlayStyle, setOverlayStyle] = useState<React.CSSProperties>({});
  const [logoScale, setLogoScale] = useState(104); // % para hacer el logo un poco más grande
  const [showTuning, setShowTuning] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setCustomImage(event.target?.result as string);
        setSelectedMockup('custom');
      };
      reader.readAsDataURL(file);
    }
  };

  const currentMockup = mockups.find((m) => m.id === selectedMockup);

  // Devuelve el "base" del nombre de archivo para un mockup y logo
  const getMockupBase = (id: string, logoId: number) => {
    switch (id) {
      case 'tshirt':
        return `/mockups/log${logoId}_camiseta`;
      case 'mug':
        return `/mockups/log${logoId}_taza`;
      case 'sign':
        return `/mockups/log${logoId}_letrero`;
      case 'bag':
        return `/mockups/log${logoId}_bolsa`;
      default:
        return undefined;
    }
  };

  // Candidatos de ruta por extensión y variantes comunes (.jpeg → .jpg → .png)
  const getMockupCandidates = (id: string, logoId: number): string[] => {
    if (id === 'cart') return ['/mockups/carro.png', '/mockups/cart.jpg', '/mockups/cart.jpeg'];
    const base = getMockupBase(id, logoId);
    if (!base) return [];
    const candidates = [
      `${base}.jpeg`,
      `${base}.jpg`,
      `${base}.png`,
    ];
    // Caso especial: en algunos archivos puede venir como "logo{n}_letrero"
    if (id === 'sign') {
      const altBase = base.replace(`/log${logoId}_`, `/logo${logoId}_`);
      candidates.push(`${altBase}.jpeg`, `${altBase}.jpg`, `${altBase}.png`);
    }
    return candidates;
  };

  // La vista previa SIEMPRE es el carrito
  const currentPreviewCandidates = ['/mockups/carro.png', '/mockups/cart.jpg', '/mockups/cart.jpeg'];

  const selectedLogoObj = logos.find((l) => l.id === selectedLogo);
  const bandColor = `hsl(${hue}, ${sat}%, ${light}%)`;

  // Utilidad: HSL a HEX para compartir el color exacto
  const hslToHex = (h: number, s: number, l: number) => {
    s /= 100;
    l /= 100;
    const k = (n: number) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n: number) => {
      const color = l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
      return Math.round(255 * color)
        .toString(16)
        .padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  };
  const bandHex = hslToHex(hue, sat, light);

  // Coordenadas relativas (porcentaje) del área publicitaria en carro.png
  // Medidas tomadas sobre la imagen original: proporciones respecto al ancho/alto de la foto
  // x: porcentaje desde el borde izquierdo, y: desde arriba, w: ancho relativo, h: alto relativo
  // Nota: estos valores se pueden ajustar tras verificación visual para lograr coincidencia exacta
  // Valores base de ajuste fino (se pueden modificar con sliders si se activa "showTuning")
  // Valores exactos proporcionados por el cliente (porcentajes convertidos a proporciones)
  // x: 26.9%, y: 70.6%, w: 56.0%, h: 24.9%
  const [area, setArea] = useState({ x: 0.269, y: 0.706, w: 0.56, h: 0.249 });
  const cartAdArea = useMemo(() => area, [area]);

  // Calcula posición/tamaño del recuadro en píxeles, alineado con el tamaño mostrado del PNG
  useLayoutEffect(() => {
    const container = containerRef.current;
    const img = imageRef.current;
    if (!container || !img) return;

    const compute = () => {
      const cRect = container.getBoundingClientRect();
      const iRect = img.getBoundingClientRect();

      // El espacio "letterbox" alrededor de la imagen dentro del contenedor
      const leftOffset = iRect.left - cRect.left;
      const topOffset = iRect.top - cRect.top;

      const left = leftOffset + cartAdArea.x * iRect.width;
      const top = topOffset + cartAdArea.y * iRect.height;
      const width = cartAdArea.w * iRect.width;
      const height = cartAdArea.h * iRect.height;

      setOverlayStyle({
        position: 'absolute',
        left: `${left}px`,
        top: `${top}px`,
        width: `${width}px`,
        height: `${height}px`,
        backgroundColor: bandColor,
        borderRadius: 8,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      });
    };

    compute();
    window.addEventListener('resize', compute);
    return () => window.removeEventListener('resize', compute);
  }, [bandColor, cartAdArea]);

  // (El componente ImageWithFallback está definido fuera de Home para evitar reseteos de estado)

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <header className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-3">
            Proforma Visual – Entequeñate
          </h1>
          <p className="text-lg text-gray-600">
            Diseño de marca personalizado para tu negocio
          </p>
        </header>

        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          {/* Vista Previa – primero en móvil, span 2 en desktop */}
          <Card className="overflow-hidden shadow-lg lg:col-span-2">
              <CardContent className="p-6">
                <h2 className="text-2xl font-semibold mb-6 text-gray-800">
                  Vista Previa
                </h2>
                <div
                  ref={containerRef}
                  className="relative rounded-lg overflow-hidden aspect-video flex items-center justify-center"
                >
                  <ImageWithFallback
                    candidates={currentPreviewCandidates}
                    fallback={'/mockups/cart.jpg'}
                    alt="Mockup preview"
                    className="max-h-full max-w-full object-contain"
                    ref={imageRef}
                    onLoad={() => {
                      const event = new Event('resize');
                      window.dispatchEvent(event);
                    }}
                  />
                  <div style={overlayStyle} className="shadow-xl">
                    {selectedLogoObj && (
                      <img
                        src={selectedLogoObj.image}
                        alt={selectedLogoObj.name}
                        className="object-contain"
                        style={{ height: `${logoScale}%`, width: `${logoScale}%` }}
                      />
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          {/* Color del carrito – segundo en móvil, col 1 en desktop */}
          <Card className="shadow-lg lg:col-span-1">
              <CardContent className="p-6">
                <h2 className="text-2xl font-semibold mb-4 text-gray-800">
                  Color del recuadro (carrito)
                </h2>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min={0}
                      max={360}
                      step={1}
                      value={hue}
                      onChange={(e) => setHue(parseInt(e.target.value))}
                      className="w-full"
                      aria-label="Selecciona tonalidad"
                    />
                    <div
                      className="h-8 w-8 rounded-md border"
                      style={{ backgroundColor: bandColor }}
                      title={`Color actual: ${bandColor}`}
                    />
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="text-sm text-gray-600 w-36">Saturación</label>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={sat}
                      onChange={(e) => setSat(parseInt(e.target.value))}
                      className="w-full"
                    />
                    <span className="text-sm text-gray-600 w-12 text-right">{sat}%</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="text-sm text-gray-600 w-36">Luminosidad</label>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={light}
                      onChange={(e) => setLight(parseInt(e.target.value))}
                      className="w-full"
                    />
                    <span className="text-sm text-gray-600 w-12 text-right">{light}%</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="text-sm text-gray-600 w-36">Tamaño del logo</label>
                    <input
                      type="range"
                      min={80}
                      max={120}
                      step={1}
                      value={logoScale}
                      onChange={(e) => setLogoScale(parseInt(e.target.value))}
                      className="w-full"
                    />
                    <span className="text-sm text-gray-600 w-12 text-right">{logoScale}%</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">Código:</span>
                      <code className="px-2 py-1 rounded bg-gray-100 text-gray-800 text-sm">{bandHex}</code>
                      <code className="px-2 py-1 rounded bg-gray-100 text-gray-800 text-sm">hsl({hue}, {sat}%, {light}%)</code>
                    </div>
                    <button
                      className="px-3 py-1.5 rounded-md border text-sm hover:bg-gray-50"
                      onClick={() => navigator.clipboard?.writeText(`${bandHex}`)}
                      title="Copiar HEX"
                    >
                      Copiar HEX
                    </button>
                    <button
                      className="px-3 py-1.5 rounded-md border text-sm hover:bg-gray-50"
                      onClick={() => navigator.clipboard?.writeText(`hsl(${hue}, ${sat}%, ${light}%)`)}
                      title="Copiar HSL"
                    >
                      Copiar HSL
                    </button>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <label className="flex items-center gap-2 text-sm text-gray-600">
                      <input
                        type="checkbox"
                        checked={showTuning}
                        onChange={(e) => setShowTuning(e.target.checked)}
                      />
                      Ajustar área (x, y, w, h)
                    </label>
                  </div>
                  {showTuning && (
                    <div className="space-y-2 rounded-md border p-3 bg-gray-50">
                      {(['x', 'y', 'w', 'h'] as const).map((k) => (
                        <div key={k} className="flex items-center gap-3">
                          <label className="w-6 uppercase text-xs text-gray-600">{k}</label>
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.001}
                            value={(area as any)[k]}
                            onChange={(e) =>
                              setArea((prev) => ({ ...prev, [k]: parseFloat(e.target.value) }))
                            }
                            className="w-full"
                          />
                          <span className="w-16 text-right text-xs text-gray-600">
                            {((area as any)[k] * 100).toFixed(1)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="text-sm text-gray-500">
                    Desliza para probar colores en el recuadro inferior del
                    carrito. No afecta otros mockups.
                  </p>
                </div>
              </CardContent>
            </Card>
          {/* Selección de logo – tercero en móvil, col 1 en desktop */}
          <Card className="shadow-lg lg:col-span-1">
              <CardContent className="p-6">
                <h2 className="text-2xl font-semibold mb-4 text-gray-800">
                  Selecciona tu Logo
                </h2>
                <div className="grid grid-cols-3 gap-3">
                  {logos.map((logo) => (
                    <button
                      key={logo.id}
                      onClick={() => setSelectedLogo(logo.id)}
                      className={`p-4 rounded-lg border-3 transition-all duration-200 hover:scale-105 ${
                        selectedLogo === logo.id
                          ? 'border-orange-500 bg-orange-50 shadow-md'
                          : 'border-gray-200 bg-white hover:border-orange-300'
                      }`}
                    >
                      <img
                        src={logo.image}
                        alt={logo.name}
                        className="w-full h-auto"
                      />
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

          {/* Galería – cuarta en móvil, span 2 en desktop */}
          <Card className="shadow-lg lg:col-span-2">
            <CardContent className="p-6">
              <h2 className="text-2xl font-semibold mb-4 text-gray-800">
                Galería de Mockups
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {mockups.map((mockup) => (
                  <button
                    key={mockup.id}
                    className={`relative rounded-lg overflow-hidden aspect-square border-4 transition-all duration-200 hover:scale-105 active:scale-105 ${
                      selectedMockup === mockup.id
                        ? 'border-orange-500 shadow-lg'
                        : 'border-gray-200 hover:border-orange-300'
                    }`}
                  >
                    <ImageWithFallback
                      candidates={getMockupCandidates(mockup.id, selectedLogo)}
                      fallback={mockup.fallback}
                      alt={mockup.name}
                      className="w-full h-full object-cover transition-transform duration-150 active:scale-105"
                    />
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2">
                      <p className="text-white text-sm font-medium text-center">
                        {mockup.name}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-lg mb-12">
          <CardContent className="p-6">
            <h2 className="text-2xl font-semibold mb-6 text-gray-800 text-center">
              Proforma de Servicios
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-300">
                    <th className="text-left py-4 px-4 text-gray-700 font-semibold">
                      Servicio
                    </th>
                    <th className="text-right py-4 px-4 text-gray-700 font-semibold">
                      Precio
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-200">
                    <td className="py-4 px-4 text-gray-600">
                      Diseño y color del logo
                    </td>
                    <td className="py-4 px-4 text-right text-gray-600">
                      S/ 40.00
                    </td>
                  </tr>
                  <tr className="border-b border-gray-200">
                    <td className="py-4 px-4 text-gray-600">
                      Landing page informativa (header, hero, productos, imágenes, CTA, WhatsApp)
                    </td>
                    <td className="py-4 px-4 text-right text-gray-600">
                      S/ 150.00
                    </td>
                  </tr>
                  <tr className="border-t-2 border-gray-300 bg-orange-50">
                    <td className="py-4 px-4 text-gray-900 font-bold text-lg">
                      <div className="flex items-center gap-2">
                        Paquete: ambos servicios
                        <Badge className="bg-orange-100 text-orange-700 border border-orange-200">Ahorro S/ 20</Badge>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-right text-orange-600 font-bold text-lg">
                      S/ 170.00
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-sm text-gray-600 mt-4">
              Nota: el paquete de ambos servicios aplica un ahorro de S/ 20 frente a contratar por separado (S/ 40 + S/ 150 = S/ 190).
            </p>
            <div className="text-center mt-6">
              <Button asChild className="bg-orange-500 hover:bg-orange-600 text-white">
                <a href="/landing-mockup" target="_blank" rel="noopener noreferrer">
                  Ver vista previa de landing
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>

        <footer className="text-center">
          <Button
            asChild
            size="lg"
            className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-6 text-lg shadow-lg"
          >
            <a href="https://wa.me/51901426737?text=Hola%20quiero%20el%20dise%C3%B1o%20de%20logo%20y%20la%20landing%20informativa" target="_blank" rel="noopener noreferrer">
              Contáctame
            </a>
          </Button>
        </footer>
      </div>
    </div>
  );
}
