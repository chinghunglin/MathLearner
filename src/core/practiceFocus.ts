/* Utilities for auto-focusing the first practice input and moving on Enter */

function collectOrderedInputs(container: HTMLElement): HTMLInputElement[] {
  const nodes = Array.from(
    container.querySelectorAll<HTMLInputElement>('input[data-practice-input="true"]'),
  );
  return nodes
    .map((el, domIdx) => {
      const rawOrder = el.dataset.practiceOrder;
      const order = rawOrder !== undefined ? Number(rawOrder) : domIdx;
      return { el, order, domIdx };
    })
    .sort((a, b) => (a.order !== b.order ? a.order - b.order : a.domIdx - b.domIdx))
    .map((item) => item.el);
}

export function focusFirstPracticeInput(container: HTMLElement | null): void {
  if (!container) {
    return;
  }
  const inputs = collectOrderedInputs(container);
  if (inputs.length > 0) {
    inputs[0].focus();
    inputs[0].select();
  }
}

export function handlePracticeEnterKey(
  event: React.KeyboardEvent<HTMLElement>,
  container: HTMLElement | null,
  onReachedEnd?: () => void,
): void {
  if (event.key !== 'Enter' || !container) {
    return;
  }
  const target = event.target as HTMLElement | null;
  if (!target || target.tagName !== 'INPUT' || target.dataset.practiceInput !== 'true') {
    return;
  }

  event.preventDefault();
  const inputs = collectOrderedInputs(container);
  const currentIdx = inputs.indexOf(target as HTMLInputElement);
  if (currentIdx === -1) {
    return;
  }

  const nextIdx = event.shiftKey ? currentIdx - 1 : currentIdx + 1;
  if (nextIdx >= 0 && nextIdx < inputs.length) {
    inputs[nextIdx].focus();
    inputs[nextIdx].select();
    return;
  }
  if (!event.shiftKey && currentIdx === inputs.length - 1) {
    onReachedEnd?.();
  }
}
