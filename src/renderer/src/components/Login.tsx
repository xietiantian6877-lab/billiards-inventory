import { useState } from 'react';

import { auth, signInWithEmailAndPassword } from '../lib/firebase';
import { Button } from './ui/Button';
import { Input } from './ui/Input';

interface LoginProps {
  onLocalAdmin: () => void;
}

export function Login({ onLocalAdmin }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (email === 'admin@local' && password === 'admin123') {
        onLocalAdmin();
        return;
      }

      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      setError(err.message || '登录失败，请检查用户名和密码');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-md space-y-8 border border-border-main bg-white p-8 shadow-sm">
        <div>
          <h2 className="text-center text-3xl font-extrabold text-gray-900">登录台球库存管理系统</h2>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div>
            <Input
              type="email"
              placeholder="邮箱"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <Input
              type="password"
              placeholder="密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <Button type="submit" variant="primary" className="w-full" disabled={loading}>
            {loading ? '登录中...' : '登录'}
          </Button>
          <p className="mt-2 text-xs text-text-muted">
            如果 Firebase 登录未启用，请使用本地管理员账号:
            {' '}
            <strong>admin@local / admin123</strong>
          </p>
        </form>
      </div>
    </div>
  );
}
