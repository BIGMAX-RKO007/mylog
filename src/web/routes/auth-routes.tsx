import { Hono } from 'hono';
import { setCookie, deleteCookie, getCookie } from 'hono/cookie';
import { AppContext } from '../../core/types';
import { createMasterSessionToken } from '../middleware/edge-auth-guard';

export const authRoutes = new Hono<AppContext>();

/**
 * 1. 极客暗门解锁接口 (可通过搜索框指令或直接调用激活)
 */
authRoutes.post('/api/unlock', async (c) => {
  const body = await c.req.parseBody<{ key?: string }>();
  const key = (body.key || '').trim();
  const masterKey = c.env.MASTER_KEY || 'mylog-master-key';

  if (!key || key !== masterKey) {
    if (c.req.header('HX-Request')) {
      return c.html(
        `<div class="unlock-error-text" style="color: #ef4444; font-size: 0.85rem; padding: 0.5rem; background: rgba(239, 68, 68, 0.1); border-radius: 8px; border: 1px solid rgba(239, 68, 68, 0.2); margin-top: 0.5rem; text-align: center;">❌ 密钥不匹配，请核对后重试</div>`
      );
    }
    return c.redirect('/');
  }

  const token = await createMasterSessionToken(masterKey);
  const isProd = c.req.url.startsWith('https://');

  setCookie(c, 'mylog_master_session', token, {
    path: '/',
    httpOnly: true,
    secure: isProd,
    sameSite: 'Lax',
    // 随走随锁：不设 maxAge，作为浏览器会话级 Session Cookie（关闭浏览器时自动销毁）
  });

  if (c.req.header('HX-Request')) {
    c.header('HX-Refresh', 'true');
    return c.text('Unlocked');
  }

  return c.redirect('/');
});

/**
 * 2. 锁定/退出个人网盘模式 (重回只读伪装)
 */
const handleLock = async (c: any) => {
  deleteCookie(c, 'mylog_master_session', { path: '/' });
  deleteCookie(c, 'mylog_session', { path: '/' });

  if (c.req.header('HX-Request')) {
    c.header('HX-Refresh', 'true');
    return c.text('Locked');
  }

  return c.redirect('/');
};

authRoutes.get('/logout', handleLock);
authRoutes.post('/api/lock', handleLock);

/**
 * 3. 访问 /login, /unlock, /register 时，直接静默导向主页
 */
authRoutes.get('/login', (c) => c.redirect('/'));
authRoutes.get('/unlock', (c) => c.redirect('/'));
authRoutes.get('/register', (c) => c.redirect('/'));
