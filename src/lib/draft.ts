import { useEffect, useState } from "react";

// Rascunho de formulário persistido na sessão do navegador.
// Trocar de aba desmonta a tela e apaga o useState; guardando em
// sessionStorage, o que estava sendo digitado volta ao retornar.
const PREFIX = "brgtech:rascunho:";

export function lerRascunho<T>(chave: string): T | null {
  try {
    const raw = sessionStorage.getItem(PREFIX + chave);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function gravarRascunho(chave: string, valor: unknown) {
  try {
    sessionStorage.setItem(PREFIX + chave, JSON.stringify(valor));
  } catch {
    /* armazenamento indisponível: segue só em memória */
  }
}

export function limparRascunho(chave: string) {
  try {
    sessionStorage.removeItem(PREFIX + chave);
  } catch {
    /* idem */
  }
}

export function useDraftState<T>(chave: string, inicial: T) {
  const [valor, setValor] = useState<T>(() => lerRascunho<T>(chave) ?? inicial);
  useEffect(() => {
    gravarRascunho(chave, valor);
  }, [chave, valor]);
  const limpar = () => {
    limparRascunho(chave);
    setValor(inicial);
  };
  return [valor, setValor, limpar] as const;
}
