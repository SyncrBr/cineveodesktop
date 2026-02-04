// ARQUIVO: src/shared/types/views.types.ts
export interface ViewRecordRequest {
  tmdb_id: number;
  type: 'movie' | 'tv' | 'filme' | 'serie' | 'series';
}

export interface TopContentItem {
  id_tmdb: number;
  titulo: string;
  poster: string;
  slug: string;
  vote_average: number;
  data_lancamento: string;
  tipo: string;
  total_views: number;
  is_new: boolean; // Para identificar se é conteúdo novo (fallback) ou em alta
}

export interface TopContentResponse {
  status: 'success' | 'error';
  data: TopContentItem[];
  error?: string;
}
