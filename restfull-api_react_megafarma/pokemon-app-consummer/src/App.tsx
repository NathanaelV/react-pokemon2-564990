import { useState } from 'react';
import { PokedexList } from './components/PokedexList';
import { PokemonDetail } from './components/PokemonDetail';

// Define o estado de navegação: 'list' ou 'detail'
type ViewState = {
  view: 'list';
} | {
  view: 'detail';
  id: number;
};

function App() {
  const [viewState, setViewState] = useState<ViewState>({ view: 'list' });

  const handleSelectPokemon = (id: number) => {
    setViewState({ view: 'detail', id: id });
  };

  const handleBackToList = () => {
    setViewState({ view: 'list' });
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <header style={{ marginBottom: '30px', borderBottom: '2px solid #333', paddingBottom: '10px' }}>
        <h1>Pokedex - Nathanael Vieira</h1>
      </header>

      {viewState.view === 'list' ? (
        <PokedexList onSelectPokemon={handleSelectPokemon} />
      ) : (
        <PokemonDetail 
          pokemonId={viewState.id} 
          onBackToList={handleBackToList} 
        />
      )}
    </div>
  );
}

export default App;
