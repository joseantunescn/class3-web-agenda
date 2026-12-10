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
  selector: 'app-criar-contato',
  styleUrl: './criar-contato.css',
  templateUrl: './criar-contato.html',
})
export class CriarContato {

  //injeção de dependência do HttpClient
  private http = inject(HttpClient);

  //Mensagens
  mensagemSucesso = signal('');
  mensagemErro = signal('');

  //Controle de envio (evita cliques duplicados)
  enviando = signal(false);

  //Formulário de cadastro de contato
  formContato = new FormGroup({
    nome : new FormControl('', [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(100)
    ]),
    email : new FormControl('', [
      Validators.required,
      Validators.email,
      Validators.maxLength(100)
    ])
  });

  //Função para cadastrar o contato
  cadastrarContato() {
    //Exibe as mensagens de validação caso o formulário esteja inválido
    if (this.formContato.invalid) {
      this.formContato.markAllAsTouched();
      return;
    }

    this.mensagemSucesso.set('');
    this.mensagemErro.set('');
    this.enviando.set(true);

    //Dados no formato esperado pela API
    const contato = {
      nome : this.formContato.value.nome?.trim(),
      email : this.formContato.value.email?.trim()
    };

    //Chamando a API para cadastrar o contato
    this.http.post<any>(environment.apiAgenda + '/contato', contato)
      .subscribe({
        next : () => { //Resposta de sucesso da API
          this.mensagemSucesso.set(`Contato "${contato.nome}" cadastrado com sucesso!`);
          this.formContato.reset();
          this.enviando.set(false);
        },
        error : (e) => { //Resposta de erro da API
          this.mensagemErro.set(e.error?.erro || 'Não foi possível cadastrar o contato. Tente novamente.');
          this.enviando.set(false);
        }
      });
  }
}
