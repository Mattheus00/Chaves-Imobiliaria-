# Proposta Técnica e Orçamento Comercial

**Projeto:** Plataforma Imobiliária Digital — **Chaves Imóveis**  
**Cliente:** Chaves Imóveis — Empreendimentos Imobiliários (Conceição do Mato Dentro · MG)  
**Responsável Técnico:** `[SEU NOME / SUA EMPRESA]` · `[SEU CNPJ/CPF]`  
**Data de Emissão:** 27 de novembro de 2026  
**Validade da Proposta:** 15 dias corridos  

---

## 1. Resumo Executivo

Esta proposta apresenta o levantamento técnico e o orçamento comercial referentes ao desenvolvimento, arquitetura, segurança e implantação da plataforma digital completa da **Chaves Imóveis**.

Diferente de templates genéricos ou construtores engessados com mensalidades caras por volume de imóveis, o sistema foi projetado **100% sob medida** em arquitetura moderna de borda (*Edge Computing* na rede global da Cloudflare), combinando:

1. **Portal Imobiliário Público de Alta Performance (SSR + SEO):** vitrine institucional fiel à identidade visual da marca, catálogo com busca avançada, páginas individuais otimizadas para compartilhamento no WhatsApp/redes sociais e indexação automática no Google.
2. **Painel Administrativo Próprio (`/admin`):** gestão autônoma de imóveis, controle instantâneo de disponibilidade/destaque, rascunhos e pipeline inteligente de fotos com compressão automática em WebP.
3. **Custo Operacional de Nuvem Praticamente Zero:** infraestrutura dimensionada para operar integralmente dentro da faixa gratuita (*Free Tier*) da Cloudflare para o porte da imobiliária, exigindo apenas a renovação anual do domínio próprio.

---

## 2. Escopo Técnico Analisado e Entregáveis

A auditoria técnica da plataforma contempla **6 módulos integrados** (totalizando mais de **5.100 linhas de código** distribuídas em **74 arquivos** com separação estrita em camadas `Frontend`, `Backend` e `Contratos`):

### Módulo 1 — Identidade Visual, UI/UX e Animações (`14h`)
- Aplicação fiel do *Design System* exclusivo da **Chaves Imóveis**: paleta institucional (`#001737` Azul Marinho, `#d6b069` Dourado, `#faf9f6` Off-white) e tipografia editorial (*Baskervville* + *DM Sans*).
- Layout responsivo *mobile-first* adaptado para celulares, tablets e telas widescreen (até `1560px`).
- Microinterações e animações suaves de entrada/hover e transições (`Motion`) com suporte nativo à acessibilidade (`prefers-reduced-motion`, navegação por teclado, foco visível e leitores de tela).

### Módulo 2 — Portal Público, Catálogo e SEO Técnico (`24h`)
- **Página Inicial (`/`):** *Hero* institucional animado, buscador rápido integrado (bairros dinâmicos do banco, tipo de imóvel e faixa de valor), vitrine de imóveis em destaque e seção institucional de dúvidas frequentes (*"Antes da visita"*).
- **Catálogo Completo (`/imoveis`):** listagem paginada no servidor (*Server-Side Rendering*) com combinação de filtros por Tipo (`Casa`, `Apartamento`, `Terreno`, `Comercial`), Finalidade (`Venda`, `Aluguel`), Bairro, Preço Máximo e Quartos, ocultando automaticamente imóveis vendidos, alugados ou em rascunho.
- **Página do Imóvel (`/imoveis/[slug]`):**
  - Galeria interativa com miniaturas, contador, navegação por setas/teclado e *Lightbox* em tela cheia;
  - Quadro lateral fixo (*sticky*) com resumo de valores e ficha técnica adaptativa (oculta quartos/vagas automaticamente quando o imóvel é terreno/lote);
  - Botão direto de conversão para **WhatsApp** com mensagem personalizada pré-preenchida contendo título e link do imóvel, além de atalho direto para localização no **Google Maps**.
- **SEO e Compartilhamento:** metadados dinâmicos por imóvel (`title`, `description`, URL canônica), tags *Open Graph* e *Twitter Card* com a foto de capa real do anúncio e geração automática de `sitemap.xml` com cache em borda.

### Módulo 3 — Painel Administrativo Gerencial (`/admin`) (`28h`)
- **Dashboard Executivo:** cartões de indicadores em tempo real (*Total de Imóveis*, *Disponíveis*, *Rascunhos* e *Em Destaque*), busca instantânea com *debounce*, filtros combinados por tipo/status e alternância entre visualização em **Lista** ou **Grade**.
- **Ações Rápidas sem Recarregamento:** troca imediata de status (*Disponível*, *Rascunho*, *Reservado*, *Vendido*, *Alugado*) via seletor interativo (`StatusPill`) e marcação de destaque na capa (`FeaturedToggle`).
- **Gestão Completa de Anúncios (CRUD):** cadastro, edição e exclusão de imóveis com geração automática de URLs amigáveis únicas (`slugify` + resolução automática de conflitos).

