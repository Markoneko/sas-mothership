/** d100 de la V0 : 00 à 99. */
export const d100 = (): number => Math.floor(Math.random() * 100);
/** dN classique : 1 à N. */
export const d = (faces: number): number => 1 + Math.floor(Math.random() * faces);
