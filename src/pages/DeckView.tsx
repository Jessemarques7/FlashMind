import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import type { Flashcard, Deck } from "../types/flashcard";
import {
  getCardsByDeck,
  getAllDecks,
  deleteCard,
  saveCard,
} from "../lib/storage";
import { CardEditorDialog } from "../components/CardEditorDialog";
import { ArrowLeft, Plus, Trash2, Edit } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../components/ui/alert-dialog";

export default function DeckView() {
  const { deckId } = useParams<{ deckId: string }>();
  const navigate = useNavigate();
  const [deck, setDeck] = useState<Deck | null>(null);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Flashcard | undefined>();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [cardToDelete, setCardToDelete] = useState<string | null>(null);

  const loadData = () => {
    if (!deckId) return;
    const allDecks = getAllDecks();
    const currentDeck = allDecks.find((d) => d.id === deckId);
    setDeck(currentDeck || null);
    setCards(getCardsByDeck(deckId));
  };

  useEffect(() => {
    loadData();
  }, [deckId]);

  const handleSaveCard = (cardData: Partial<Flashcard>) => {
    const card: Flashcard = {
      id: editingCard?.id || crypto.randomUUID(),
      deckId: deckId!,
      front: cardData.front!,
      back: cardData.back!,
      imageUrl: cardData.imageUrl,
      audioUrl: cardData.audioUrl,
      tags: cardData.tags || [],
      easeFactor: cardData.easeFactor || 2.5,
      interval: cardData.interval || 0,
      repetitions: cardData.repetitions || 0,
      nextReview: cardData.nextReview || new Date(),
      createdAt: cardData.createdAt || new Date(),
      updatedAt: new Date(),
    };

    saveCard(card);
    toast.success(editingCard ? "Card updated" : "Card created");
    loadData();
    setEditingCard(undefined);
  };

  const handleEditCard = (card: Flashcard) => {
    setEditingCard(card);
    setEditorOpen(true);
  };

  const handleDeleteCard = (cardId: string) => {
    setCardToDelete(cardId);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (cardToDelete) {
      deleteCard(cardToDelete);
      toast.success("Card deleted");
      loadData();
    }
    setDeleteDialogOpen(false);
    setCardToDelete(null);
  };

  if (!deck) {
    return <div>Deck not found</div>;
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate("/")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gradient">{deck.name}</h1>
              {deck.description && (
                <p className="text-muted-foreground">{deck.description}</p>
              )}
            </div>
          </div>
          <Button
            onClick={() => {
              setEditingCard(undefined);
              setEditorOpen(true);
            }}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Card
          </Button>
        </div>

        <div className="grid gap-4">
          {cards.map((card) => (
            <Card
              key={card.id}
              className="glass hover:shadow-[var(--shadow-glow)] transition-all"
            >
              <CardContent className="p-6">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1 grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-sm text-muted-foreground mb-2">
                        Front
                      </h4>
                      <div
                        className="prose prose-invert prose-sm max-w-none"
                        dangerouslySetInnerHTML={{ __html: card.front }}
                      />
                    </div>
                    <div>
                      <h4 className="text-sm text-muted-foreground mb-2">
                        Back
                      </h4>
                      <div
                        className="prose prose-invert prose-sm max-w-none"
                        dangerouslySetInnerHTML={{ __html: card.back }}
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEditCard(card)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteCard(card.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
                {card.tags.length > 0 && (
                  <div className="mt-4 flex gap-2">
                    {card.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}

          {cards.length === 0 && (
            <Card className="glass">
              <CardContent className="p-12 text-center">
                <p className="text-muted-foreground">
                  No cards yet. Click "Add Card" to create your first one!
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <CardEditorDialog
        open={editorOpen}
        onOpenChange={setEditorOpen}
        onSave={handleSaveCard}
        card={editingCard}
        deckId={deckId!}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Card?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              card.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
