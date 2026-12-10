import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { environment } from '../../../../environments/environment';

@Component({
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  selector: 'app-criar-tarefa',
  styleUrl: './criar-tarefa.css',
  templateUrl: './criar-tarefa.html',
})
export class CriarTarefa {

  //injeção de dependência do HttpClient
  private http = inject(HttpClient);

  //Opções aceitas pela API
  categorias = [
    { valor : 'ESTUDO', descricao : 'Estudo' },
    { valor : 'TRABALHO', descricao : 'Trabalho' },
    { valor : 'SAUDE', descricao : 'Saúde' },
    { valor : 'LAZER', descricao : 'Lazer' },
    { valor : 'FAMILIA', descricao : 'Família' },
    { valor : 'OUTROS', descricao : 'Outros' }
  ];

  prioridades = [
    { valor : 'ALTA', descricao : 'Alta' },
    { valor : 'MEDIA', descricao : 'Média' },
    { valor : 'BAIXA', descricao : 'Baixa' }
  ];

  //Mensagens
  mensagemSucesso = signal('');
  mensagemErro = signal('');

  //Controle de envio (evita cliques duplicados)
  enviando = signal(false);

  //Formulário de cadastro de tarefa
  formTarefa = new FormGroup({
    nome : new FormControl('', [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(150)
    ]),
    data : new FormControl('', [
      Validators.required
    ]),
    hora : new FormControl('', [
      Validators.required,
      Validators.pattern(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/)
    ]),
    categoria : new FormControl('', [
      Validators.required
    ]),
    prioridade : new FormControl('', [
      Validators.required
    ]),
    finalizado : new FormControl(false, { nonNullable : true })
  });

  //Função para cadastrar a tarefa
  cadastrarTarefa() {
    //Exibe as mensagens de validação caso o formulário esteja inválido
    if (this.formTarefa.invalid) {
      this.formTarefa.markAllAsTouched();
      return;
    }

    this.mensagemSucesso.set('');
    this.mensagemErro.set('');
    this.enviando.set(true);

    const valores = this.formTarefa.getRawValue();

    //Dados no formato esperado pela API
    const tarefa = {
      categoria : valores.categoria,
      data : valores.data, //yyyy-MM-dd (formato do input date)
      finalizado : valores.finalizado,
      hora : this.formatarHora(valores.hora ?? ''), //HH:mm:ss
      nome : valores.nome?.trim(),
      prioridade : valores.prioridade
    };

    //Chamando a API para cadastrar a tarefa
    this.http.post<any>(environment.apiAgenda + '/tarefa', tarefa)
      .subscribe({
        next : () => { //Resposta de sucesso da API
          this.mensagemSucesso.set(`Tarefa "${tarefa.nome}" cadastrada com sucesso!`);
          this.formTarefa.reset({ finalizado : false });
          this.enviando.set(false);
        },
        error : (e) => { //Resposta de erro da API
          this.mensagemErro.set(e.error?.erro || 'Não foi possível cadastrar a tarefa. Tente novamente.');
          this.enviando.set(false);
        }
      });
  }

  //O input time retorna "HH:mm"; a API espera "HH:mm:ss"
  private formatarHora(hora: string): string {
    return hora.length === 5 ? `${hora}:00` : hora;
  }
}
