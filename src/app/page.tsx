"use client";

import React, { useState, useEffect } from "react";
import { companyData, type Company } from "@/lib/company-data";
import { Button } from "@/components/ui/button";
import { Loader2, Share2, Shuffle, Briefcase, Building, Bus, GraduationCap, HeartPulse, Laptop, Leaf, Utensils, PiggyBank, Plane } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { rerollCardWithFeedback } from "@/ai/flows/reroll-card-with-feedback";
import { useToast } from "@/hooks/use-toast";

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

export default function Home() {
  const [selectedCard, setSelectedCard] = useState<Company | null>(null);
  const [isRerolling, setIsRerolling] = useState(false);
  const [feedback, setFeedback] = useState("");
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

    if (!feedback) {
      toast({
        title: "Feedback required",
        description: "Please provide some feedback to get a new card.",
        variant: "destructive",
      });
      return;
    }

    setIsRerolling(true);
    try {
      const availableCards = companyData
        .filter((c) => c.id !== selectedCard.id)
        .map((c) => JSON.stringify(c));

      const result = await rerollCardWithFeedback({
        feedback,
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
        // If the AI fails to return a valid card, select a random one.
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
      // Fallback to random selection on error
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

          <div key={animationKey} className="animate-in fade-in-50 duration-500 min-h-[288px] flex items-center justify-center">
            {selectedCard ? (
              <Card className="w-full overflow-hidden shadow-lg border-4 border-black bg-card">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="font-headline">{selectedCard.name}</CardTitle>
                      <CardDescription>{selectedCard.category}</CardDescription>
                    </div>
                    {categoryIcons[selectedCard.category] && 
                      React.createElement(categoryIcons[selectedCard.category], { className: "h-6 w-6 text-muted-foreground" })
                    }
                  </div>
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
            ) : null}
          </div>
          
          <div className="space-y-4">
             <div className="flex justify-center">
                <Button onClick={handleShareToWhatsApp} size="sm" className="bg-green-800 hover:bg-green-900 text-white" disabled={!selectedCard}>
                    <Share2 className="mr-2 h-4 w-4" />
                    Compartir en WhatsApp
                </Button>
            </div>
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
          </div>
        </div>
      </main>
  );
}
