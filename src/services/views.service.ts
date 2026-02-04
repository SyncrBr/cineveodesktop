// ARQUIVO: src/services/views.service.ts
import type { TopContentResponse, ViewRecordRequest } from '../shared/types/views.types';

// Interface para tipagem do window.api (pode ser movida para um global.d.ts)
declare global {
  interface Window {
    api: {
      views: {
        record: (payload: ViewRecordRequest) => Promise<{ status: string; msg?: string }>;
        getTop: () => Promise<TopContentResponse>;
      };
    };
  }
}

class ViewsService {
  /**
   * Registra uma visualização no banco local.
   * Deve ser chamado no useEffect da página de detalhes ou player.
   */
  async recordView(tmdbId: number, type: 'movie' | 'tv'): Promise<void> {
    try {
      const payload: ViewRecordRequest = { tmdb_id: tmdbId, type };
      const response = await window.api.views.record(payload);
      
      if (response.status === 'error') {
        console.warn('Backend reportou erro ao registrar view:', response.msg);
      }
    } catch (error) {
      console.error('Erro de comunicação IPC ao registrar view:', error);
    }
  }

  /**
   * Busca o conteúdo em alta para a Sidebar.
   * Retorna os dados brutos para o componente renderizar.
   */
  async getTopContent(): Promise<TopContentResponse> {
    try {
      return await window.api.views.getTop();
    } catch (error) {
      console.error('Erro de comunicação IPC ao buscar top content:', error);
      return { status: 'error', data: [] };
    }
  }
}

export const viewsService = new ViewsService();
