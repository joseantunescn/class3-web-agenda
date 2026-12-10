import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { CriptografiaService } from '../services/criptografia.service';

// Modelo dos dados do usuário autenticado gravados na session storage
export interface UsuarioAutenticado {
  mensagem: string;
  id: string;
  nome: string;
  email: string;
  perfil: string;
  dataHoraAcesso: string;
  dataHoraExpiracao: string;
  accessToken: string;
}

// Chave utilizada na session storage
const CHAVE_SESSAO = 'usuario';

// Guardião de rotas: só permite acesso a usuários com token JWT válido
export const authGuard: CanActivateFn = async (): Promise<boolean | UrlTree> => {
  const router = inject(Router);
  const criptografia = inject(CriptografiaService);

  // Redireciona para a autenticação, limpando qualquer sessão inválida
  const negarAcesso = (): UrlTree => {
    sessionStorage.removeItem(CHAVE_SESSAO);
    return router.createUrlTree(['/autenticar-usuario']);
  };

  // 1. Ler os dados do usuário na session storage
  const sessao = sessionStorage.getItem(CHAVE_SESSAO);
  if (!sessao) {
    return negarAcesso();
  }

  try {
    // 2 e 3. Descriptografar e converter para JSON
    const usuario = await criptografia.decriptar<UsuarioAutenticado>(sessao);

    // 4. Verificar se há um token JWT
    const token = usuario?.accessToken;
    if (!token || !ehJwt(token)) {
      return negarAcesso();
    }

    // 5. Verificar se o token não expirou
    if (tokenExpirado(token)) {
      return negarAcesso();
    }

    return true;
  } catch {
    // Dados corrompidos, adulterados ou chave inválida
    return negarAcesso();
  }
};

// Verifica se o texto possui o formato de um JWT (header.payload.signature)
function ehJwt(token: string): boolean {
  return /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*$/.test(token);
}

// Lê o campo "exp" (em segundos) do payload do JWT e compara com a hora atual
function tokenExpirado(token: string): boolean {
  try {
    const payload = JSON.parse(decodificarBase64Url(token.split('.')[1]));

    if (typeof payload.exp !== 'number') {
      return true; // sem data de expiração, o token não é considerado válido
    }

    return Date.now() >= payload.exp * 1000;
  } catch {
    return true;
  }
}

// Decodifica um trecho Base64URL (utilizado no JWT) para texto UTF-8
function decodificarBase64Url(valor: string): string {
  const base64 = valor.replace(/-/g, '+').replace(/_/g, '/');
  const preenchido = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
  const bytes = Uint8Array.from(atob(preenchido), (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
