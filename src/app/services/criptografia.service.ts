import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CriptografiaService {

  // Chave de criptografia definida no environment
  private readonly chave = environment.cryptographyKey;

  // Algoritmo utilizado
  private readonly algoritmo = 'AES-GCM';

  // Importar a chave para a Web Crypto API
  private async obterChave(): Promise<CryptoKey> {

    const bytes = new TextEncoder().encode(this.chave);

    if (bytes.length !== 32) {
      throw new Error('A chave deve possuir 32 bytes.');
    }

    return await crypto.subtle.importKey(
      'raw',
      bytes,
      { name: this.algoritmo },
      false,
      ['encrypt', 'decrypt']
    );
  }

  // Método para criptografar um objeto
  async encriptar(dados: unknown): Promise<string> {

    const chave = await this.obterChave();

    // Gerar um vetor de inicialização aleatório
    const iv = crypto.getRandomValues(new Uint8Array(12));

    // Converter o objeto para JSON e depois para bytes
    const conteudo = new TextEncoder()
      .encode(JSON.stringify(dados));

    // Executar a criptografia
    const resultado = await crypto.subtle.encrypt(
      { name: this.algoritmo, iv },
      chave,
      conteudo
    );

    // Combinar o IV com os dados criptografados
    const bytes = new Uint8Array(12 + resultado.byteLength);

    bytes.set(iv, 0);
    bytes.set(new Uint8Array(resultado), 12);

    // Converter para Base64
    return btoa(
      Array.from(bytes, byte => String.fromCharCode(byte)).join('')
    );
  }

  // Método para descriptografar um objeto
  async decriptar<T>(dados: string): Promise<T> {

    const chave = await this.obterChave();

    // Converter Base64 para bytes
    const bytes = Uint8Array.from(
      atob(dados),
      caractere => caractere.charCodeAt(0)
    );

    // Separar o vetor de inicialização
    const iv = bytes.slice(0, 12);

    // Separar os dados criptografados
    const conteudo = bytes.slice(12);

    // Executar a descriptografia
    const resultado = await crypto.subtle.decrypt(
      { name: this.algoritmo, iv },
      chave,
      conteudo
    );

    // Converter os bytes para JSON e retornar o objeto
    const json = new TextDecoder().decode(resultado);

    return JSON.parse(json) as T;
  }
}