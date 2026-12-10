import { Component, inject, OnInit, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { CriptografiaService } from '../../services/criptografia.service';

interface UsuarioAutenticado {
  nome?: string;
  email?: string;
}

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-navbar',
  templateUrl: './navbar.html',
})
export class Navbar implements OnInit {
  private readonly router = inject(Router);
  private readonly criptografia = inject(CriptografiaService);
  private readonly rotasComMenu = [
    '/dashboard',
    '/criar-contato',
    '/criar-tarefa',
    '/consultar-contatos',
    '/consultar-tarefas'
  ];

  readonly visivel = signal(this.rotasComMenu.includes(this.router.url));
  readonly nomeUsuario = signal('Usuário');

  ngOnInit() {
    this.router.events
      .pipe(filter((evento): evento is NavigationEnd => evento instanceof NavigationEnd))
      .subscribe((evento) => {
        this.visivel.set(this.rotasComMenu.includes(evento.urlAfterRedirects));
      });

    const sessao = sessionStorage.getItem('usuario');
    if (!sessao) {
      return;
    }

    this.criptografia.decriptar<UsuarioAutenticado>(sessao)
      .then((usuario) => {
        this.nomeUsuario.set(usuario.nome?.trim() || usuario.email?.trim() || 'Usuário');
      })
      .catch((erro: unknown) => {
        console.error('Não foi possível carregar os dados do usuário autenticado.', erro);
      });
  }

  logout() {
    // Remove os dados do usuário autenticado da sessão
    sessionStorage.removeItem('usuario');
    // replaceUrl substitui a entrada atual do histórico: o botão "voltar"
    // não retorna à página protegida e, se o usuário voltar a uma rota
    // protegida anterior, o authGuard a bloqueia (não há mais sessão).
    this.nomeUsuario.set('Usuário');
    this.router.navigateByUrl('/autenticar-usuario', { replaceUrl: true });
  }
}
