import React, { useState, useEffect, useCallback } from 'react';
import type { Pokemon, PokemonFormData } from '../types/Pokemon';

interface PokedexListProps {
  onSelectPokemon: (id: number) => void;
}

const POKEDEX_API_URL = 'https://pokemon-564990.onrender.com/pokemon';

export const PokedexList: React.FC<PokedexListProps> = ({ onSelectPokemon }) => {
  const [pokemons, setPokemons] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // Estado para o formulário de criação
  const [newPokemon, setNewPokemon] = useState<PokemonFormData>({
    nome: '',
    altura: '',
    peso: '',
    categoria: '',
    dataDaCaptura: new Date().toISOString().split('T')[0], // Data de hoje por padrão
  });

  // Função para buscar todos os Pokémons (GET)
  const fetchPokemons = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(POKEDEX_API_URL);

      if (response.status === 404) {
        setError("Nenhum Pokémon encontrado.");
        setPokemons([]);
        return;
      }
      
      if (!response.ok) {
        throw new Error(`Erro HTTP ao listar: Status ${response.status}`);
      }
      
      const data: Pokemon[] = await response.json();
      setPokemons(data);

    } catch (err) {
      console.error(err);
      setError(`Falha ao carregar a lista: ${(err as Error).message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPokemons();
  }, [fetchPokemons]);

  // Função para criar um novo Pokémon (POST)
  const handleCreatePokemon = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validação básica do Front-end (Validações de regra de negócio ficam no Back-end)
    if (!newPokemon.nome || !newPokemon.categoria || parseFloat(newPokemon.altura) <= 0 || parseFloat(newPokemon.peso) <= 0 || !newPokemon.dataDaCaptura) {
        alert("Preencha todos os campos corretamente. Altura e Peso devem ser positivos.");
        return;
    }
    
    const payload = {
      nome: newPokemon.nome,
      altura: parseFloat(newPokemon.altura),
      peso: parseFloat(newPokemon.peso),
      categoria: newPokemon.categoria,
      dataDaCaptura: newPokemon.dataDaCaptura,
    };

    try {
      const response = await fetch(POKEDEX_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.status === 201) {
        alert(`Pokémon ${newPokemon.nome} criado!`);
        setNewPokemon({ // Resetar formulário
            nome: '', altura: '', peso: '', categoria: '', dataDaCaptura: new Date().toISOString().split('T')[0]
        });
        fetchPokemons(); // Recarrega a lista
      } else if (response.status === 401) {
        // O Back-end retornou erro de validação
        const errRes = await response.json();
        alert(`Erro de Criação (401): ${errRes.message || 'Dados inválidos.'}`);
      } else {
        throw new Error(`Falha na criação: Status ${response.status}`);
      }
    } catch (err) {
      console.error(err);
      alert(`Erro ao enviar o POST: ${(err as Error).message}`);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewPokemon(prev => ({ ...prev, [name]: value }));
  };

  if (loading) return <div>Carregando Pokedex...</div>;

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <h2>Lista de Pokémons (GET)</h2>
      {error && <div style={{ color: 'red', border: '1px solid red', padding: '10px' }}>ERRO: {error}</div>}
      
      {pokemons.length > 0 ? (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {pokemons.map((p) => (
            <li 
              key={p.codigo} 
              style={{ 
                border: '1px solid #eee', 
                padding: '10px', 
                margin: '5px 0', 
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
              onClick={() => onSelectPokemon(p.codigo)}
            >
              <span>
                <strong>{p.nome}</strong> (ID: {p.codigo}) - {p.categoria}
              </span>
              <button>Ver Detalhes</button>
            </li>
          ))}
        </ul>
      ) : (
        <p>A Pokedex está vazia.</p>
      )}

      <hr />

      <h3>Adicionar Novo Pokémon (POST)</h3>
      <form onSubmit={handleCreatePokemon} style={{ padding: '15px', border: '1px solid #ccc', borderRadius: '5px' }}>
        {/* Campos para Nome, Altura, Peso, Categoria e DataDaCaptura */}
        <label>Nome: <input type="text" name="nome" value={newPokemon.nome} onChange={handleInputChange} required /></label><br/>
        <label>Altura (m): <input type="number" step="0.1" name="altura" value={newPokemon.altura} onChange={handleInputChange} required /></label><br/>
        <label>Peso (kg): <input type="number" step="0.1" name="peso" value={newPokemon.peso} onChange={handleInputChange} required /></label><br/>
        <label>Categoria: <input type="text" name="categoria" value={newPokemon.categoria} onChange={handleInputChange} required /></label><br/>
        <label>Data Captura: <input type="date" name="dataDaCaptura" value={newPokemon.dataDaCaptura} onChange={handleInputChange} required /></label><br/>
        <button type="submit">Capturar</button>
      </form>
    </div>
  );
};
