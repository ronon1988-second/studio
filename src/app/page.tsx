"use client";

import React, { useState, useRef } from "react";
import { companyData, type Company } from "@/lib/company-data";
import { Button } from "@/components/ui/button";
import { Loader2, Share2, Shuffle, Briefcase, Building, Bus, GraduationCap, HeartPulse, Laptop, Leaf, Utensils, PiggyBank, Plane } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { rerollCardWithFeedback } from "@/ai/flows/reroll-card-with-feedback";
import { useToast } from "@/hooks/use-toast";
import { toPng } from 'html-to-image';

const categoryIcons: { [key: string]: React.ElementType } = {
  "Tecnología": Laptop,
  "Medios": Briefcase,
  "Transporte": Bus,
  "Educación": GraduationCap,
  "Construcción": Building,
  "Finanzas": PiggyBank,
  "Turismo": Plane,
  "Energía": Leaf,
  "Salud": HeartPulse,
  "Alimentación": Utensils,
};

// Function to convert data URL to File object
function dataURLtoFile(dataurl: string, filename: string) {
  const arr = dataurl.split(',');
  if (arr.length < 2) {
    return null;
  }
  const mimeMatch = arr[0].match(/:(.*?);/);
  if (!mimeMatch || mimeMatch.length < 2) {
    return null;
  }
  const mime = mimeMatch[1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while(n--){
      u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, {type:mime});
}

function getFontEmbedCSS() {
  return new Promise((resolve, reject) => {
    fetch('https://fonts.googleapis.com/css2?family=Inter&display=swap')
      .then(res => res.text())
      .then(css => {
        const fontURL = css.match(/url\((https:\/\/[^)]+)\)/)?.[1];
        if (!fontURL) {
          // Fallback if font URL can't be parsed
          return resolve('');
        }
        return fetch(fontURL);
      })
      .then(res => (res as Response).blob())
      .then(blob => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = (reader.result as string).split(',')[1];
          const fontCss = `@font-face {
            font-family: 'Inter';
            src: url(data:font/woff2;base64,${base64}) format('woff2');
          }`;
          resolve(fontCss);
        };
        reader.readAsDataURL(blob);
      })
      .catch(err => {
        console.error("Failed to fetch or process font, continuing without it.", err);
        resolve(''); // Resolve with empty string on error to not block image generation
      });
  });
}


export default function Home() {
  const [selectedCard, setSelectedCard] = useState<Company | null>(null);
  const [isRerolling, setIsRerolling] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);

  const { toast } = useToast();
  
  const handleSelectRandom = () => {
    let newCard: Company;
    do {
      const randomIndex = Math.floor(Math.random() * companyData.length);
      newCard = companyData[randomIndex];
    } while (selectedCard && newCard.id === selectedCard.id);
    setSelectedCard(newCard);
    setAnimationKey(prev => prev + 1);
  };

  const handleShareToWhatsApp = async () => {
    if (!cardRef.current) {
      toast({
        title: "Error",
        description: "No se pudo capturar la tarjeta.",
        variant: "destructive",
      });
      return;
    }
  
    try {
      const fontEmbedCss = await getFontEmbedCSS();
      const dataUrl = await toPng(cardRef.current, { 
        quality: 0.95,
        fontEmbedCSS: fontEmbedCss as string,
        backgroundColor: 'transparent',
      });
      const file = dataURLtoFile(dataUrl, 'tarjeta-de-negocios.png');

      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'Tarjeta de Negocios',
          text: `Aquí tienes una idea de negocio: ${selectedCard?.name}`,
        });
      } else {
        toast({
          title: "Función de compartir no disponible",
          description: "Para compartir directamente, la app debe estar publicada en un sitio con HTTPS. Por ahora, no es posible en el entorno de desarrollo.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error al compartir', error);
      toast({
        title: "Error al compartir",
        description: "No se pudo generar la imagen para compartir.",
        variant: "destructive",
      });
    }
  };
  
  const handleRerollWithFeedback = async () => {
    if (!selectedCard) {
      handleSelectRandom();
      return;
    }

    setIsRerolling(true);
    try {
      const availableCards = companyData
        .filter((c) => c.id !== selectedCard.id)
        .map((c) => JSON.stringify(c));

      const result = await rerollCardWithFeedback({
        feedback: "dame otra",
        previousCard: JSON.stringify(selectedCard),
        availableCards,
      });

      const newCard = companyData.find(
        (c) => JSON.stringify(c) === result.newCard
      );

      if (newCard) {
        setSelectedCard(newCard);
        setAnimationKey(prev => prev + 1);
      } else {
        handleSelectRandom();
        toast({
          title: "¡La IA no pudo decidir!",
          description: "Aquí tienes una aleatoria.",
        });
      }
    } catch (error) {
      console.error("Error rerolling card:", error);
      toast({
        variant: "destructive",
        title: "Ocurrió un error",
        description: "No se pudo obtener una nueva tarjeta. Por favor, inténtalo de nuevo.",
      });
      handleSelectRandom();
    } finally {
      setIsRerolling(false);
    }
  };


  return (
      <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 sm:p-8">
        <div className="w-full max-w-xs space-y-6">
          <header className="text-center">
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl font-headline">
              Tarjeta de Negocios Aleatoria
            </h1>
            <p className="mt-2 text-muted-foreground">
              Descubre tu próxima aventura empresarial.
            </p>
          </header>
          
          <div className="animate-in fade-in-50 duration-500 min-h-[320px] flex items-center justify-center">
             <div ref={cardRef} className="w-full">
              {selectedCard && (
                <div key={animationKey} className="w-full">
                  <Card className="w-full max-w-[280px] mx-auto overflow-hidden shadow-lg border-4 border-black bg-card">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-xl font-semibold">{selectedCard.name}</CardTitle>
                          <CardDescription className="text-xs">{selectedCard.category}</CardDescription>
                        </div>
                        {categoryIcons[selectedCard.category] && 
                          React.createElement(categoryIcons[selectedCard.category], { className: "h-6 w-6 text-muted-foreground" })
                        }
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <h3 className="font-semibold text-sm">Actividad</h3>
                        <p className="text-sm text-muted-foreground">{selectedCard.activity}</p>
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm">Detalle Extra</h3>
                        <p className="text-sm text-muted-foreground italic">{selectedCard.extraDetail}</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Button onClick={handleSelectRandom} variant="secondary">
                <Shuffle className="mr-2 h-4 w-4" />
                Carta Aleatoria
              </Button>
              <Button onClick={handleRerollWithFeedback} disabled={isRerolling}>
                {isRerolling ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 h-4 w-4"><path d="M11.12 4.52a1.5 1.5 0 0 1 2.15 2.15l-4 4.04a.5.5 0 0 0 .38.84h6.5a1.5 1.5 0 0 1 1.5 1.5v3.38a1.5 1.5 0 0 1-2.15 2.15l-4-4.04a.5.5 0 0 0-.38-.84h-6.5a1.5 1.5 0 0 1-1.5-1.5v-3.38a1.5 1.5 0 0 1 2.15-2.15l4 4.04Z"/><path d="m5 12 4-4"/><path d="m19 12-4 4"/></svg>
                )}
                Reintentar con IA
              </Button>
            </div>
             <div className="flex justify-center">
                <Button onClick={handleShareToWhatsApp} size="sm" className="bg-green-800 hover:bg-green-900 text-white" disabled={!selectedCard}>
                    <Share2 className="mr-2 h-4 w-4" />
                    Compartir
                </Button>
            </div>
          </div>
        </div>
      </main>
  );
}
