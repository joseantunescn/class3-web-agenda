import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { environment } from '../../../../environments/environment';
import { CriptografiaService } from '../../../services/criptografia.service';

@Component({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule
  ],
  selector: 'app-autenticar-usuario',
  styleUrl: './autenticar-usuario.css',
  templateUrl: './autenticar-usuario.html',
})
export class AutenticarUsuario {

    //injeção de dependência do HttpClient
    private http = inject(HttpClient);

    //injeção de dependência da classe de criptografia
    private criptografia = inject(CriptografiaService);

    //Mensagens
    mensagemErro = signal('');

    //Formulário de autenticação
    formAutenticar = new FormGroup({
      email : new FormControl('', [
        Validators.required,
        Validators.email
      ]),
      senha : new FormControl('', [
        Validators.required,
        Validators.pattern(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
      ])
    });

    //Função para autenticar o usuário
    autenticarUsuario() {
        //Chamando a API para autenticar o usuário
        this.http.post<any>(environment.apiAutenticacao + '/autenticar', this.formAutenticar.value)
          .subscribe({ //Aguardando a resposta da API
            next : (data) => { //Resposta de sucesso da API

              //Criptografando os dados do usuário autenticado
              this.criptografia.encriptar(data)
                  .then((dadosCriptografados) => {
                        //Salvando os dados do usuário autenticado em uma sessão do navegador
                        sessionStorage.setItem('usuario', dadosCriptografados);
                        //Redirecionando o usuário para a página de dashboard
                        location.href = '/dashboard';
                  });
            },
            error : (e) => { //Resposta de erro da API
              this.mensagemErro.set(e.error.erro);
            }
          });      
    }
}
