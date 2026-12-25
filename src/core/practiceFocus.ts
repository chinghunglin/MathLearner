/* Utilities for auto-focusing the first practice input and keyboard navigation */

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

function isBackwardDeleteKey(key: string): boolean {
  return key === 'Backspace' || key === 'Delete';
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

export function focusNextEmptyPracticeInput(container: HTMLElement | null): void {
  if (!container) {
    return;
  }
  const inputs = collectOrderedInputs(container);
  if (inputs.length === 0) {
    return;
  }
  const firstEmpty = inputs.find((el) => el.value.trim() === '');
  const target = firstEmpty ?? inputs[0];
  target.focus();
  target.select();
}

export function handlePracticeEnterKey(
  event: React.KeyboardEvent<HTMLElement>,
  container: HTMLElement | null,
  onReachedEnd?: () => void,
): void {
  if (!container) {
    return;
  }
  const target = event.target as HTMLInputElement | null;
  if (!target || target.tagName !== 'INPUT' || target.dataset.practiceInput !== 'true') {
    return;
  }

  const isEnter = event.key === 'Enter';
  const isEmptyBack = isBackwardDeleteKey(event.key) && target.value === '';
  if (!isEnter && !isEmptyBack) {
    return;
  }

  event.preventDefault();
  const inputs = collectOrderedInputs(container);
  const currentIdx = inputs.indexOf(target);
  if (currentIdx === -1) {
    return;
  }

  if (isEmptyBack) {
    if (currentIdx > 0) {
      const prev = inputs[currentIdx - 1];
      prev.focus();
      const len = prev.value.length;
      prev.setSelectionRange(len, len);
    }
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
