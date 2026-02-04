// ARQUIVO: electron/handlers/views.handler.ts
import { ipcMain } from 'electron';
import { pool } from '../database'; // Importando do seu arquivo database.ts existente
import { ViewRecordRequest, TopContentItem } from '../../src/shared/types/views.types';
import { RowDataPacket } from 'mysql2';

export const registerViewsHandlers = () => {
  
  // --- AÇÃO 1: REGISTRAR VISUALIZAÇÃO ---
  ipcMain.handle('views:record', async (_, payload: ViewRecordRequest) => {
    try {
      const { tmdb_id, type: rawType } = payload;
      
      // Normalização de tipo (Lógica do PHP)
      let type = rawType;
      if (rawType === 'movie') type = 'filme';
      if (rawType === 'tv' || rawType === 'series') type = 'serie';

      if (!tmdb_id) throw new Error('ID não fornecido');

      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

      // 1. Limpeza de registros antigos (> 24h)
      try {
        await pool.execute("DELETE FROM daily_views WHERE view_date < DATE_SUB(NOW(), INTERVAL 1 DAY)");
      } catch (_e) {
        // Ignora erro se tabela estiver vazia ou bloqueada, similar ao try/catch vazio do PHP
      }

      // 2. Registrar/Atualizar View
      const sql = `
        INSERT INTO daily_views (tmdb_id, type, view_date, views) 
        VALUES (?, ?, ?, 1) 
        ON DUPLICATE KEY UPDATE views = views + 1
      `;
      
      await pool.execute(sql, [tmdb_id, type, today]);
      
      return { status: 'success', msg: 'Visualização registrada' };

    } catch (error: any) {
      console.error('Erro no handler views:record:', error);
      return { status: 'error', msg: error.message };
    }
  });

  // --- AÇÃO 2: OBTER TOP CONTEÚDO (SIDEBAR) ---
  ipcMain.handle('views:getTop', async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      // Query Principal: Mais vistos do dia
      const sqlTop = `
        SELECT SUM(v.views) as total_views, c.id_tmdb, c.titulo, c.poster, c.slug, c.nota as vote_average, c.data_lancamento, c.tipo
        FROM daily_views v
        INNER JOIN conteudo c ON v.tmdb_id = c.id_tmdb 
        WHERE v.view_date = ?
        GROUP BY c.id_tmdb, c.titulo, c.poster, c.slug, c.nota, c.data_lancamento, c.tipo
        ORDER BY total_views DESC 
        LIMIT 5
      `;

      let [rows] = await pool.query<RowDataPacket[]>(sqlTop, [today]);

      // Fallback: Se não tiver views hoje, pega os últimos adicionados
      let isFallback = false;
      if (!rows || rows.length === 0) {
        isFallback = true;
        const sqlFallback = `
          SELECT 0 as total_views, id_tmdb, titulo, poster, slug, nota as vote_average, data_lancamento, tipo 
          FROM conteudo 
          ORDER BY id DESC 
          LIMIT 5
        `;
        [rows] = await pool.query<RowDataPacket[]>(sqlFallback);
      }

      // Tratamento de Dados (Data Mapping)
      // Removemos a geração de HTML do backend. O backend entrega DADOS, o frontend desenha.
      const formattedData: TopContentItem[] = rows.map((item: any) => {
        let poster = item.poster;
        // Lógica de imagem do PHP
        if (poster && !poster.startsWith('http')) {
          poster = `https://image.tmdb.org/t/p/w92${poster}`;
        } else if (!poster) {
          poster = 'https://via.placeholder.com/92x138?text=CineVEO';
        }

        return {
          id_tmdb: item.id_tmdb,
          titulo: item.titulo,
          poster: poster,
          slug: item.slug,
          vote_average: parseFloat(item.vote_average || '0'),
          data_lancamento: item.data_lancamento,
          tipo: item.tipo,
          total_views: parseInt(item.total_views || '0'),
          is_new: isFallback || parseInt(item.total_views || '0') === 0
        };
      });

      return { status: 'success', data: formattedData };

    } catch (error: any) {
      console.error('Erro no handler views:getTop:', error);
      return { status: 'error', data: [], error: error.message };
    }
  });
};
