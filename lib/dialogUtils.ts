/**
 * Determines whether a pointer event coordinate lies outside the bounding box of a `<dialog>` element.
 * Used for light-dismiss backdrop click handling on native modal dialogs.
 *
 * @param dialog - Native `HTMLDialogElement` reference.
 * @param clientX - Viewport X coordinate from the pointer event.
 * @param clientY - Viewport Y coordinate from the pointer event.
 * @returns `true` if `(clientX, clientY)` falls outside the dialog's bounding rectangle.
 */
export function isPointerOutsideDialog(
  dialog: HTMLDialogElement,
  clientX: number,
  clientY: number
): boolean {
  const rect = dialog.getBoundingClientRect();
  return (
    clientX < rect.left ||
    clientX > rect.right ||
    clientY < rect.top ||
    clientY > rect.bottom
  );
}
