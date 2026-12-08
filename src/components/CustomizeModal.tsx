import React, { useEffect, useRef, useState } from 'react';
import {
  CARD_FINISHES,
  CardFinishOption,
  EDITIONS,
  EditionOption,
  GiftCardState,
} from '../types/card';

interface CustomizeModalProps {
  isOpen: boolean;
  activeCard: GiftCardState | undefined;
  onClose: () => void;
  onApply: (
    edition: EditionOption,
    message: string,
    signature: string,
    finish: CardFinishOption
  ) => void;
}

export const CustomizeModal: React.FC<CustomizeModalProps> = ({
  isOpen,
  activeCard,
  onClose,
  onApply,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [edition, setEdition] = useState<EditionOption>('Special Edition');
  const [finish, setFinish] = useState<CardFinishOption>('ivoire-carmin');
  const [message, setMessage] = useState('');
  const [signature, setSignature] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (activeCard) {
        setEdition(activeCard.edition);
        setFinish(activeCard.finish);
        setMessage(activeCard.message);
        setSignature(activeCard.signature);
      }
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, activeCard]);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanMsg = message.trim() || 'With warmest wishes for a moment of pure joy.';
    const cleanSig = signature.trim() || 'Always Yours';
    onApply(edition, cleanMsg, cleanSig, finish);
  };

  return (
    <dialog
      ref={dialogRef}
      id="customize-modal"
      aria-labelledby="customize-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
      className="m-auto rounded-lg bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant shadow-2xl p-6 max-w-lg w-[calc(100%-2rem)]"
    >
      <form onSubmit={handleApply}>
        <header className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2
              id="customize-modal-title"
              className="font-headline text-headline-md text-light-on-surface"
            >
              Personnaliser la carte souhait
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Personnalisez le message, la matière et le ruban de votre carte 3D.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre de personnalisation"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high transition-colors cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <div className="flex flex-col gap-4 mb-6">
          <div className="flex flex-col gap-1.5">
            <label className="font-label text-label-lg text-light-on-surface">
              Matière &amp; Finition
            </label>
            <div className="grid grid-cols-2 gap-2">
              {CARD_FINISHES.map((item) => {
                const isSelected = finish === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setFinish(item.id)}
                    className={
                      isSelected
                        ? 'inline-flex items-center gap-2.5 px-3 py-2 rounded-lg border-2 border-light-secondary bg-light-surface-container-low text-light-on-surface font-label text-label-sm transition-colors cursor-pointer text-left'
                        : 'inline-flex items-center gap-2.5 px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low font-label text-label-sm transition-colors cursor-pointer text-left'
                    }
                  >
                    <span
                      className="relative inline-flex w-5 h-5 rounded-full border border-light-outline-variant shrink-0 overflow-hidden"
                      style={{ backgroundColor: item.paperPreview }}
                      aria-hidden="true"
                    >
                      <span
                        className="absolute right-0 top-0 bottom-0 w-2.5"
                        style={{ backgroundColor: item.ribbonPreview }}
                      />
                    </span>
                    <span className="truncate whitespace-nowrap">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-label text-label-lg text-light-on-surface">
              Occasion
            </label>
            <div className="flex flex-wrap gap-2">
              {EDITIONS.map((option) => {
                const isSelected = edition === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setEdition(option)}
                    className={
                      isSelected
                        ? 'px-3.5 py-1.5 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-sm transition-colors duration-chip-select cursor-pointer whitespace-nowrap'
                        : 'px-3.5 py-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container font-label text-label-sm transition-colors duration-chip-select cursor-pointer whitespace-nowrap'
                    }
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="input-custom-message"
              className="font-label text-label-lg text-light-on-surface"
            >
              Message personnel
            </label>
            <textarea
              id="input-custom-message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-secondary focus:ring-1 focus:ring-light-secondary"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="input-custom-signature"
              className="font-label text-label-lg text-light-on-surface"
            >
              Signature
            </label>
            <input
              id="input-custom-signature"
              type="text"
              value={signature}
              onChange={(e) => setSignature(e.target.value)}
              className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-secondary focus:ring-1 focus:ring-light-secondary"
            />
          </div>
        </div>

        <footer className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-lg bg-light-surface-container text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-high transition-colors cursor-pointer whitespace-nowrap"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-light-secondary text-light-on-secondary font-label text-label-lg hover:bg-light-secondary-container transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              flip
            </span>
            <span>Appliquer et retourner</span>
          </button>
        </footer>
      </form>
    </dialog>
  );
};
