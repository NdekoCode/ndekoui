export function focusPayment(id: number) {
  requestAnimationFrame(() => {
    const row = document.querySelector<HTMLElement>(`[data-payment="${id}"]`);
    row?.focus();
  });
}
