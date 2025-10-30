'use client';

import { Button } from '@/components/ui/button';

export default function LandingMockup() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-orange-50">
      <header className="border-b bg-white">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-gray-900">Tu Marca</h1>
          <a
            href="https://wa.me/51901426737?text=Hola%20quiero%20el%20dise%C3%B1o%20de%20logo%20y%20la%20landing%20informativa"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-orange-600 hover:text-orange-700"
          >
            WhatsApp
          </a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4">
        {/* Hero */}
        <section className="py-12 sm:py-20 text-center">
          <h2 className="text-3xl sm:text-5xl font-bold text-gray-900 mb-4">Landing Page Informativa</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Header, hero, productos, imágenes de productos, CTA y botón para pedir por WhatsApp.
          </p>
          <div className="mt-6">
            <Button asChild className="bg-orange-500 hover:bg-orange-600 text-white">
              <a href="https://wa.me/51901426737?text=Hola%20quiero%20el%20dise%C3%B1o%20de%20logo%20y%20la%20landing%20informativa" target="_blank" rel="noopener noreferrer">Pedir por WhatsApp</a>
            </Button>
          </div>
        </section>

        {/* Productos */}
        <section className="py-8">
          <h3 className="text-2xl font-semibold text-gray-900 mb-4">Productos</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="rounded-lg overflow-hidden border bg-white">
              <img src="/mockups/tshirt.jpg" alt="Producto 1" className="w-full h-40 object-cover" />
              <div className="p-4">
                <p className="text-gray-800 font-medium">Producto 1</p>
                <p className="text-gray-600 text-sm">Descripción breve del producto.</p>
              </div>
            </div>
            <div className="rounded-lg overflow-hidden border bg-white">
              <img src="/mockups/mug.jpg" alt="Producto 2" className="w-full h-40 object-cover" />
              <div className="p-4">
                <p className="text-gray-800 font-medium">Producto 2</p>
                <p className="text-gray-600 text-sm">Descripción breve del producto.</p>
              </div>
            </div>
            <div className="rounded-lg overflow-hidden border bg-white">
              <img src="/mockups/sign.jpg" alt="Producto 3" className="w-full h-40 object-cover" />
              <div className="p-4">
                <p className="text-gray-800 font-medium">Producto 3</p>
                <p className="text-gray-600 text-sm">Descripción breve del producto.</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA final */}
        <section className="py-12 text-center">
          <h3 className="text-2xl font-semibold text-gray-900 mb-2">¿Listo para empezar?</h3>
          <p className="text-gray-600">Te entrego una landing limpia y efectiva para captar clientes.</p>
          <div className="mt-6">
            <Button asChild className="bg-orange-500 hover:bg-orange-600 text-white">
              <a href="https://wa.me/51901426737?text=Hola%20quiero%20el%20dise%C3%B1o%20de%20logo%20y%20la%20landing%20informativa" target="_blank" rel="noopener noreferrer">Solicitar ahora</a>
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
}