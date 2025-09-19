"use client";

import { useState, useEffect } from "react";
import { companyData, type Company } from "@/lib/company-data";
import { Button } from "@/components/ui/button";
import { Loader2, Share2, Shuffle, Megaphone, Truck, Book, Cpu, Building, Landmark, Plane, Wind, HeartPulse, Carrot } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { rerollCardWithFeedback } from "@/ai/flows/reroll-card-with-feedback";
import { useToast } from "@/hooks/use-toast";

const categoryIcons: { [key: string]: React.ElementType } = {
  "Medios": Megaphone,
  "Transporte": Truck,
  "Educación": Book,
  "Tecnología": Cpu,
  "Construcción": Building,
  "Finanzas": Landmark,
  "Turismo": Plane,
  "Energía": Wind,
  "Salud": HeartPulse,
  "Alimentación": Carrot,
};


export default function Home() {
  const [selectedCard, setSelectedCard] = useState<Company | null>(null);
  const [isRerolling, setIsRerolling] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);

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

  const handleShareToWhatsApp = () => {
    if (!selectedCard) return;

    const { name, activity, extraDetail } = selectedCard;
    const message = `*${name}*\n\n*Actividad:*\n${activity}\n\n*Detalles:*\n${extraDetail}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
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
        feedback: "Surprise me with something different.",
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
          title: "AI couldn't decide!",
          description: "Here's a random one instead.",
        });
      }
    } catch (error) {
      console.error("Error rerolling card:", error);
      toast({
        variant: "destructive",
        title: "An error occurred",
        description: "Could not get a new card. Please try again.",
      });
      handleSelectRandom();
    } finally {
      setIsRerolling(false);
    }
  };


  return (
      <main className="flex min-h-screen w-full flex-col items-center justify-center bg-reptile-green p-4 sm:p-8">
        <div className="w-full max-w-sm space-y-6">
          <header className="text-center">
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl font-headline">
              Tarjeta de Negocios Aleatoria
            </h1>
            <p className="mt-2 text-muted-foreground">
              Descubre tu próximo emprendimiento.
            </p>
          </header>

          <div key={animationKey} className="animate-in fade-in-50 duration-500 min-h-[288px] flex flex-col items-center justify-center space-y-4">
            {selectedCard ? (
              <>
                <Card className="w-full overflow-hidden shadow-lg border-4 bg-card border-black text-black">
                  <CardHeader className="flex flex-row items-center gap-4">
                    <div>
                      <CardTitle className="font-headline text-2xl">{selectedCard.name}</CardTitle>
                      <CardDescription>{selectedCard.category}</CardDescription>
                    </div>
                     {(() => {
                        const Icon = categoryIcons[selectedCard.category];
                        return Icon ? <Icon className="h-8 w-8 ml-auto" /> : null;
                    })()}
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h3 className="font-semibold">Actividad</h3>
                      <p className="text-muted-foreground">{selectedCard.activity}</p>
                    </div>
                    <div>
                      <h3 className="font-semibold">Detalle Extra</h3>
                      <p className="text-muted-foreground">{selectedCard.extraDetail}</p>
                    </div>
                  </CardContent>
                </Card>
                <Button onClick={handleShareToWhatsApp} variant="outline" size="sm" className="border-2 bg-dark-reptile-green text-white" disabled={!selectedCard}>
                    <Share2 className="mr-2 h-4 w-4" />
                    Compartir en WhatsApp
                </Button>
              </>
            ) : <div className="h-[288px]"></div>}
          </div>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Button onClick={handleSelectRandom} variant="secondary" className="border-4 border-black">
                <Shuffle className="mr-2 h-4 w-4" />
                Carta Aleatoria
              </Button>
              <Button onClick={handleRerollWithFeedback} disabled={isRerolling || !selectedCard} className="border-4 border-black">
                {isRerolling ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 h-4 w-4"><path d="M11.12 4.52a1.5 1.5 0 0 1 2.15 2.15l-4 4.04a.5.5 0 0 0 .38.84h6.5a1.5 1.5 0 0 1 1.5 1.5v3.38a1.5 1.5 0 0 1-2.15 2.15l-4-4.04a.5.5 0 0 0-.38-.84h-6.5a1.5 1.5 0 0 1-1.5-1.5v-3.38a1.5 1.5 0 0 1 2.15-2.15l4 4.04Z"/><path d="m5 12 4-4"/><path d="m19 12-4 4"/></svg>
                )}
                Re-rolar con IA
              </Button>
            </div>
          </div>
        </div>
      </main>
  );
}