### Módulo 4 — Pipeline de Imagens WebP e Armazenamento CDN (`18h`)
- **Otimização Automática no Navegador:** antes do envio ao servidor, cada foto (JPEG/PNG/WebP) é redimensionada e convertida no próprio dispositivo para formato **WebP** respeitando a orientação EXIF da câmera, gerando versão principal (`1600px`) e miniatura (`480px`). Isso reduz o peso das imagens em até **80%** e acelera o carregamento no 4G.
- **Gestão Visual de Galeria:** upload múltiplo via *Drag & Drop* com status individual por arquivo, reordenação de posição, escolha de foto de capa e exclusão individual ou em lote ao apagar o imóvel.
- **Validação Binária e Entrega Edge (`Cloudflare R2`):** inspeção de *magic bytes* (`RIFF....WEBP`) e limite de segurança no servidor (máx. 5 MB/foto, até 40 fotos/imóvel), servidas via rota `/media/[...key]` com `ETag` e cache imutável de 1 ano.

### Módulo 5 — Segurança, Autenticação e Arquitetura Backend (`18h`)
- Criptografia de senhas administrativas com **PBKDF2-SHA256** (`100.000` iterações via WebCrypto API e verificação em tempo constante).
- Controle de sessão persistido em banco de dados com cookies seguros (`HttpOnly`, `SameSite=Lax`, `Secure`).
- Proteção **CSRF** assinada criptograficamente (HMAC-SHA256) em todas as operações administrativas e **Rate Limiting** por IP contra tentativas de força bruta no login.
- Arquitetura modular em camadas (`pages/api → service → repository → db`) com validação estrita via **Zod** e bloqueio arquitetural via **ESLint**.

### Módulo 6 — Banco de Dados, Infraestrutura e Implantação (`10h`)
- Modelagem relacional SQLite distribuída no **Cloudflare D1** com **Drizzle ORM** (`properties`, `property_photos`, `admins`, `sessions`), índices únicos e deleção em cascata.
- Scripts automatizados de migração local/remota, carga inicial (*seed*) e configuração de deploy (`Wrangler`) para publicação em domínio definitivo.

---

## 3. Composição do Investimento por Módulo

Base técnica de cálculo: **112 horas de engenharia de software full-stack** (referência comercial de **R$ 80,00/hora** para pacote fechado):

| # | Módulo / Entregável | Horas Estimadas | Investimento (R$) |
| :- | :--- | :---: | ---: |
| 01 | Design System, Identidade Visual, Responsividade e Motion | 14h | R$ 1.120,00 |
| 02 | Portal Público SSR (Home, Catálogo com Filtros, Detalhe, WhatsApp e SEO) | 24h | R$ 1.920,00 |
| 03 | Painel Administrativo `/admin` (Dashboard KPIs, Lista/Grade, Ações Rápidas e CRUD) | 28h | R$ 2.240,00 |
| 04 | Pipeline de Fotos (Compressão WebP Client-Side, Galeria Admin e CDN R2) | 18h | R$ 1.440,00 |
| 05 | Autenticação Segura (PBKDF2, Sessões, CSRF, Rate Limit) e Camada de API | 18h | R$ 1.440,00 |
| 06 | Banco de Dados D1, Migrations, Configuração Cloud, Domínio/SSL e Deploy | 10h | R$ 800,00 |
| **—** | **TOTAL DO PROJETO** | **112h** | **R$ 8.960,00** |

---

## 4. Modelos Comerciais e Formas de Contratação

Para adequar o investimento ao fluxo da imobiliária, disponibilizamos duas modalidades de contratação:

### Opção A — Projeto Chave na Mão (Aquisição Definitiva)
Ideal para independência total de mensalidades obrigatórias de desenvolvimento. Inclui entrega integral da plataforma publicada na conta Cloudflare da própria imobiliária, código-fonte completo e treinamento de uso do painel.

- **Valor Integral Parcelado:** **R$ 8.960,00**
  - *Sinal de 40% na aprovação:* R$ 3.584,00
  - *30% na homologação do painel e catálogo:* R$ 2.688,00
  - *30% na publicação oficial (Go-Live):* R$ 2.688,00
  - *(Ou em até 4x sem juros de R$ 2.240,00 mediante contrato)*
- **Condição Especial à Vista (PIX / TED):** **R$ 8.200,00** *(~8,5% de desconto)*

