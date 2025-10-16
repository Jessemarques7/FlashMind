import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { RichTextEditor } from "./RichTextEditor";
import type { Flashcard } from "../types/flashcard";
import { Badge } from "../components/ui/badge";
import { X } from "lucide-react";
import { toast } from "sonner";

interface CardEditorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (card: Partial<Flashcard>) => void;
  card?: Flashcard;
  deckId: string;
}

export function CardEditorDialog({
  open,
  onOpenChange,
  onSave,
  card,
  deckId,
}: CardEditorDialogProps) {
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [imageUrl, setImageUrl] = useState<string>();
  const [audioUrl, setAudioUrl] = useState<string>();

  useEffect(() => {
    if (card) {
      setFront(card.front);
      setBack(card.back);
      setTags(card.tags);
      setImageUrl(card.imageUrl);
      setAudioUrl(card.audioUrl);
    } else {
      setFront("");
      setBack("");
      setTags([]);
      setImageUrl(undefined);
      setAudioUrl(undefined);
    }
  }, [card, open]);

  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setImageUrl(e.target?.result as string);
      toast.success("Image added");
    };
    reader.readAsDataURL(file);
  };

  const handleAudioUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setAudioUrl(e.target?.result as string);
      toast.success("Audio added");
    };
    reader.readAsDataURL(file);
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleSubmit = () => {
    if (!front.trim() || !back.trim()) {
      toast.error("Both front and back are required");
      return;
    }

    const now = new Date();
    // For new cards, set nextReview to start of today to ensure they're immediately available
    const initialNextReview =
      card?.nextReview || new Date(now.setHours(0, 0, 0, 0));

    onSave({
      ...card,
      deckId,
      front: front.trim(),
      back: back.trim(),
      tags,
      imageUrl,
      audioUrl,
      updatedAt: new Date(),
      createdAt: card?.createdAt || new Date(),
      easeFactor: card?.easeFactor || 2.5,
      interval: card?.interval || 0,
      repetitions: card?.repetitions || 0,
      nextReview: initialNextReview,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{card ? "Edit Card" : "Create New Card"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div>
            <Label className="mb-2 block">Front</Label>
            <RichTextEditor
              value={front}
              onChange={setFront}
              onImageUpload={handleImageUpload}
              onAudioUpload={handleAudioUpload}
              placeholder="Enter the question or prompt..."
            />
          </div>

          <div>
            <Label className="mb-2 block">Back</Label>
            <RichTextEditor
              value={back}
              onChange={setBack}
              placeholder="Enter the answer..."
            />
          </div>

          <div>
            <Label className="mb-2 block">Tags</Label>
            <div className="flex gap-2 mb-2">
              <Input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleAddTag()}
                placeholder="Add a tag..."
              />
              <Button type="button" onClick={handleAddTag} variant="outline">
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="gap-1">
                  {tag}
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => handleRemoveTag(tag)}
                  />
                </Badge>
              ))}
            </div>
          </div>

          {imageUrl && (
            <div>
              <Label className="mb-2 block">Image Preview</Label>
              <img src={imageUrl} alt="Card" className="max-h-48 rounded-lg" />
            </div>
          )}

          {audioUrl && (
            <div>
              <Label className="mb-2 block">Audio Preview</Label>
              <audio src={audioUrl} controls className="w-full" />
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>Save Card</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
