# Auto-Ribas

Aplicação web responsiva e instalável para orçamentos automotivos.

## Executar

Na pasta do projeto, rode `python3 -m http.server 8000 --bind 127.0.0.1` e acesse http://localhost:8000. Não há dependências de produção nem etapa de compilação.

Para instalar no celular, hospede os arquivos estáticos em HTTPS. No Android use a opção de instalação do Chrome. No iPhone use Compartilhar e Adicionar à Tela de Início no Safari. Aguarde o primeiro carregamento online antes de testar offline. Atualize a versão do cache em sw.js ao publicar alterações.

## Uso e privacidade

Informe cliente, veículo, peças e serviços. Use valores em reais sem separador de milhar. Salve e reabra pelo Histórico. Salvar uma edição atualiza o registro. A impressão permite gerar PDF nos dispositivos compatíveis.

O histórico fica no localStorage do navegador, sem autenticação, sincronização ou backup. Limpar os dados do site apaga os registros. Use dados fictícios para testar.

## Verificação manual

- Lance dois filtros de R$ 30,50, um serviço de R$ 50 e desconto de R$ 11. Confira R$ 100 no resumo e no PDF.
- Tente descontar R$ 112. O formulário deve bloquear o salvamento.
- Salve o exemplo válido, recarregue offline e reabra pelo Histórico.
