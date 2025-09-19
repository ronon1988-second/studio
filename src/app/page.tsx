"use client";

import { useState, useEffect } from "react";
import { companyData, type Company } from "@/lib/company-data";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Share2, Shuffle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { rerollCardWithFeedback } from "@/ai/flows/reroll-card-with-feedback";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [selectedCard, setSelectedCard] = useState<Company | null>(null);
  const [feedback, setFeedback] = useState("");
  const [isRerolling, setIsRerolling] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);

  const { toast } = useToast();

  useEffect(() => {
    // Select an initial random card on mount
    const randomIndex = Math.floor(Math.random() * companyData.length);
    setSelectedCard(companyData[randomIndex]);
  }, []);
  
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
    if (!selectedCard) return;

    setIsRerolling(true);
    try {
      const availableCards = companyData
        .filter((c) => c.id !== selectedCard.id)
        .map((c) => JSON.stringify(c));

      const result = await rerollCardWithFeedback({
        feedback: feedback || "Surprise me with something different.",
        previousCard: JSON.stringify(selectedCard),
        availableCards,
      });

      const newCard = companyData.find(
        (c) => JSON.stringify(c) === result.newCard
      );

      if (newCard) {
        setSelectedCard(newCard);
        setAnimationKey(prev => prev + 1);
        setFeedback("");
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
      <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 sm:p-8">
        <div className="w-full max-w-md space-y-8">
          <header className="text-center">
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl font-headline">
              Random Business Card
            </h1>
            <p className="mt-2 text-muted-foreground">
              Discover your next business venture.
            </p>
          </header>

          <div key={animationKey} className="animate-in fade-in-50 duration-500">
            {selectedCard ? (
               <Card className="w-full overflow-hidden shadow-lg border-2">
                <CardHeader>
                  <CardTitle className="font-headline text-2xl">{selectedCard.name}</CardTitle>
                  <CardDescription>{selectedCard.category}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-foreground">Actividad</h3>
                    <p className="text-muted-foreground">{selectedCard.activity}</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">Detalle Extra</h3>
                    <p className="text-muted-foreground">{selectedCard.extraDetail}</p>
                  </div>
                </CardContent>
                <CardFooter>
                    <Button onClick={handleShareToWhatsApp} className="w-full" variant="outline">
                        <Share2 className="mr-2 h-4 w-4" />
                        Share on WhatsApp
                    </Button>
                </CardFooter>
              </Card>
            ) : (
              <Card className="flex h-96 w-full items-center justify-center border-2">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </Card>
            )}
          </div>

          <div className="space-y-4">
            <Textarea
              placeholder="Didn't like it? Tell us why and we'll find a better one..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              className="bg-card"
            />
            <div className="grid grid-cols-2 gap-4">
              <Button onClick={handleSelectRandom} variant="secondary">
                <Shuffle className="mr-2 h-4 w-4" />
                Random Card
              </Button>
              <Button onClick={handleRerollWithFeedback} disabled={isRerolling}>
                {isRerolling ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 h-4 w-4"><path d="M11.12 4.52a1.5 1.5 0 0 1 2.15 2.15l-4 4.04a.5.5 0 0 0 .38.84h6.5a1.5 1.5 0 0 1 1.5 1.5v3.38a1.5 1.5 0 0 1-2.15 2.15l-4-4.04a.5.5 0 0 0-.38-.84h-6.5a1.5 1.5 0 0 1-1.5-1.5v-3.38a1.5 1.5 0 0 1 2.15-2.15l4 4.04Z"/><path d="m5 12 4-4"/><path d="m19 12-4 4"/></svg>
                )}
                Reroll with AI
              </Button>
            </div>
          </div>
        </div>
      </main>
  );
}
