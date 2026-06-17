'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function login() {
    setError('');
    if (!email || !password) {
      setError('Informe e-mail e senha.');
      return;
    }
    localStorage.setItem('autoos_session', JSON.stringify({ email, signedAt: new Date().toISOString() }));
    window.location.href = '/painel';
  }

  return (
    <main className="form-page">
      <div className="form-card panel">
        <Link href="/" className="logo"><span className="logo-mark">A</span><span>AutoOS</span></Link>
        <h1 style={{ fontSize: 34, marginBottom: 8 }}>Entrar</h1>
        <p>Acesse o painel da oficina. Em produção, conecte esta tela ao Supabase Auth.</p>
        <div className="form-grid">
          <div className="field">
            <label>E-mail</label>
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="voce@email.com" />
          </div>
          <div className="field">
            <label>Senha</label>
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Sua senha" />
          </div>
          {error ? <div className="alert error">{error}</div> : null}
          <button className="btn primary full" type="button" onClick={login}>Entrar</button>
          <Link className="btn full" href="/cadastro">Assinar agora</Link>
        </div>
      </div>
    </main>
  );
}
