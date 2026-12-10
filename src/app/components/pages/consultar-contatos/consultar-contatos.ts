import { HttpClient, HttpParams } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { environment } from '../../../../environments/environment';

//Modelo de um contato retornado pela API
interface Contato {
  id: number;
  nome: string;
  email: string;
}

//Modelo da página retornada pela API (paginação do Spring)
interface PaginaContatos {
  content: Contato[];
  empty: boolean;
  first: boolean;
  last: boolean;
  number: number;
  numberOfElements: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

@Component({
  imports: [],
  selector: 'app-consultar-contatos',
  styleUrl: './consultar-contatos.css',
  templateUrl: './consultar-contatos.html',
})
export class ConsultarContatos implements OnInit {

  //injeção de dependência do HttpClient
  private http = inject(HttpClient);

  //Quantidade de contatos por página
  readonly tamanho = 20;

  //Dados da consulta
  contatos = signal<Contato[]>([]);
  paginaAtual = signal(0);
  totalPaginas = signal(0);
  totalElementos = signal(0);
  primeiraPagina = signal(true);
  ultimaPagina = signal(true);

  //Estado da tela
  carregando = signal(false);
  mensagemErro = signal('');

  //Intervalo de registros exibidos (ex.: 21 a 40 de 53)
  inicioIntervalo = computed(() =>
    this.contatos().length ? this.paginaAtual() * this.tamanho + 1 : 0
  );
  fimIntervalo = computed(() =>
    this.paginaAtual() * this.tamanho + this.contatos().length
  );

  //Números das páginas exibidos na paginação (no máximo 5 ao redor da atual)
  paginas = computed(() => {
    const total = this.totalPaginas();
    const atual = this.paginaAtual();
    const inicio = Math.max(0, Math.min(atual - 2, total - 5));
    const fim = Math.min(total, inicio + 5);
    return Array.from({ length: fim - inicio }, (_, i) => inicio + i);
  });

  //Ao abrir a página, consulta a primeira página de contatos
  ngOnInit() {
    this.consultarContatos(0);
  }

  //Função para consultar os contatos na API
  consultarContatos(pagina: number) {
    if (pagina < 0 || (this.totalPaginas() > 0 && pagina >= this.totalPaginas())) {
      return;
    }

    this.carregando.set(true);
    this.mensagemErro.set('');

    const params = new HttpParams()
      .set('pagina', pagina)
      .set('tamanho', this.tamanho);

    //Chamando a API para consultar os contatos
    this.http.get<PaginaContatos>(environment.apiAgenda + '/contato', { params })
      .subscribe({
        next : (data) => { //Resposta de sucesso da API
          this.contatos.set(data.content ?? []);
          this.paginaAtual.set(data.number);
          this.totalPaginas.set(data.totalPages);
          this.totalElementos.set(data.totalElements);
          this.primeiraPagina.set(data.first);
          this.ultimaPagina.set(data.last);
          this.carregando.set(false);
        },
        error : (e) => { //Resposta de erro da API
          this.mensagemErro.set(e.error?.erro || 'Não foi possível consultar os contatos. Tente novamente.');
          this.carregando.set(false);
        }
      });
  }
}
