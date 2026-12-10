import { Routes } from '@angular/router';
import { AutenticarUsuario } from './components/pages/autenticar-usuario/autenticar-usuario';
import { CriarUsuario } from './components/pages/criar-usuario/criar-usuario';
import { Dashboard } from './components/pages/dashboard/dashboard';
import { CriarContato } from './components/pages/criar-contato/criar-contato';
import { CriarTarefa } from './components/pages/criar-tarefa/criar-tarefa';
import { ConsultarContatos } from './components/pages/consultar-contatos/consultar-contatos';
import { ConsultarTarefas } from './components/pages/consultar-tarefas/consultar-tarefas';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
    {
        path: 'autenticar-usuario', component: AutenticarUsuario
    },
    {
        path: 'criar-usuario', component: CriarUsuario
    },
    {
        path: 'dashboard', component: Dashboard, canActivate: [authGuard]
    },
    {
        path: 'criar-contato', component: CriarContato, canActivate: [authGuard]
    },
    {
        path: 'criar-tarefa', component: CriarTarefa, canActivate: [authGuard]
    },
    {
        path: 'consultar-contatos', component: ConsultarContatos, canActivate: [authGuard]
    },
    {
        path: 'consultar-tarefas', component: ConsultarTarefas, canActivate: [authGuard]
    },
    {
        path: '', redirectTo: '/autenticar-usuario', pathMatch: 'full'
    }
];
