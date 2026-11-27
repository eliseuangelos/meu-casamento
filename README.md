# The Wedding Experience — José & Maria (demonstração)

Convite digital estático: React, TypeScript, Vite, Tailwind e Motion. Código, mídia, hospedagem e publicação ficam no GitHub (Pages + Actions). Sem backend, sem banco, sem serviços externos; as fontes vêm do pacote npm (`@fontsource`).

## Rodar
```
npm install
npm run dev      # convite em /  e gerador em /gerador/
npm run build    # gera dist/
```

## Personalizar
- Edite apenas `src/config/wedding.ts` (nomes, data, locais, programação, história, traje, vídeo, presentes, perguntas, WhatsApp, seções ligadas/desligadas).
- Troque os arquivos de `public/images` (nomes e prompts em `ASSETS-PROMPTS.md`). Sem imagem, o site mostra um placeholder.
- Atualize `<title>` e as metatags em `index.html`. Para o og:image, use o endereço completo da imagem publicada.
- Caminhos de mídia sem "/" inicial, para funcionar em `usuario.github.io/repositorio/`.

## Vídeo
Coloque o arquivo em `public/videos/video-convite.mp4` e o poster em `public/images/video-poster.webp`. `video.enabled: false` remove a seção sem deixar espaço.
```
ffmpeg -i original.mp4 -vf "scale=-2:720" -c:v libx264 -crf 28 -preset slow -c:a aac -b:a 96k -movflags +faststart public/videos/video-convite.mp4
```
Meta: até uns 25 MB (o site publicado no Pages deve ter no máximo 1 GB).

## Confirmação pelo WhatsApp
`whatsapp.number`: código do país + DDD + número, só dígitos. Os botões abrem o WhatsApp com a mensagem pronta (nome do convidado incluído quando o link tem `?para=`). O site não grava nada: a confirmação só vale depois que o convidado envia a mensagem.

## Gerador de links e QR Codes
Abra `/gerador/`, digite os nomes (um por linha) ou importe um CSV. Cada convidado recebe `?para=Nome&ref=CODIGO`, com QR Code em PNG/SVG, cópia do link, exportação CSV e impressão de cartões. Tudo local no navegador. A página não tem senha e `noindex` não é segurança: nunca use dados privados.

## Publicar no GitHub Pages
1. Envie o projeto para a branch `main`.
2. Em Settings > Pages, escolha Source: GitHub Actions.
3. O workflow `.github/workflows/deploy.yml` publica a cada push.
Depois do primeiro `npm install`, commite o `package-lock.json` e troque `npm install` por `npm ci` no workflow.

## Outro casamento
Duplique o repositório, edite `wedding.ts`, substitua `public/` e o número do WhatsApp, e publique.

## Checklist de lançamento
- [ ] `npm run build` sem erros
- [ ] Abrir o convite no celular, com e sem `?para=`
- [ ] Testar os dois botões do WhatsApp, Maps, Waze e agenda
- [ ] Vídeo toca no celular; fotos substituídas; og:image com endereço completo
- [ ] Gerar os QR Codes com o endereço final e conferir um por um
