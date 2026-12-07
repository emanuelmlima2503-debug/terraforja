# terraforja
sandbox multiplayer game

## Publicação no GitHub Pages

O portal, o modo solo no navegador e os instaladores estão na pasta `docs`.

No GitHub, selecione **Settings → Pages → Deploy from a branch** e use a branch `main` com a pasta `/docs`. O endereço publicado aparece em **Settings → Pages**.

## Contas e multiplayer

O GitHub Pages hospeda arquivos estáticos. Para ativar contas e salas, hospede o conteúdo de `docs/downloads/Terraforja-Servidor.zip` em um servidor Node.js com armazenamento persistente. Configure o endereço HTTPS desse servidor em `docs/index.html`:

```html
<meta name="terraforja-online" content="https://seu-servidor.exemplo/">
```

O botão de multiplayer abrirá o servidor. As contas, as sessões e os mundos ficarão no servidor configurado. Não adicione senhas, tokens ou o banco de dados ao GitHub.

## Terraforja 2.1

O aplicativo Windows ganhou janela própria com WebView2. O APK inclui joystick, controles por toque e inventário móvel. Para acessar contas, partidas na nuvem e administração, use o endereço HTTPS do seu servidor Terraforja no menu Conta. O pacote para hospedar o servidor está em Downloads.
