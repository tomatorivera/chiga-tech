import { useEffect, type RefObject } from "react";

// Con un modal abierto, deja inerte todo el documento salvo los elementos indicados y bloquea el
// scroll de la página.
export const useIsolateBackground = (
  active: boolean,
  keepRefs: RefObject<HTMLElement | null>[],
): void => {
  useEffect(() => {
    if (!active) return undefined;

    const kept = new Set<Element>();
    for (const { current } of keepRefs) {
      for (let node: Element | null = current; node; node = node.parentElement) kept.add(node);
    }

    const madeInert: Element[] = [];
    for (const node of kept) {
      for (const sibling of node.parentElement?.children ?? []) {
        if (!kept.has(sibling) && !sibling.hasAttribute("inert")) {
          sibling.setAttribute("inert", "");
          madeInert.push(sibling);
        }
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      for (const element of madeInert) element.removeAttribute("inert");
      document.body.style.overflow = previousOverflow;
    };
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
};
