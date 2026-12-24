'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/app-store';
import { 
  Plus, 
  Brain, 
  RotateCcw, 
  Check, 
  X, 
  Edit3, 
  Trash2,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export function FlashcardsView() {
  const { currentTopic, addFlashcard, updateFlashcard, deleteFlashcard } = useAppStore();
  const [viewMode, setViewMode] = useState<'grid' | 'study'>('grid');
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [newCard, setNewCard] = useState({ front: '', back: '' });
  const [showNewCardForm, setShowNewCardForm] = useState(false);
  const [editingCard, setEditingCard] = useState<string | null>(null);

  const flashcards = currentTopic?.flashcards || [];

  const handleCreateCard = () => {
    if (!currentTopic || !newCard.front.trim() || !newCard.back.trim()) return;

    addFlashcard(currentTopic.id, {
      front: newCard.front.trim(),
      back: newCard.back.trim(),
      difficulty: 0,
    });

    setNewCard({ front: '', back: '' });
    setShowNewCardForm(false);
  };

  const handleStudyResponse = (correct: boolean) => {
    if (flashcards.length === 0) return;

    const card = flashcards[currentCardIndex];
    updateFlashcard(card.id, {
      reviewCount: card.reviewCount + 1,
      correctCount: correct ? card.correctCount + 1 : card.correctCount,
      lastReviewed: Date.now(),
    });

    // Move to next card
    setShowAnswer(false);
    setCurrentCardIndex((prev) => (prev + 1) % flashcards.length);
  };

  const handleDeleteCard = (cardId: string) => {
    if (confirm('Are you sure you want to delete this flashcard?')) {
      deleteFlashcard(cardId);
      if (currentCardIndex >= flashcards.length - 1) {
        setCurrentCardIndex(0);
      }
    }
  };

  if (!currentTopic) {
    return (
      <div className="h-full flex items-center justify-center text-gray-400">
        <div className="text-center">
          <Brain className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>Select a topic to view flashcards</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-900">
      {/* Header */}
      <div className="p-6 border-b border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">
            Flashcards for {currentTopic.name}
          </h2>
          <div className="flex items-center space-x-3">
            <div className="flex bg-gray-800 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                Grid View
              </button>
              <button
                onClick={() => setViewMode('study')}
                className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                  viewMode === 'study'
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-300 hover:text-white'
                }`}
                disabled={flashcards.length === 0}
              >
                Study Mode
              </button>
            </div>
            <button
              onClick={() => setShowNewCardForm(true)}
              className="btn-primary"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Card
            </button>
          </div>
        </div>

        {flashcards.length > 0 && (
          <div className="text-sm text-gray-400">
            {flashcards.length} cards • 
            {Math.round((flashcards.reduce((sum, card) => sum + (card.reviewCount > 0 ? card.correctCount / card.reviewCount : 0), 0) / flashcards.length) * 100)}% average accuracy
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {viewMode === 'grid' ? (
          <GridView
            flashcards={flashcards}
            showNewCardForm={showNewCardForm}
            newCard={newCard}
            editingCard={editingCard}
            onCreateCard={handleCreateCard}
            onSetNewCard={setNewCard}
            onSetShowNewCardForm={setShowNewCardForm}
            onSetEditingCard={setEditingCard}
            onUpdateCard={updateFlashcard}
            onDeleteCard={handleDeleteCard}
          />
        ) : (
          <StudyView
            flashcards={flashcards}
            currentCardIndex={currentCardIndex}
            showAnswer={showAnswer}
            onSetCurrentCardIndex={setCurrentCardIndex}
            onSetShowAnswer={setShowAnswer}
            onStudyResponse={handleStudyResponse}
          />
        )}
      </div>
    </div>
  );
}

function GridView({ 
  flashcards, 
  showNewCardForm, 
  newCard, 
  editingCard,
  onCreateCard, 
  onSetNewCard, 
  onSetShowNewCardForm,
  onSetEditingCard,
  onUpdateCard,
  onDeleteCard
}: any) {
  return (
    <div className="p-6 overflow-y-auto">
      {showNewCardForm && (
        <div className="mb-6 glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Create New Flashcard</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Front (Question)
              </label>
              <textarea
                value={newCard.front}
                onChange={(e) => onSetNewCard({ ...newCard, front: e.target.value })}
                placeholder="Enter the question or prompt..."
                rows={4}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Back (Answer)
              </label>
              <textarea
                value={newCard.back}
                onChange={(e) => onSetNewCard({ ...newCard, back: e.target.value })}
                placeholder="Enter the answer or explanation..."
                rows={4}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
              />
            </div>
          </div>
          <div className="flex items-center justify-end space-x-3 mt-4">
            <button
              onClick={() => onSetShowNewCardForm(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={onCreateCard}
              disabled={!newCard.front.trim() || !newCard.back.trim()}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Create Card
            </button>
          </div>
        </div>
      )}

      {flashcards.length === 0 ? (
        <div className="text-center py-12">
          <Brain className="w-16 h-16 mx-auto mb-6 text-gray-500" />
          <h3 className="text-xl font-semibold text-white mb-2">No flashcards yet</h3>
          <p className="text-gray-400 mb-6">
            Create your first flashcard to start studying with spaced repetition
          </p>
          <button
            onClick={() => onSetShowNewCardForm(true)}
            className="btn-primary"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create First Card
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {flashcards.map((card: any) => (
            <FlashcardItem
              key={card.id}
              card={card}
              isEditing={editingCard === card.id}
              onEdit={() => onSetEditingCard(card.id)}
              onCancelEdit={() => onSetEditingCard(null)}
              onUpdate={(updates: any) => {
                onUpdateCard(card.id, updates);
                onSetEditingCard(null);
              }}
              onDelete={() => onDeleteCard(card.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function FlashcardItem({ card, isEditing, onEdit, onCancelEdit, onUpdate, onDelete }: any) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [editFront, setEditFront] = useState(card.front);
  const [editBack, setEditBack] = useState(card.back);

  const accuracy = card.reviewCount > 0 ? (card.correctCount / card.reviewCount) * 100 : 0;

  return (
    <div className="glass-card p-4 group">
      {isEditing ? (
        <div className="space-y-4">
          <textarea
            value={editFront}
            onChange={(e) => setEditFront(e.target.value)}
            className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white text-sm resize-none"
            rows={3}
          />
          <textarea
            value={editBack}
            onChange={(e) => setEditBack(e.target.value)}
            className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white text-sm resize-none"
            rows={3}
          />
          <div className="flex justify-end space-x-2">
            <button onClick={onCancelEdit} className="btn-secondary text-sm">
              Cancel
            </button>
            <button
              onClick={() => onUpdate({ front: editFront, back: editBack })}
              className="btn-primary text-sm"
            >
              Save
            </button>
          </div>
        </div>
      ) : (
        <>
          <div 
            className="min-h-[120px] cursor-pointer"
            onClick={() => setIsFlipped(!isFlipped)}
          >
            <p className="text-white text-sm leading-relaxed">
              {isFlipped ? card.back : card.front}
            </p>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-700">
            <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
              <span>{accuracy.toFixed(0)}% accuracy</span>
              <span>{card.reviewCount} reviews</span>
            </div>

            <div className="flex items-center justify-between">
              <button
                onClick={() => setIsFlipped(!isFlipped)}
                className="text-primary-400 hover:text-primary-300 text-sm"
              >
                <RotateCcw className="w-4 h-4 inline mr-1" />
                Flip
              </button>

              <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={onEdit}
                  className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded"
                >
                  <Edit3 className="w-3 h-3" />
                </button>
                <button
                  onClick={onDelete}
                  className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function StudyView({ 
  flashcards, 
  currentCardIndex, 
  showAnswer, 
  onSetCurrentCardIndex, 
  onSetShowAnswer, 
  onStudyResponse 
}: any) {
  if (flashcards.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <Brain className="w-16 h-16 mx-auto mb-4 text-gray-500" />
          <p className="text-gray-400">No flashcards available for study</p>
        </div>
      </div>
    );
  }

  const currentCard = flashcards[currentCardIndex];

  return (
    <div className="flex items-center justify-center h-full p-6">
      <div className="max-w-2xl w-full">
        {/* Card Counter */}
        <div className="text-center mb-6">
          <span className="text-gray-400">
            Card {currentCardIndex + 1} of {flashcards.length}
          </span>
        </div>

        {/* Card */}
        <div className="glass-card p-8 mb-6 min-h-[300px] flex items-center justify-center">
          <div className="text-center">
            <p className="text-xl text-white leading-relaxed mb-4">
              {showAnswer ? currentCard.back : currentCard.front}
            </p>
            
            {!showAnswer && (
              <button
                onClick={() => onSetShowAnswer(true)}
                className="btn-primary"
              >
                Show Answer
              </button>
            )}
          </div>
        </div>

        {/* Navigation and Actions */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => {
              onSetShowAnswer(false);
              onSetCurrentCardIndex((currentCardIndex - 1 + flashcards.length) % flashcards.length);
            }}
            className="btn-secondary"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Previous
          </button>

          {showAnswer && (
            <div className="flex space-x-4">
              <button
                onClick={() => onStudyResponse(false)}
                className="btn bg-red-600 hover:bg-red-700 text-white"
              >
                <X className="w-4 h-4 mr-2" />
                Incorrect
              </button>
              <button
                onClick={() => onStudyResponse(true)}
                className="btn bg-green-600 hover:bg-green-700 text-white"
              >
                <Check className="w-4 h-4 mr-2" />
                Correct
              </button>
            </div>
          )}

          <button
            onClick={() => {
              onSetShowAnswer(false);
              onSetCurrentCardIndex((currentCardIndex + 1) % flashcards.length);
            }}
            className="btn-secondary"
          >
            Next
            <ChevronRight className="w-4 h-4 ml-2" />
          </button>
        </div>
      </div>
    </div>
  );
}