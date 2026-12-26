/* Campo de WhatsApp do formulário. O preenchimento automático e muita gente põem +55 ou 0 na frente;
   antes o número era cortado em 11 dígitos com o 55 junto e a função lead-site recusava (26/12/2026).
   O DDD 55 (RS) existe: com 10 ou 11 dígitos o 55 é DDD e fica. Só sai quando o que sobra depois
   dele é um número completo com DDD. */

/** DDD + celular (11 dígitos, 3º dígito 9) ou DDD + fixo (10 dígitos, 3º dígito de 2 a 5). */
const COMPLETO = /^[1-9][1-9](?:9\d{8}|[2-5]\d{7})$/;

/** Só os dígitos, com DDD e sem +55, 0055 ou 0 na frente. Ainda incompleto, devolve o que já foi digitado. */
export function digitosCelular(v: string) {
  const crus = v.replace(/\D/g, '');
  let d = crus.replace(/^0+/, '');
  if (d.startsWith('550')) d = `55${d.slice(2).replace(/^0+/, '')}`; // +55 (061) ...
  if (d.startsWith('55') && d.length > 11) {
    const semPais = d.slice(2, 13);
    // 12 dígitos: pode ser o +55 ainda pela metade; espera o último dígito
    return COMPLETO.test(semPais) ? semPais : d.slice(0, 13);
  }
  // 0 + operadora + DDD + número, colado inteiro (ex.: 0 41 61 99999-8888)
  if (crus.startsWith('0') && d.length > 11 && COMPLETO.test(d.slice(2))) return d.slice(2);
  return d.slice(0, 11);
}

export function mascaraCelular(v: string) {
  const d = digitosCelular(v);
  if (d.length > 11) return `+55 ${mascaraNacional(d.slice(2))}`;
  return mascaraNacional(d);
}

function mascaraNacional(d: string) {
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

/** Aceita também o celular escrito sem o 9 na frente (10 dígitos), como já era antes. */
export const celularValido = (digitos: string) => /^[1-9][1-9](?:9\d{8}|[2-9]\d{7})$/.test(digitos);