### Opção B — Implantação Reduzida + Plano de Sustentação Mensal
Ideal para reduzir o desembolso inicial contando com acompanhamento técnico contínuo, backups periódicos e pequenos ajustes evolutivos mensais.

- **Taxa de Implantação e Licenciamento:** **R$ 6.800,00** *(entrada de 50% + 50% na entrega)*
- **Plano Mensal de Sustentação e Suporte (pós-entrega):** **R$ 290,00 / mês**
  - Monitoramento de disponibilidade, renovação/configuração DNS e SSL;
  - Rotina mensal de backup do banco de dados D1;
  - Atualizações de segurança das dependências;
  - Até **2 horas mensais** inclusas para pequenos ajustes visuais, textos ou suporte operacional à equipe (fidelidade mínima de 6 meses).

---

## 5. Custos de Infraestrutura de Terceiros (Hospedagem e Domínio)

Um dos maiores diferenciais financeiros desta arquitetura é eliminar servidores VPS caros. Os custos diretos pagos aos provedores de infraestrutura são:

| Recurso / Serviço | Provedor | Franquia Gratuita Inclusa | Custo Estimado para a Imobiliária |
| :--- | :--- | :--- | ---: |
| Hospedagem SSR & API | Cloudflare Workers | 100.000 requisições / dia | **R$ 0,00 / mês** |
| Banco de Dados SQL | Cloudflare D1 | 5 GB armazenamento + 5M leituras/dia | **R$ 0,00 / mês** |
| Armazenamento de Fotos | Cloudflare R2 | 10 GB (~25.000+ fotos otimizadas em WebP) | **R$ 0,00 / mês** |
| Certificado SSL + CDN | Cloudflare | Ilimitado com proteção DDoS inclusa | **R$ 0,00 / mês** |
| Registro de Domínio `.com.br` | Registro.br | Renovação anual obrigatória | **~R$ 40,00 / ano** |

> *Observação: Caso no futuro o portal ultrapasse 10 GB de fotos (~3.000+ imóveis simultâneos com 10 fotos cada) ou 100 mil acessos diários, o custo excedente na Cloudflare é de apenas US$ 0,015 por GB adicional no R2.*

---

## 6. Cronograma de Finalização e Implantação (Go-Live)

Como o núcleo funcional da plataforma já se encontra construído e estruturado, o cronograma de entrega final até a entrada no ar é reduzido para **5 a 7 dias úteis**:

1. **Etapa 1 — Configuração de Produção na Nuvem (Dia 1 a 2):** criação dos recursos definitivos na conta Cloudflare (`D1`, `R2`, `KV`), definição de variáveis seguras (`CSRF_SECRET`, credenciais administrativas e número oficial de WhatsApp) e migração remota do banco.
2. **Etapa 2 — Ajustes Finais e Homologação Assistida (Dia 3 a 4):** validação completa do fluxo de cadastro, rascunhos, upload de fotos reais e revisão dos textos institucionais junto à equipe da Chaves Imóveis.
3. **Etapa 3 — Apontamento de Domínio, SEO e Treinamento (Dia 5 a 7):** conexão do domínio oficial com HTTPS ativo, envio do `sitemap.xml` ao Google Search Console e entrega/treinamento prático do painel `/admin`.

---

## 7. Garantia Técnica e Limites de Escopo

- **Garantia Técnica de 90 dias:** cobertura integral, sem custo adicional, para correção de eventuais falhas ou *bugs* relacionados às funcionalidades descritas no item 2 desta proposta após a publicação em produção.
- **Propriedade Intelectual:** após a quitação integral, todo o código-fonte, banco de dados e mídias pertencem exclusivamente à **Chaves Imóveis**.
- **Itens Fora do Escopo Inicial (orçados separadamente sob demanda futura):**
  - Integração automática via carga XML com portais externos (ZAP Imóveis, VivaReal, OLX);
  - Múltiplos níveis de acesso com permissões distintas por corretor e histórico de auditoria;
  - Módulo de CRM interno de funil de vendas, geração de contratos ou gestão financeira de aluguéis;
  - Produção fotográfica presencial dos imóveis ou criação de peças publicitárias para redes sociais.

---

## 8. Aceite da Proposta

De acordo com as condições técnicas e comerciais apresentadas:

- [ ] **Opção A:** Projeto Chave na Mão (`R$ 8.960,00` parcelado ou `R$ 8.200,00` à vista)
- [ ] **Opção B:** Implantação Reduzida (`R$ 6.800,00`) + Sustentação Mensal (`R$ 290,00/mês`)

<br />

___________________________________________________  
**Chaves Imóveis — Empreendimentos Imobiliários**  
Conceição do Mato Dentro / MG · Data: ____/____/2026  

<br />

___________________________________________________  
**`[SEU NOME / SUA EMPRESA]`**  
Responsável Técnico
