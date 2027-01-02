import { FlashcardDeck } from "@/components/FlashcardDeck";
import { FLASHCARDS, MODULES } from "@/lib/sample-data";

export default function FlashcardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Flashcard Interaktif</h1>
        <p className="mt-1 text-sm text-slate-600">
          Klik kartu untuk melihat jawaban dan tandai status hafalanmu.
        </p>
      </div>
      <FlashcardDeck modules={MODULES} flashcards={FLASHCARDS} />
    </div>
  );
}
