import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { environment } from '../../../../environments/environment';

@Component({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule
  ],
  selector: 'app-criar-usuario',
  styleUrl: './criar-usuario.css',
  templateUrl: './criar-usuario.html',
})
export class CriarUsuario {
  private http = inject(HttpClient);

  mensagemErro = signal('');
  mensagemSucesso = signal('');
  enviando = signal(false);

  formCriar = new FormGroup({
    nome: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email]
    }),
    senha: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.pattern(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
      ]
    })
  });

  criarUsuario() {
    if (this.formCriar.invalid) {
      this.formCriar.markAllAsTouched();
      return;
    }

    this.mensagemErro.set('');
    this.mensagemSucesso.set('');
    this.enviando.set(true);

    this.http.post<unknown>(environment.apiAutenticacao + '/criar', this.formCriar.getRawValue())
      .subscribe({
        next: () => {
          this.mensagemSucesso.set('Conta criada com sucesso. Você já pode entrar.');
          this.formCriar.reset();
          this.enviando.set(false);
        },
        error: (e) => {
          this.mensagemErro.set(e.error?.erro || 'Não foi possível criar sua conta. Tente novamente.');
          this.enviando.set(false);
        }
      });
  }
}
