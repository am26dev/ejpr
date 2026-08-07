/**
 * Tipos e valores partilhados pelos formulários.
 *
 * Vivem fora dos módulos `'use server'` porque um ficheiro de server actions só
 * pode exportar funções assíncronas — exportar daqui uma constante fazia o Next
 * falhar em execução com "A 'use server' file can only export async functions".
 */

/** Resultado uniforme das server actions consumidas por `useActionState`. */
export type FormState = {
  ok: boolean;
  message: string;
  /** Erros por campo, para apresentação junto de cada input. */
  errors?: Record<string, string>;
  /** Referência devolvida em pedidos que geram registo (ex.: ticket público). */
  reference?: string;
};

export const initialFormState: FormState = { ok: false, message: '' };
