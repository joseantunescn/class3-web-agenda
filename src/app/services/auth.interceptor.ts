import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, from, map, of, switchMap } from 'rxjs';
import { environment } from '../../environments/environment';
import { CriptografiaService } from './criptografia.service';

// Dados mínimos esperados do usuário gravado na session storage
interface UsuarioSessao {
  accessToken?: string;
}

// Chave utilizada na session storage
const CHAVE_SESSAO = 'usuario';

// Interceptor: adiciona o token JWT nas requisições enviadas para a API Agenda
export const authInterceptor: HttpInterceptorFn = (req, next) => {

  // 1. Verificar se a requisição é para a API Agenda
  //    (ignora caso o endereço não esteja configurado no environment)
  const apiAgenda = environment.apiAgenda;
  if (!apiAgenda || !req.url.startsWith(apiAgenda)) {
    return next(req);
  }

  // 2. Ler os dados do usuário na session storage
  const sessao = sessionStorage.getItem(CHAVE_SESSAO);
  if (!sessao) {
    return next(req);
  }

  const criptografia = inject(CriptografiaService);

  // 3. Descriptografar, extrair o JSON e obter o accessToken
  return from(criptografia.decriptar<UsuarioSessao>(sessao)).pipe(
    map((usuario) => usuario?.accessToken),
    catchError(() => of(undefined)), // dados inválidos: segue sem token
    switchMap((token) => {
      if (!token) {
        return next(req);
      }

      // 4. Enviar o token no cabeçalho Authorization (Bearer)
      const requisicao = req.clone({
        setHeaders: { Authorization: `Bearer ${token}` }
      });

      return next(requisicao);
    })
  );
};
