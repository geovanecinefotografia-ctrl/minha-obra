# Minha Obra

Crie um app mobile-first (PWA) em React + TypeScript + Tailwind + shadcn/ui para gestão de uma obra residencial. NÃO ative Lovable Cloud: use um projeto Supabase externo que eu vou conectar.



Fase 1 (apenas base):

1. Auth Supabase (email/senha). Todas as tabelas com RLS por user_id.

2. Tabelas: contatos (id, user_id, tipo [pedreiro|ajudante|fornecedor|outro], nome, segmento, telefone, observacoes, created_at); etapas (id, user_id, nome, orcado numeric, ordem); despesas (id, user_id, data, categoria [mao_de_obra|material|equipamento|outros], descricao, valor, quantidade, unidade, valor_unitario, contato_id, etapa_id, comprovante_url, created_at). Entregue o SQL para eu rodar no SQL Editor do Supabase.

3. Tela Cadastros: lista com busca e filtro por tipo/segmento, formulário de criar/editar/excluir. Cada contato tem botão de WhatsApp (normalizar telefone: só dígitos, prefixo 55 se faltar, abrir https://wa.me/<numero>) e botão de ligar (tel:).

4. Navegação inferior no mobile (Painel, Despesas, Cadastros, Etapas) e sidebar no desktop. Painel e Despesas ficam como placeholder.

5. Visual limpo, botões grandes, pensado para uso com uma mão.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/89c195e8-51c4-462f-a3ec-2460ce5d6711).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
