/**
 * Painel institucional exibido no carrossel quando não há
 * banners cadastrados (ou ativos) na planilha.
 */
export function BannerPadrao() {
  return (
    <div className="banner-padrao">
      <img src="/imagens/Logo_SET.png" alt="" className="banner-padrao-logo" />

      <h2 className="banner-padrao-titulo">
        Intranet da Secretaria do Trabalho
      </h2>

      <span className="banner-padrao-linha" />
    </div>
  );
}
