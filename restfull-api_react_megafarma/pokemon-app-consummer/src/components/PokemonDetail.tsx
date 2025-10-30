import React, { useState, useEffect, useCallback } from 'react';
import type { Pokemon, PokemonFormData } from '../types/Pokemon';

interface PokemonDetailProps {
  pokemonId: number;
  onBackToList: () => void;
}

const POKEDEX_API_URL = 'https://pokemon-564990.onrender.com/pokemon';

export const PokemonDetail: React.FC<PokemonDetailProps> = ({ pokemonId, onBackToList }) => {
  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // Estado para o formulário de edição (inicializado com dados do Pokemon)
  const [editData, setEditData] = useState<PokemonFormData | null>(null);

  // Função para buscar um Pokémon por ID (GET: /pokemon/:id)
  const fetchPokemon = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${POKEDEX_API_URL}/${pokemonId}`);

      if (response.status === 404) {
        setError(`Pokémon com ID ${pokemonId} não encontrado (Status 404).`);
        setPokemon(null);
        return;
      }
      
      if (!response.ok) {
        throw new Error(`Erro HTTP ao buscar detalhe: Status ${response.status}`);
      }
      
      const data: Pokemon = await response.json();
      setPokemon(data);
      
      // Inicializa os dados de edição com os dados atuais
      setEditData({
        nome: data.nome,
        altura: data.altura.toString(),
        peso: data.peso.toString(),
        categoria: data.categoria,
        dataDaCaptura: data.dataDaCaptura,
      });

    } catch (err) {
      console.error(err);
      setError(`Falha ao buscar detalhe: ${(err as Error).message}`);
    } finally {
      setLoading(false);
    }
  }, [pokemonId]);

  useEffect(() => {
    fetchPokemon();
  }, [fetchPokemon]);

  // Tratador para o botão de exclusão (DELETE)
  const handleDelete = async () => {
    if (!pokemon) return;
    if (!window.confirm(`Tem certeza que deseja APAGAR o Pokémon ${pokemon.nome} (ID: ${pokemon.codigo})?`)) {
        return;
    }

    try {
        const response = await fetch(`${POKEDEX_API_URL}/${pokemonId}`, {
            method: 'DELETE',
        });

        if (response.status === 204) {
            alert(`Pokémon ${pokemon.nome} excluído com sucesso!`);
            onBackToList(); // Volta para a lista
        } else if (response.status === 404) {
            alert(`Pokémon não encontrado para exclusão (Status 404).`);
        } else {
            throw new Error(`Erro ao deletar: Status ${response.status}`);
        }

    } catch (err) {
        alert(`Erro ao executar DELETE: ${(err as Error).message}`);
    }
  };

  // Tratador para o botão de atualização (PUT)
  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editData || !pokemon) return;
    
    // Validação Front-end (mínima)
    if (parseFloat(editData.altura) <= 0 || parseFloat(editData.peso) <= 0) {
        alert("Altura e Peso devem ser positivos para atualização.");
        return;
    }

    const payload = {
      nome: editData.nome,
      altura: parseFloat(editData.altura),
      peso: parseFloat(editData.peso),
      categoria: editData.categoria,
      dataDaCaptura: editData.dataDaCaptura,
    };

    try {
        const response = await fetch(`${POKEDEX_API_URL}/${pokemonId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        if (response.status === 201) {
            alert(`Pokémon ${pokemon.nome} atualizado com sucesso!`);
            fetchPokemon(); // Recarrega os dados atualizados
        } else if (response.status === 400) {
             // O Back-end retornou erro de validação na PUT
            const errRes = await response.json();
            alert(`Erro de Validação na PUT (400): ${errRes.message || 'Dados inválidos fornecidos.'}`);
        } else {
            throw new Error(`Erro ao atualizar: Status ${response.status}`);
        }

    } catch (err) {
        alert(`Erro ao executar PUT: ${(err as Error).message}`);
    }
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditData(prev => prev ? ({ ...prev, [name]: value }) : null);
  };

  if (loading) return <div>Carregando detalhes do Pokémon ID: {pokemonId}...</div>;
  if (error) return <div style={{color: 'red'}}>{error}</div>;
  if (!pokemon || !editData) return <div>Dados do Pokémon não carregados.</div>;

  return (
    <div style={{ border: '2px solid #007bff', padding: '20px', borderRadius: '8px' }}>
      <h2>Detalhes do Pokémon: {pokemon.nome}</h2>
      <p><strong>ID:</strong> {pokemon.codigo}</p>
      <p><strong>Categoria:</strong> {pokemon.categoria}</p>
      <p><strong>Altura:</strong> {pokemon.altura}</p>
      <p><strong>Peso:</strong> {pokemon.peso}</p>
      <p><strong>Data de Captura:</strong> {pokemon.dataDaCaptura}</p>
      
      <hr />
      
      <h3>Atualizar Informações (PUT)</h3>
      <form onSubmit={handleUpdate} style={{ marginBottom: '20px' }}>
        <label>Nome: <input type="text" name="nome" value={editData.nome} onChange={handleEditChange} required /></label><br/>
        <label>Altura (m): <input type="number" step="0.1" name="altura" value={editData.altura} onChange={handleEditChange} required /></label><br/>
        <label>Peso (kg): <input type="number" step="0.1" name="peso" value={editData.peso} onChange={handleEditChange} required /></label><br/>
        <label>Categoria: <input type="text" name="categoria" value={editData.categoria} onChange={handleEditChange} required /></label><br/>
        <label>Data Captura: <input type="date" name="dataDaCaptura" value={editData.dataDaCaptura} onChange={handleEditChange} required /></label><br/>
        <button type="submit" style={{backgroundColor: '#ffc107', color: 'black'}}>Atualizar (PUT)</button>
      </form>

      <h3>Ações</h3>
      <button onClick={handleDelete} style={{backgroundColor: '#dc3545', color: 'white'}}>Excluir (DELETE)</button>
      <button onClick={onBackToList} style={{marginLeft: '10px'}}>Voltar para a Lista</button>
    </div>
  );
};
