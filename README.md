# Painel do Studio

Aplicativo de acompanhamento. Os arquivos daqui são só a tela: nenhum dado fica neste repositório.
Os dados ficam em um banco com login, que recusa quem não tem acesso.
A chave que aparece em `app.js` é a chave pública do banco, feita para ficar visível, e não abre nada sozinha.

Na pasta `servidor` ficam as funções que rodam fora do aplicativo: `index.ts` (conexão da Luz), `acesso.ts` (primeiro acesso) e `zap.ts` (WhatsApp e IA).
As chaves do WhatsApp e da IA ficam nos segredos do banco, nunca aqui.
