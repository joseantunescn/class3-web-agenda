import { HttpClient, HttpParams } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { environment } from '../../../../environments/environment';

//Modelo de uma tarefa retornada pela API
interface Tarefa {
  id: number;
  nome: string;
  data: string; //yyyy-MM-dd
  hora: string; //HH:mm:ss
  categoria: string;
  prioridade: string;
  finalizado: boolean;
}

//Modelo da página retornada pela API (paginação do Spring)
interface PaginaTarefas {
  content: Tarefa[];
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
  selector: 'app-consultar-tarefas',
  styleUrl: './consultar-tarefas.css',
  templateUrl: './consultar-tarefas.html',
})
export class ConsultarTarefas implements OnInit {

  //injeção de dependência do HttpClient
  private http = inject(HttpClient);

  //Quantidade de tarefas por página
  readonly tamanho = 20;

  //Descrições exibidas na tela para os valores da API
  private readonly categorias: Record<string, string> = {
    ESTUDO : 'Estudo',
    TRABALHO : 'Trabalho',
    SAUDE : 'Saúde',
    LAZER : 'Lazer',
    FAMILIA : 'Família',
    OUTROS : 'Outros'
  };

  private readonly prioridades: Record<string, { descricao: string; classe: string }> = {
    ALTA : { descricao : 'Alta', classe : 'bg-red-400/10 text-red-200' },
    MEDIA : { descricao : 'Média', classe : 'bg-amber-400/10 text-amber-200' },
    BAIXA : { descricao : 'Baixa', classe : 'bg-emerald-400/10 text-emerald-200' }
  };

  //Dados da consulta
  tarefas = signal<Tarefa[]>([]);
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
    this.tarefas().length ? this.paginaAtual() * this.tamanho + 1 : 0
  );
  fimIntervalo = computed(() =>
    this.paginaAtual() * this.tamanho + this.tarefas().length
  );

  //Números das páginas exibidos na paginação (no máximo 5 ao redor da atual)
  paginas = computed(() => {
    const total = this.totalPaginas();
    const atual = this.paginaAtual();
    const inicio = Math.max(0, Math.min(atual - 2, total - 5));
    const fim = Math.min(total, inicio + 5);
    return Array.from({ length: fim - inicio }, (_, i) => inicio + i);
  });

  //Ao abrir a página, consulta a primeira página de tarefas
  ngOnInit() {
    this.consultarTarefas(0);
  }

  //Função para consultar as tarefas na API
  consultarTarefas(pagina: number) {
    if (pagina < 0 || (this.totalPaginas() > 0 && pagina >= this.totalPaginas())) {
      return;
    }

    this.carregando.set(true);
    this.mensagemErro.set('');

    const params = new HttpParams()
      .set('pagina', pagina)
      .set('tamanho', this.tamanho);

    //Chamando a API para consultar as tarefas
    this.http.get<PaginaTarefas>(environment.apiAgenda + '/tarefa', { params })
      .subscribe({
        next : (data) => { //Resposta de sucesso da API
          this.tarefas.set(data.content ?? []);
          this.paginaAtual.set(data.number);
          this.totalPaginas.set(data.totalPages);
          this.totalElementos.set(data.totalElements);
          this.primeiraPagina.set(data.first);
          this.ultimaPagina.set(data.last);
          this.carregando.set(false);
        },
        error : (e) => { //Resposta de erro da API
          this.mensagemErro.set(e.error?.erro || 'Não foi possível consultar as tarefas. Tente novamente.');
          this.carregando.set(false);
        }
      });
  }

  //"2026-12-10" -> "10/12/2026" (sem conversão de fuso horário)
  formatarData(data: string): string {
    const [ano, mes, dia] = (data ?? '').split('-');
    return ano && mes && dia ? `${dia}/${mes}/${ano}` : data;
  }

  //"09:00:00" -> "09:00"
  formatarHora(hora: string): string {
    return (hora ?? '').slice(0, 5);
  }

  descricaoCategoria(categoria: string): string {
    return this.categorias[categoria] ?? categoria;
  }

  descricaoPrioridade(prioridade: string): string {
    return this.prioridades[prioridade]?.descricao ?? prioridade;
  }

  classePrioridade(prioridade: string): string {
    return this.prioridades[prioridade]?.classe ?? 'bg-slate-400/10 text-slate-200';
  }
}
