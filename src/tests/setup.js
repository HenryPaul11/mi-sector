import '@testing-library/jest-dom'

// jsdom no implementa la apertura modal nativa. La interacción real se verifica en navegador.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function () { this.open = true }
  HTMLDialogElement.prototype.close = function () { this.open = false }
}
