import { useLayoutEffect, useRef } from "react";
import ErrorMessage from "../Layout/ErrorMessage";
import "./TodoDialog.css";

// Cadre commun des fenêtres. <dialog> natif : le navigateur garde le focus dans
// la fenêtre et le rend à l'élément d'origine à la fermeture.
// - l'élément marqué data-autofocus reçoit le focus à l'ouverture
// - un clic à côté ferme, sauf si un formulaire est marqué data-dirty="true" :
//   on ne perd pas une saisie en cours
export default function DialogFrame({ titleId, onClose, children }) {
  const dialogRef = useRef(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    dialog.querySelector("[data-autofocus]")?.focus();
    return () => dialog.close();
  }, []);

  const handleBackdropClick = (e) => {
    const dialog = dialogRef.current;
    if (e.target === dialog && !dialog.querySelector('[data-dirty="true"]')) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="todo-dialog"
      aria-labelledby={titleId}
      onCancel={onClose} // touche Échap
      onClick={handleBackdropClick}
    >
      <ErrorMessage />
      {children}
    </dialog>
  );
}
