/* eslint-disable @typescript-eslint/no-explicit-any */
// ARQUIVO: c:\Users\rafae\cineveodesktop\electron\database.ts
import mysql from 'mysql2/promise';
import crypto from 'crypto';

// ==========================================================
// CONFIGURAÇÃO DO BANCO DE DADOS
// ==========================================================

const dbConfig: mysql.PoolOptions = {
  host: 'my.secure-cp.top',
  user: 'awsqzwdq_cineveok',
  password: '986307236Mm',
  database: 'awsqzwdq_cineveok',
  charset: 'utf8mb4',
  connectTimeout: 10000, // Aumentado para 10s para conexões remotas
  waitForConnections: true,
  connectionLimit: 5,
  queueLimit: 0,
  namedPlaceholders: true,
  decimalNumbers: true,
};

export const IMGBB_API_KEY = '497da48eaf4aaa87f1f0b659ed76a605';

// Criação do Pool de Conexões
export const pool = mysql.createPool(dbConfig);

// Interface para tipagem do usuário retornado
export interface UserSession {
  user_id: number;
  username: string;
  full_name: string;
  profile_pic_url: string;
  is_vip?: boolean;
  role?: string;
}

/**
 * Lógica de "Remember Me" (Cookies)
 */
export async function verifyRememberMe(rememberMeCookie: string): Promise<UserSession | null> {
  try {
    const parts = rememberMeCookie.split(':');
    if (parts.length !== 2) return null;

    const [selector, token] = parts;
    if (!selector || !token) return null;

    const [tokens] = await pool.execute<mysql.RowDataPacket[]>(
      'SELECT * FROM auth_tokens WHERE selector = ? AND expires_at > NOW()',
      [selector]
    );

    if (tokens.length === 0) return null;
    const authToken = tokens[0];

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const dbHashBuffer = Buffer.from(authToken.token_hash);
    const inputHashBuffer = Buffer.from(hashedToken);

    if (dbHashBuffer.length === inputHashBuffer.length && 
        crypto.timingSafeEqual(dbHashBuffer, inputHashBuffer)) {
      
      const [users] = await pool.execute<mysql.RowDataPacket[]>(
        'SELECT * FROM users WHERE id = ?',
        [authToken.user_id]
      );

      if (users.length > 0) {
        const user = users[0];
        return {
          user_id: user.id,
          username: user.username,
          full_name: user.full_name,
          profile_pic_url: user.profile_pic_url
        };
      }
    }
  } catch (error) {
    console.error('Erro ao verificar autenticação no banco de dados:', error);
  }
  
  return null;
}

/**
 * Login via Token do Painel (Cineveo)
 */
export async function loginWithAppToken(token: string): Promise<UserSession | null> {
  // Removido o try/catch interno para que o erro de conexão suba para o main.ts
  // e possa ser exibido para o usuário (ex: "Connection timed out")
  
  const [rows] = await pool.execute<mysql.RowDataPacket[]>(
    "SELECT id, name, username, email, role, profile_pic_url, banner_url, created_at, vip_expiration FROM users WHERE app_token = ?",
    [token]
  );

  if (rows.length > 0) {
    const user = rows[0];
    let isVip = false;

    if (user.role === 'admin') {
      isVip = true;
    } else if (user.vip_expiration) {
      const exp = new Date(user.vip_expiration);
      const now = new Date();
      if (exp > now) {
        isVip = true;
      }
    }

    return {
      user_id: user.id,
      username: user.username,
      full_name: user.name || user.username,
      profile_pic_url: user.profile_pic_url || 'https://i.ibb.co/jPkXJ09b/user-defaut.jpg',
      is_vip: isVip,
      role: user.role
    };
  }
  
  return null; // Token não encontrado
}

export async function testDbConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Conexão com o banco de dados estabelecida com sucesso.');
    connection.release();
    return true;
  } catch (error: any) {
    console.error('❌ Erro fatal na conexão com o banco de dados:', error.message);
    return false;
  }
}


