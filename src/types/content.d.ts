// ARQUIVO: src/types/content.d.ts

export interface MediaItem {
  id: number;
  tmdb_id?: number;
  // Suporte a variações de nomes vindos de diferentes backends
  title?: string;
  name?: string;
  titulo?: string;
  
  // Normalização de tipo
  media_type?: 'movie' | 'tv' | 'person';
  type?: string; // fallback
  
  // Imagens e Slugs
  poster_path?: string;
  poster?: string;
  capa?: string;
  slug?: string;
  
  // Datas
  release_date?: string;
  first_air_date?: string;
  data_lancamento?: string;
  
  // Dados de Progresso / Continue Watching
  season?: number;
  episode?: number;
  watched_at?: string;
  progress_percent?: number;
  
  // Detalhes
  runtime?: number;
  duracao?: number;
}
