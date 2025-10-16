import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import type { Flashcard, ReviewQuality } from "../types/flashcard";
import { getCardsByDeck, saveCard } from "../lib/storage";
import { getDueCards, calculateNextReview } from "../lib/spaced-repetition";
import { ArrowLeft, Volume2 } from "lucide-react";
import { toast } from "sonner";

export default function Study() {
  const { deckId } = useParams<{ deckId: string }>();
  const navigate = useNavigate();
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [studiedCount, setStudiedCount] = useState(0);

  useEffect(() => {
    if (!deckId) return;
    const allCards = getCardsByDeck(deckId);
    console.log("Study page - all cards:", allCards.length, allCards);
    const dueCards = getDueCards(allCards);
    console.log("Study page - due cards:", dueCards.length, dueCards);
    setCards(dueCards);
  }, [deckId]);

  const currentCard = cards[currentIndex];

  const handleReveal = () => {
    setShowAnswer(true);
  };

  const handleRate = (quality: ReviewQuality) => {
    if (!currentCard) return;

    const updates = calculateNextReview(currentCard, quality);
    const updatedCard = {
      ...currentCard,
      ...updates,
      updatedAt: new Date(),
    };

    saveCard(updatedCard);
    setStudiedCount(studiedCount + 1);

    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowAnswer(false);
    } else {
      toast.success(
        `Study session complete! Reviewed ${studiedCount + 1} cards.`
      );
      navigate("/");
    }
  };

  const playAudio = () => {
    if (currentCard?.audioUrl) {
      const audio = new Audio(currentCard.audioUrl);
      audio.play();
    }
  };

  if (!currentCard) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="glass max-w-md w-full">
          <CardContent className="p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">No cards to study!</h2>
            <p className="text-muted-foreground mb-6">
              All cards are up to date. Come back later!
            </p>
            <Button onClick={() => navigate("/")}>Back to Decks</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" onClick={() => navigate("/")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <div className="text-muted-foreground">
            {currentIndex + 1} / {cards.length}
          </div>
        </div>

        <Card className="glass animate-fade-in">
          <CardContent className="p-8">
            <div className="mb-8">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-sm text-muted-foreground">
                  {showAnswer ? "Answer" : "Question"}
                </h3>
                {currentCard.audioUrl && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={playAudio}
                    className="text-primary"
                  >
                    <Volume2 className="h-5 w-5" />
                  </Button>
                )}
              </div>

              <div
                className="text-xl mb-6 prose prose-invert max-w-none"
                dangerouslySetInnerHTML={{
                  __html: showAnswer ? currentCard.back : currentCard.front,
                }}
              />

              {currentCard.imageUrl && (
                <img
                  src={currentCard.imageUrl}
                  alt="Card visual"
                  className="max-h-64 rounded-lg mx-auto"
                />
              )}
            </div>

            {!showAnswer ? (
              <Button
                onClick={handleReveal}
                className="w-full bg-gradient-to-r from-primary to-primary-glow"
              >
                Show Answer
              </Button>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground text-center mb-4">
                  How well did you know this?
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    onClick={() => handleRate(1)}
                    variant="outline"
                    className="border-destructive text-destructive hover:bg-destructive/10"
                  >
                    Again
                    <span className="text-xs ml-2 opacity-70">&lt;1min</span>
                  </Button>
                  <Button
                    onClick={() => handleRate(3)}
                    variant="outline"
                    className="border-warning text-warning hover:bg-warning/10"
                  >
                    Hard
                    <span className="text-xs ml-2 opacity-70">~10min</span>
                  </Button>
                  <Button
                    onClick={() => handleRate(4)}
                    variant="outline"
                    className="border-primary text-primary hover:bg-primary/10"
                  >
                    Good
                    <span className="text-xs ml-2 opacity-70">~4 days</span>
                  </Button>
                  <Button
                    onClick={() => handleRate(5)}
                    variant="outline"
                    className="border-success text-success hover:bg-success/10"
                  >
                    Easy
                    <span className="text-xs ml-2 opacity-70">~7 days</span>
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
