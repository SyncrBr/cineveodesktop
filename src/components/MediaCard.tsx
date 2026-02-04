// ARQUIVO: src/components/MediaCard.tsx
import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { clsx } from "clsx"; // Opcional: ajuda a combinar classes condicionalmente
// import { useWatchlist } from '../hooks/useWatchlist'; // Exemplo de hook futuro

// Configuração da API (Idealmente viria de um arquivo .env: import.meta.env.VITE_TMDB_KEY)
const TMDB_API_KEY = "dc6299fd1adb4e32cf16017eecb33295";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p/w342";

export interface MediaItem {
  id: number;
  tmdb_id?: number;
  title?: string;
  name?: string;
  titulo?: string;
  media_type?: string;
  type?: string;
  poster_path?: string;
  poster?: string;
  capa?: string;
  slug?: string;
  release_date?: string;
  first_air_date?: string;
  data_lancamento?: string;
  season?: number;
  episode?: number;
  watched_at?: string;
  progress_percent?: number;
  runtime?: number;
  duracao?: number;
}

interface MediaCardProps {
  item: MediaItem;
  isWatchlist?: boolean;
  onToggleWatchlist?: (id: number, type: "movie" | "tv") => void;
}

export const MediaCard: React.FC<MediaCardProps> = ({
  item,
  isWatchlist = false,
  onToggleWatchlist,
}) => {
  // --- 1. Normalização de Dados ---
  const id = item.tmdb_id || item.id;
  const rawType = item.media_type || item.type || "movie";
  const type = (
    rawType === "filme" ? "movie" : rawType === "serie" ? "tv" : rawType
  ) as "movie" | "tv";

  const title = item.title || item.titulo || item.name || "Sem Título";
  const posterPath = item.poster_path || item.poster || item.capa;

  // Lógica de Imagem
  const imageUrl = useMemo(() => {
    if (!posterPath) return "https://via.placeholder.com/342x513?text=Sem+Capa";
    return posterPath.startsWith("http")
      ? posterPath
      : `${TMDB_IMAGE_BASE}${posterPath}`;
  }, [posterPath]);

  // Lógica de Ano
  const dateStr =
    item.release_date || item.first_air_date || item.data_lancamento;
  const year = dateStr ? new Date(dateStr).getFullYear() : "";

  // Lógica de "Continue Watching" (CW)
  const isCw = item.season !== undefined && item.episode !== undefined;

  // Lógica de Link (Adaptado para Rotas React)
  const linkTo = useMemo(() => {
    if (isCw) {
      // Ex: /watch/movie/123 ou /watch/tv/123?s=1&e=2
      return `/watch/${type}/${id}?s=${item.season}&e=${item.episode}`;
    }
    return `/details/${type}/${id}`;
  }, [isCw, type, id, item.season, item.episode]);

  // --- 2. Estado Local para Runtime (Lazy Fetch) ---
  const [runtime, setRuntime] = useState<number>(
    item.runtime || item.duracao || 0,
  );

  useEffect(() => {
    // Se não temos runtime e não é um episódio específico, tenta buscar
    if (runtime === 0 && id && !isCw) {
      const fetchRuntime = async () => {
        try {
          const res = await fetch(
            `https://api.themoviedb.org/3/${type}/${id}?api_key=${TMDB_API_KEY}&language=pt-BR`,
          );
          const data = await res.json();

          let time = 0;
          if (type === "movie" && data.runtime) time = data.runtime;
          else if (type === "tv" && data.episode_run_time?.length > 0)
            time = data.episode_run_time[0];

          if (time > 0) setRuntime(time);
        } catch (error) {
          // Falha silenciosa para não quebrar a UI
          console.warn("Erro ao buscar runtime:", error);
        }
      };

      // Usando um timeout simples para simular "lazy" ou IntersectionObserver se preferir
      const timer = setTimeout(fetchRuntime, 1000);
      return () => clearTimeout(timer);
    }
  }, [id, type, runtime, isCw]);

  // --- 3. Handlers ---
  const handleWatchlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onToggleWatchlist) {
      onToggleWatchlist(id, type);
    }
  };

  return (
    <div className="group relative flex-shrink-0 w-[140px] md:w-[170px] aspect-[2/3] transition-transform duration-200 hover:z-10 hover:scale-105">
      <Link
        to={linkTo}
        className="block w-full h-full relative overflow-hidden rounded-lg bg-[#1a1a1a] shadow-lg"
        draggable={false}
      >
        {/* Imagem com Fallback e Lazy Loading */}
        <img
          src={imageUrl}
          alt={title}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover bg-[#222] transition-transform duration-500 group-hover:scale-110"
        />

        {/* Overlay Gradiente */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-90 transition-opacity duration-300 group-hover:opacity-100" />

        {/* Badge de Temporada/Episódio (CW) */}
        {isCw && (
          <div className="absolute top-2 left-2 bg-yellow-600/90 text-black text-[10px] font-bold px-2 py-0.5 rounded shadow-md z-20 backdrop-blur-sm">
            T{item.season} : E{item.episode}
          </div>
        )}

        {/* Barra de Progresso */}
        {(item.progress_percent !== undefined || isCw) && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-700 z-20">
            <div
              className="h-full bg-red-600 transition-all duration-300"
              style={{ width: `${item.progress_percent || 0}%` }}
            />
          </div>
        )}

        {/* Informações do Card */}
        <div className="absolute bottom-0 left-0 w-full p-2.5 flex items-end justify-between z-10 translate-y-1 transition-transform duration-300 group-hover:translate-y-0">
          <div className="w-[75%]">
            <h3 className="text-white text-xs font-bold leading-tight line-clamp-2 drop-shadow-md mb-0.5">
              {title}
            </h3>
            <div className="flex items-center gap-1.5 text-[10px] text-gray-300 group-hover:text-white transition-colors">
              <span>{year}</span>
              {/* Poderia adicionar gênero ou classificação aqui */}
            </div>
          </div>

          {/* Badge de Duração */}
          {runtime > 0 && (
            <div className="flex-shrink-0 text-[9px] font-bold text-gray-200 bg-black/70 px-1.5 py-0.5 rounded border border-white/15">
              {runtime} min
            </div>
          )}
        </div>
      </Link>

      {/* Botão Watchlist */}
      <button
        onClick={handleWatchlistClick}
        className={clsx(
          "absolute top-1.5 right-1.5 w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200 z-20 border",
          isWatchlist
            ? "bg-yellow-500 border-yellow-500 text-black scale-110"
            : "bg-black/60 border-white/20 text-white hover:bg-white hover:text-black hover:scale-110",
        )}
        title={isWatchlist ? "Remover da Lista" : "Adicionar à Lista"}
      >
        {isWatchlist ? (
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={3}
              d="M5 13l4 4L19 7"
            />
          </svg>
        ) : (
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
        )}
      </button>
    </div>
  );
};
