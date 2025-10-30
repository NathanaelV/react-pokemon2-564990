export interface Pokemon {
  codigo: number;
  nome: string;
  altura: number;
  peso: number;
  categoria: string;
  dataDaCaptura: string; // Formato ISO: YYYY-MM-DD
}

// Tipos para o corpo de criação/atualização (sem o 'codigo')
export interface PokemonFormData {
  nome: string;
  altura: string; // Usamos string no formulário para facilitar a captura de input number
  peso: string;
  categoria: string;
  dataDaCaptura: string;
}