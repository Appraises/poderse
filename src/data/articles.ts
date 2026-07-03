// Conteúdo de demonstração: pessoas, cargos e fatos são fictícios.
// Usado apenas pelo seed (src/seed.ts); o site lê do Payload.

export interface SeedArticle {
  slug: string;
  title: string;
  subtitle: string;
  categorySlug: string;
  author: string;
  publishedAt: string;
  image: { src: string; alt: string; caption: string; credit: string };
  body: string[];
  tags: string[];
}

function img(slug: string, alt: string, caption: string, credit: string) {
  return {
    src: `/images/${slug}.svg`,
    alt,
    caption,
    credit,
  };
}

export const articles: SeedArticle[] = [
  {
    slug: "pesquisa-empate-tecnico-governo-sergipe",
    title: "Pesquisa mostra empate técnico na disputa pelo Governo de Sergipe",
    subtitle:
      "Levantamento aponta Marcos Teles com 34% e Beatriz Carvalho com 31%, dentro da margem de erro; indecisos ainda somam 22% a três meses da eleição.",
    categorySlug: "eleicoes",
    author: "Camila Rezende",
    publishedAt: "2026-07-02T07:45:00-03:00",
    image: img(
      "pesquisa-empate",
      "Urna eletrônica em seção eleitoral",
      "Eleitores sergipanos voltam às urnas em outubro para escolher governador, senador e deputados",
      "Agência PoderSE"
    ),
    body: [
      "A corrida pelo Governo de Sergipe começa o segundo semestre em aberto. Pesquisa divulgada nesta quinta-feira (2) mostra o governador Marcos Teles, candidato à reeleição, com 34% das intenções de voto, seguido pela senadora Beatriz Carvalho, com 31% — um cenário de empate técnico, já que a margem de erro é de três pontos percentuais.",
      "O levantamento ouviu 1.500 eleitores em 32 municípios entre os dias 27 e 30 de junho. O deputado estadual José Airton Fonseca aparece em terceiro, com 8%, enquanto os demais nomes testados não passam de 3%. Brancos e nulos somam 12%, e 22% dos entrevistados se declararam indecisos.",
      "O recorte regional explica o equilíbrio. Teles lidera com folga no interior, especialmente no Alto Sertão e no Centro-Sul, regiões mais beneficiadas por programas estaduais de infraestrutura. Carvalho, por sua vez, abre vantagem de nove pontos na Grande Aracaju, onde concentrou agendas nos últimos meses.",
      "Nos comitês, a leitura é de que a disputa será decidida pela rejeição. O governador tem 28% de rejeição, contra 24% da senadora — diferença que os estrategistas de ambos consideram pequena demais para orientar campanha. “É uma eleição de segundo turno antecipado”, resumiu um dirigente partidário que acompanha as negociações de palanque.",
      "A pesquisa também testou cenários de segundo turno: Teles e Carvalho aparecem numericamente empatados, com 44% cada. O próximo levantamento do mesmo instituto está previsto para a primeira quinzena de agosto, já com as candidaturas oficializadas nas convenções.",
    ],
    tags: ["Eleições 2026", "Pesquisa eleitoral", "Governo de Sergipe"],
  },
  {
    slug: "governo-pacote-480-milhoes-rodovias-interior",
    title: "Governo anuncia pacote de R$ 480 milhões para rodovias do interior",
    subtitle:
      "Programa prevê recuperação de 620 quilômetros de estradas estaduais em 41 municípios; obras começam pelo Agreste Central.",
    categorySlug: "governo",
    author: "Tiago Menezes",
    publishedAt: "2026-07-01T18:20:00-03:00",
    image: img(
      "rodovias-interior",
      "Máquinas trabalhando em obra de rodovia",
      "Primeiro lote de obras contempla ligações entre Itabaiana, Campo do Brito e Macambira",
      "Divulgação/Seinfra"
    ),
    body: [
      "O Governo de Sergipe anunciou nesta quarta-feira (1º) um pacote de R$ 480 milhões para recuperação e pavimentação de rodovias estaduais. Batizado de Caminhos de Sergipe, o programa prevê intervenções em 620 quilômetros de estradas espalhadas por 41 municípios, com prazo de execução de dois anos.",
      "Segundo a Secretaria de Estado da Infraestrutura, o primeiro lote de obras será concentrado no Agreste Central, com a recuperação das ligações entre Itabaiana, Campo do Brito e Macambira. Em seguida, os trabalhos avançam para o Baixo São Francisco e o Centro-Sul.",
      "Do total de recursos, R$ 310 milhões virão do tesouro estadual e R$ 170 milhões de uma operação de crédito contratada no ano passado. O governo afirma que os editais de licitação dos três primeiros lotes serão publicados ainda neste mês.",
      "O anúncio ocorre a três meses da eleição e foi imediatamente explorado pela oposição. Para o deputado José Airton Fonseca, o pacote é “um programa de palanque, anunciado no limite do calendário eleitoral”. O secretário de Infraestrutura, Paulo Siqueira, rebateu: segundo ele, os projetos executivos estão prontos desde março e o cronograma “segue critérios técnicos, não eleitorais”.",
      "Prefeitos da região celebraram o anúncio. O gestor de Itabaiana, Genivaldo Souza, classificou a obra da SE-170 como “a mais aguardada da década” na região, por escoar a produção agrícola do Agreste em direção à BR-235.",
    ],
    tags: ["Infraestrutura", "Interior", "Orçamento"],
  },
  {
    slug: "alese-aprova-primeiro-turno-reforma-administrativa",
    title: "ALESE aprova em primeiro turno reforma administrativa do Executivo",
    subtitle:
      "Projeto que extingue três secretarias e cria agência de parcerias passou por 16 votos a 7; segundo turno deve ocorrer na próxima semana.",
    categorySlug: "alese",
    author: "Renata Fontes",
    publishedAt: "2026-07-01T13:10:00-03:00",
    image: img(
      "alese-reforma",
      "Plenário da Assembleia Legislativa durante sessão",
      "Sessão desta quarta-feira teve mais de quatro horas de discussão antes da votação",
      "Agência ALESE"
    ),
    body: [
      "A Assembleia Legislativa de Sergipe (ALESE) aprovou em primeiro turno, por 16 votos a 7, o projeto de reforma administrativa enviado pelo Executivo. A proposta extingue três secretarias, funde outras duas e cria a Agência Sergipana de Parcerias e Concessões, que ficará responsável por privatizações e contratos de PPP.",
      "A votação desta quarta-feira (1º) foi precedida de mais de quatro horas de discussão. A oposição tentou aprovar oito emendas — todas rejeitadas pela base governista —, entre elas uma que preservava a Secretaria da Mulher como pasta autônoma.",
      "O líder do governo na Casa, deputado Carlos Menezes, defendeu o texto como “a maior modernização da máquina estadual em vinte anos”, com economia estimada de R$ 65 milhões por ano. Já a deputada Tânia Prado, da oposição, afirmou que a reforma “concentra poder no Palácio e enfraquece políticas sociais”.",
      "Servidores das pastas atingidas acompanharam a sessão das galerias e protestaram após o resultado. O governo garante que não haverá demissões: os cargos comissionados extintos serão redistribuídos e os efetivos, realocados.",
      "O segundo turno de votação está previsto para a próxima terça-feira (7). Se confirmada a aprovação, a nova estrutura passa a valer em 1º de janeiro de 2027, já no próximo mandato.",
    ],
    tags: ["ALESE", "Reforma administrativa", "Governo de Sergipe"],
  },
  {
    slug: "tce-prazo-30-dias-prefeituras-gastos-shows",
    title: "TCE dá prazo de 30 dias para prefeituras explicarem gastos com shows",
    subtitle:
      "Corte de contas identificou R$ 47 milhões em contratações de artistas por 23 municípios no período junino; valores serão comparados com investimentos em saúde.",
    categorySlug: "justica",
    author: "João Pedro Almeida",
    publishedAt: "2026-07-01T11:40:00-03:00",
    image: img(
      "tce-shows",
      "Palco montado para festejos juninos em praça pública",
      "Festejos juninos movimentaram contratações milionárias em municípios sergipanos",
      "Agência PoderSE"
    ),
    body: [
      "O Tribunal de Contas do Estado de Sergipe (TCE-SE) notificou 23 prefeituras a explicarem, em até 30 dias, os gastos com contratação de atrações artísticas nos festejos juninos deste ano. O levantamento da corte identificou R$ 47 milhões em cachês pagos entre maio e junho, um crescimento de 31% em relação a 2025.",
      "A auditoria, conduzida pela coordenadoria de análise de despesas, cruzou os valores dos shows com os investimentos municipais em saúde e educação no mesmo período. Em nove municípios, o gasto com uma única noite de festa superou o orçamento mensal da atenção básica.",
      "O conselheiro relator, Humberto Dória, afirmou que a corte não pretende “criminalizar a cultura popular”, mas verificar a compatibilidade dos cachês com os preços de mercado e a regularidade das inexigibilidades de licitação. “Festa junina é patrimônio de Sergipe. Superfaturamento não é”, disse.",
      "As prefeituras que não responderem no prazo ou apresentarem justificativas consideradas insuficientes podem ter as contas de 2026 julgadas com ressalvas, além de multa pessoal aos gestores. Em casos de sobrepreço comprovado, o TCE pode determinar a devolução dos valores aos cofres municipais.",
      "A Federação dos Municípios de Sergipe informou que orientará os prefeitos a responder às notificações e defendeu que os festejos “movimentam a economia local e geram emprego”. Nenhum dos 23 municípios notificados se manifestou individualmente até a publicação desta reportagem.",
    ],
    tags: ["TCE-SE", "Prefeituras", "Fiscalização"],
  },
  {
    slug: "aracaju-edital-120-milhoes-orla-bairro-industrial",
    title: "Prefeitura de Aracaju lança edital de R$ 120 milhões para requalificar orla do Bairro Industrial",
    subtitle:
      "Projeto prevê 3,2 km de calçadão, ciclovia e mirante às margens do rio Sergipe; prefeito promete iniciar obras antes do fim do ano.",
    categorySlug: "prefeituras",
    author: "Camila Rezende",
    publishedAt: "2026-06-30T17:05:00-03:00",
    image: img(
      "orla-industrial",
      "Vista aérea da margem do rio Sergipe em Aracaju",
      "Trecho da margem do rio Sergipe que será requalificado pelo projeto",
      "Divulgação/PMA"
    ),
    body: [
      "A Prefeitura de Aracaju publicou nesta terça-feira (30) o edital de licitação da requalificação da orla do Bairro Industrial, às margens do rio Sergipe. Orçada em R$ 120 milhões, a intervenção prevê 3,2 quilômetros de calçadão, ciclovia, três praças, quiosques para economia criativa e um mirante voltado para a Ilha de Santa Luzia.",
      "O projeto é a maior aposta urbanística da gestão do prefeito Rodrigo Vasconcelos, que trata a obra como “a devolução do rio à cidade”. A previsão é de que o contrato seja assinado em outubro e as obras comecem ainda em dezembro, com prazo de execução de 22 meses.",
      "Do valor total, R$ 80 milhões vêm de financiamento federal e R$ 40 milhões de contrapartida municipal. A prefeitura afirma que as famílias que ocupam irregularmente trechos da margem serão reassentadas em unidades habitacionais no próprio bairro — são 96 imóveis cadastrados.",
      "Vereadores da oposição questionam a prioridade do investimento. Para a bancada, os recursos deveriam ser direcionados à drenagem da zona de expansão, que sofre com alagamentos recorrentes. A gestão responde que as duas frentes “não concorrem entre si”, já que o financiamento contratado é carimbado para requalificação urbana.",
      "Moradores do bairro receberam a notícia com expectativa e cautela. Associações locais pedem que os quiosques sejam destinados prioritariamente a empreendedores da comunidade, e não a redes de fora — reivindicação que, segundo a prefeitura, será incorporada ao regulamento de ocupação.",
    ],
    tags: ["Aracaju", "Obras", "Urbanismo"],
  },
  {
    slug: "sergipe-recorde-empregos-formais-semestre",
    title: "Sergipe registra maior geração de empregos formais para um semestre desde 2014",
    subtitle:
      "Estado abriu 14,8 mil vagas com carteira assinada no primeiro semestre, puxadas por construção civil e energia; Aracaju concentra 40% do saldo.",
    categorySlug: "economia",
    author: "Tiago Menezes",
    publishedAt: "2026-06-30T09:30:00-03:00",
    image: img(
      "empregos-sergipe",
      "Trabalhadores da construção civil em canteiro de obras",
      "Construção civil respondeu por um terço das vagas criadas no semestre",
      "Agência PoderSE"
    ),
    body: [
      "Sergipe fechou o primeiro semestre de 2026 com saldo de 14,8 mil empregos formais, o melhor resultado para o período desde 2014, segundo dados divulgados nesta terça-feira (30). O número representa a diferença entre 78,3 mil admissões e 63,5 mil desligamentos registrados de janeiro a junho.",
      "A construção civil liderou a criação de vagas, com 4,9 mil postos — reflexo das obras públicas em andamento e do aquecimento do mercado imobiliário na Grande Aracaju. Em seguida aparecem o setor de serviços (4,1 mil) e a indústria de energia (2,3 mil), impulsionada pelos investimentos na cadeia do gás natural.",
      "Aracaju concentrou 40% do saldo estadual, mas o dado que mais chamou atenção dos analistas foi o desempenho do interior: Itabaiana, Lagarto e Estância, juntas, criaram 3,2 mil vagas, quase o dobro do registrado no mesmo período do ano passado.",
      "O governo estadual atribuiu o resultado aos programas de qualificação profissional e à atração de investimentos privados. Economistas ouvidos pelo PoderSE ponderam que o ciclo é favorecido também pelo calendário: obras públicas tendem a acelerar em anos eleitorais, o que pode inflar temporariamente o setor da construção.",
      "Para o segundo semestre, a projeção do mercado é de desaceleração moderada, com saldo anual estimado entre 20 mil e 23 mil vagas. Se confirmado, será o terceiro ano consecutivo de crescimento do emprego formal no estado.",
    ],
    tags: ["Emprego", "Economia sergipana", "Caged"],
  },
  {
    slug: "tre-se-calendario-regras-propaganda-eleitoral",
    title: "TRE-SE define calendário e aperta regras contra propaganda antecipada",
    subtitle:
      "Corte eleitoral vai monitorar redes sociais de pré-candidatos com ferramenta própria; multas podem chegar a R$ 25 mil por publicação irregular.",
    categorySlug: "eleicoes",
    author: "Renata Fontes",
    publishedAt: "2026-06-29T16:50:00-03:00",
    image: img(
      "tre-calendario",
      "Fachada do Tribunal Regional Eleitoral de Sergipe",
      "TRE-SE apresentou o plano de fiscalização para as eleições de outubro",
      "Divulgação/TRE-SE"
    ),
    body: [
      "O Tribunal Regional Eleitoral de Sergipe (TRE-SE) apresentou nesta segunda-feira (29) o calendário oficial das eleições de 2026 no estado e anunciou o endurecimento da fiscalização sobre propaganda antecipada. A campanha oficial começa em 16 de agosto, mas a corte passa a monitorar desde já as redes sociais de pré-candidatos.",
      "A principal novidade é o uso de uma ferramenta de monitoramento desenvolvida em parceria com a universidade federal, capaz de identificar impulsionamento irregular de conteúdo e pedidos explícitos de voto fora do período permitido. As multas por propaganda antecipada variam de R$ 5 mil a R$ 25 mil por publicação.",
      "Segundo a presidente do TRE-SE, desembargadora Ana Lúcia Fontes, o tribunal já recebeu 47 representações contra pré-candidatos neste ano — mais que o dobro do registrado no mesmo período do ciclo eleitoral anterior. “A fronteira entre promoção pessoal e pedido de voto está cada vez mais tênue, e é nosso papel demarcá-la”, afirmou.",
      "O calendário prevê convenções partidárias entre 20 de julho e 5 de agosto, registro de candidaturas até 15 de agosto e início da propaganda em rádio e TV em 28 de agosto. O primeiro turno será em 4 de outubro.",
      "Partidos foram notificados sobre as novas diretrizes na última semana. Advogados eleitorais ouvidos pela reportagem preveem judicialização: para parte deles, o monitoramento preventivo de perfis pessoais “flerta com a censura prévia” — tese que a corte rejeita, citando precedentes do TSE.",
    ],
    tags: ["Eleições 2026", "TRE-SE", "Propaganda eleitoral"],
  },
  {
    slug: "governador-sanciona-tarifa-zero-domingos",
    title: "Governador sanciona lei que cria tarifa zero nos ônibus metropolitanos aos domingos",
    subtitle:
      "Benefício vale para as 42 linhas do consórcio metropolitano a partir de agosto; custo de R$ 36 milhões por ano será bancado pelo tesouro estadual.",
    categorySlug: "governo",
    author: "Da Redação",
    publishedAt: "2026-06-29T10:15:00-03:00",
    image: img(
      "tarifa-zero",
      "Ônibus do transporte metropolitano em terminal de integração",
      "Medida vale para as linhas metropolitanas que ligam Aracaju, Socorro, São Cristóvão e Barra dos Coqueiros",
      "Agência PoderSE"
    ),
    body: [
      "O governador Marcos Teles sancionou nesta segunda-feira (29) a lei que institui a tarifa zero aos domingos nas 42 linhas do transporte metropolitano da Grande Aracaju. O benefício começa a valer no primeiro domingo de agosto e alcança, segundo o governo, cerca de 180 mil usuários por fim de semana.",
      "O custo estimado da gratuidade é de R$ 36 milhões por ano, que serão repassados ao consórcio operador pelo tesouro estadual mediante comprovação de embarques. A lei prevê auditoria trimestral dos repasses pelo TCE-SE, dispositivo incluído por emenda parlamentar durante a tramitação na ALESE.",
      "Na cerimônia de sanção, Teles vinculou a medida à agenda de “direito à cidade”: “O trabalhador que pega ônibus a semana inteira não pode ficar preso em casa no único dia de descanso porque a passagem pesa no bolso”, discursou.",
      "A oposição classificou a sanção como “bondade eleitoral”. A senadora Beatriz Carvalho, pré-candidata ao governo, afirmou que é “fácil dar gratuidade três meses antes da eleição com conta para o próximo mandato pagar”, e prometeu, se eleita, ampliar o programa para os sábados — declaração que aliados do governador trataram como adesão tácita à política.",
      "Especialistas em mobilidade avaliam a medida como positiva, mas alertam para a necessidade de reforço da frota aos domingos, hoje reduzida a 40% da operação de dias úteis. O consórcio informou que vai escalar 25 veículos extras já no primeiro mês.",
    ],
    tags: ["Transporte público", "Grande Aracaju", "Tarifa zero"],
  },
  {
    slug: "oposicao-obstrui-votacao-emprestimo-300-milhoes",
    title: "Oposição obstrui sessão e adia votação de empréstimo de R$ 300 milhões",
    subtitle:
      "Bancada contrária ao governo usou pedidos de vista e questões de ordem para travar a pauta; base promete votar operação de crédito na próxima semana.",
    categorySlug: "alese",
    author: "Renata Fontes",
    publishedAt: "2026-06-28T19:40:00-03:00",
    image: img(
      "obstrucao-alese",
      "Deputados reunidos em plenário durante sessão tumultuada",
      "Sessão foi encerrada sem votação após três horas de obstrução",
      "Agência ALESE"
    ),
    body: [
      "A oposição conseguiu adiar, pela segunda vez, a votação da operação de crédito de R$ 300 milhões que o Governo de Sergipe pretende contratar junto a um banco de fomento internacional. A sessão desta sexta-feira (26) na ALESE foi encerrada sem deliberação após três horas de obstrução regimental.",
      "A bancada oposicionista, liderada pela deputada Tânia Prado, apresentou dois pedidos de vista, três questões de ordem e um requerimento de audiência pública antes da votação. O argumento central é a falta de detalhamento sobre a aplicação dos recursos, que o governo destina genericamente a “investimentos em infraestrutura hídrica e mobilidade”.",
      "“Não somos contra o empréstimo, somos contra o cheque em branco. Queremos a lista de obras, com valores e cronograma, anexada ao projeto”, afirmou Prado. O líder do governo, Carlos Menezes, acusou a oposição de “fazer palanque com a pauta administrativa” e garantiu que o detalhamento “consta dos anexos técnicos disponíveis a qualquer deputado”.",
      "Nos bastidores, a base governista admite que a obstrução tem alvo além do empréstimo: a oposição quer forçar o governo a negociar espaço na sucessão da Mesa Diretora, que será renovada em fevereiro. A presidência da Casa é considerada peça-chave para o grupo que perder a eleição de outubro.",
      "A votação foi remarcada para a próxima quinta-feira (2). Com 16 votos garantidos, a base tem margem para aprovar a operação — desde que consiga manter quórum, o que tem sido o verdadeiro desafio nas semanas que antecedem as convenções partidárias.",
    ],
    tags: ["ALESE", "Empréstimo", "Oposição"],
  },
  {
    slug: "jantar-aracaju-aproximacao-grupos-rivais-interior",
    title: "Bastidores: jantar em Aracaju sela aproximação entre grupos rivais do interior",
    subtitle:
      "Encontro reservado reuniu caciques do Agreste e do Sul do estado em torno de chapa única de federação; acordo mexe com o tabuleiro da eleição estadual.",
    categorySlug: "bastidores",
    author: "Otávio Salgado",
    publishedAt: "2026-06-27T21:00:00-03:00",
    image: img(
      "jantar-bastidores",
      "Mesa de jantar posta em salão de evento",
      "Encontro reservado em restaurante da zona sul de Aracaju reuniu 14 lideranças",
      "Agência PoderSE"
    ),
    body: [
      "Um jantar discreto em um restaurante da zona sul de Aracaju, na noite de quinta-feira (25), pode ter redesenhado o mapa político do interior sergipano. À mesa, 14 lideranças de dois grupos que se enfrentam há duas décadas no Agreste e no Centro-Sul — e que agora ensaiam dividir a mesma chapa de deputados na eleição de outubro.",
      "A costura começou há dois meses, motivada pela aritmética eleitoral: separados, os dois grupos elegeram três deputados estaduais em 2022; juntos, em federação, as projeções internas indicam até cinco cadeiras. O quociente eleitoral, vilão de ambos no último ciclo, virou o cupido improvável da vez.",
      "Segundo três presentes ouvidos pela coluna, o principal nó — quem encabeça a chapa majoritária regional — foi desatado com uma solução salomônica: o Agreste indica o candidato a deputado federal mais forte, e o Centro-Sul fica com a primeira suplência de Senado na chapa da situação, cargo cobiçado pela influência sobre emendas.",
      "O acordo, porém, tem um preço que ainda não foi cobrado: a fidelidade dos prefeitos. Pelo menos quatro gestores do Agreste construíram suas eleições municipais atacando o grupo com o qual agora terão de dividir palanque. “Vai ter foto constrangedora em julho”, ironizou um dos participantes do jantar.",
      "Procuradas, as lideranças citadas não confirmaram nem desmentiram o encontro — o que, no vocabulário da política sergipana, costuma significar confirmação com pedido de paciência. As convenções de 20 de julho dirão se a paz do jantar sobrevive ao cardápio das candidaturas.",
    ],
    tags: ["Bastidores", "Federações", "Interior"],
  },
  {
    slug: "consorcio-alto-sertao-cobra-estado-estiagem",
    title: "Consórcio de prefeituras do Alto Sertão cobra plano emergencial contra estiagem",
    subtitle:
      "Sete municípios relatam colapso no abastecimento rural e pedem carros-pipa, perfuração de poços e antecipação do Garantia-Safra.",
    categorySlug: "prefeituras",
    author: "João Pedro Almeida",
    publishedAt: "2026-06-26T14:20:00-03:00",
    image: img(
      "estiagem-sertao",
      "Solo seco e rachado em área rural do sertão",
      "Açudes do Alto Sertão operam com menos de 30% da capacidade após oito meses de chuvas irregulares",
      "Agência PoderSE"
    ),
    body: [
      "O consórcio que reúne sete prefeituras do Alto Sertão sergipano entregou nesta sexta-feira (26) ao governo do estado um pedido formal de plano emergencial contra os efeitos da estiagem. Segundo o documento, os açudes da região operam com menos de 30% da capacidade e ao menos 12 mil famílias da zona rural enfrentam racionamento severo.",
      "As prefeituras pedem a ampliação imediata da frota de carros-pipa — hoje são 34 veículos para toda a região, número que o consórcio considera “insuficiente até para o cenário otimista” —, a perfuração de 60 poços artesianos e a antecipação do pagamento do Garantia-Safra aos agricultores que perderam a produção.",
      "O presidente do consórcio, prefeito de Porto da Folha, afirmou que a região vive “a pior seca em nove anos” e criticou a demora na resposta estadual: o primeiro ofício, segundo ele, foi protocolado em abril e respondido apenas com a promessa de estudo técnico.",
      "A Secretaria de Estado da Agricultura reconheceu a gravidade do quadro e informou que um pacote de ações será anunciado até 10 de julho, incluindo a contratação emergencial de 20 carros-pipa e convênio com a companhia de saneamento para perfuração de poços. Sobre o Garantia-Safra, o estado diz depender de liberação federal.",
      "Na ALESE, deputados da região articulam a criação de uma frente parlamentar da convivência com o semiárido. A bancada quer garantir, no orçamento de 2027, dotação específica para infraestrutura hídrica — tema que promete disputar espaço com as promessas de campanha nos palanques do sertão.",
    ],
    tags: ["Alto Sertão", "Estiagem", "Municípios"],
  },
  {
    slug: "senadora-confirma-pre-candidatura-governo",
    title: "Senadora confirma pré-candidatura ao governo e promete 'choque de gestão'",
    subtitle:
      "Beatriz Carvalho oficializou o projeto em ato com sete partidos em Aracaju; discurso mirou a máquina estadual e evitou ataques diretos ao governador.",
    categorySlug: "eleicoes",
    author: "Camila Rezende",
    publishedAt: "2026-06-25T12:00:00-03:00",
    image: img(
      "senadora-pre-candidatura",
      "Ato político com militantes segurando bandeiras",
      "Ato em centro de convenções de Aracaju reuniu dirigentes de sete partidos",
      "Agência PoderSE"
    ),
    body: [
      "A senadora Beatriz Carvalho confirmou nesta quinta-feira (25), em ato político em Aracaju, sua pré-candidatura ao Governo de Sergipe. Diante de dirigentes de sete partidos que compõem o bloco oposicionista, a senadora prometeu um “choque de gestão” na máquina estadual, com metas públicas por secretaria e corte de 30% dos cargos comissionados.",
      "O discurso de 40 minutos foi calibrado para marcar diferença sem radicalizar: Carvalho evitou citar o governador Marcos Teles pelo nome e concentrou as críticas em indicadores — filas da saúde, tempo de resposta da segurança e notas da educação estadual nas avaliações nacionais.",
      "“Sergipe não precisa de inauguração de placa, precisa de gestão que funcione na segunda-feira de manhã”, afirmou a senadora, na frase mais aplaudida do evento. A fala é lida por aliados como resposta à agenda intensa de entregas do governo nas últimas semanas.",
      "A composição da chapa ficou em aberto. O posto de vice é disputado por dois partidos do bloco, e a definição deve sair apenas na semana das convenções. Nos bastidores, dirigentes admitem que a escolha está atrelada à negociação das candidaturas ao Senado — a coligação terá duas vagas para acomodar três postulantes.",
      "Com a confirmação, o cenário majoritário de outubro ganha contornos definitivos: Teles e Carvalho polarizam a disputa, com o deputado José Airton Fonseca correndo por fora. A senadora encerrou o ato com um recado interno: “Quem quiser palanque para 2028, procure outro. Aqui o projeto é Sergipe em 2026”.",
    ],
    tags: ["Eleições 2026", "Pré-candidatura", "Oposição"],
  },
  {
    slug: "tjse-derruba-liminar-mantem-concurso-seguranca",
    title: "TJSE derruba liminar e mantém concurso da segurança pública",
    subtitle:
      "Decisão do pleno restabelece cronograma do certame com 950 vagas para polícias civil e militar; provas seguem marcadas para agosto.",
    categorySlug: "justica",
    author: "João Pedro Almeida",
    publishedAt: "2026-06-24T15:30:00-03:00",
    image: img(
      "tjse-concurso",
      "Fachada do Tribunal de Justiça de Sergipe",
      "Pleno do TJSE decidiu por 11 votos a 2 pela manutenção do certame",
      "Divulgação/TJSE"
    ),
    body: [
      "O pleno do Tribunal de Justiça de Sergipe (TJSE) derrubou nesta quarta-feira (24), por 11 votos a 2, a liminar que suspendia o concurso público da segurança estadual. Com a decisão, ficam mantidas as provas de agosto para 950 vagas — 600 na Polícia Militar, 280 na Polícia Civil e 70 na perícia oficial.",
      "A suspensão havia sido concedida em primeira instância a pedido de uma associação de candidatos, que apontava restrições indevidas no edital, como o limite de idade de 32 anos para as carreiras policiais e critérios de avaliação psicológica considerados subjetivos.",
      "Prevaleceu o voto do relator, para quem os requisitos questionados têm previsão em lei estadual específica — condição exigida pela jurisprudência do Supremo — e a avaliação psicológica do edital “estabelece parâmetros objetivos e passíveis de recurso”. Os dois votos vencidos acolhiam parcialmente o pedido, apenas quanto ao limite de idade.",
      "O certame acumula mais de 68 mil inscritos e é o maior da segurança pública sergipana em 15 anos. A suspensão liminar, que durou 18 dias, chegou a gerar temor de adiamento para 2027, já que a legislação eleitoral restringe nomeações em determinados períodos.",
      "O governo comemorou a decisão e confirmou o cronograma: provas objetivas em 23 de agosto, resultado final em dezembro e primeira turma do curso de formação em março de 2027. A associação autora da ação informou que estuda recurso aos tribunais superiores.",
    ],
    tags: ["TJSE", "Concurso público", "Segurança pública"],
  },
  {
    slug: "royalties-gas-arrecadacao-cresce-42-por-cento",
    title: "Royalties do gás: arrecadação de Sergipe cresce 42% no primeiro semestre",
    subtitle:
      "Estado e municípios produtores receberam R$ 218 milhões entre janeiro e junho; especialistas defendem fundo para transformar receita temporária em ativo permanente.",
    categorySlug: "economia",
    author: "Tiago Menezes",
    publishedAt: "2026-06-23T08:50:00-03:00",
    image: img(
      "royalties-gas",
      "Plataforma de exploração de gás natural no mar",
      "Produção de gás na bacia sergipana avança com novos poços em operação desde o fim de 2025",
      "Agência PoderSE"
    ),
    body: [
      "A arrecadação de Sergipe com royalties e participações especiais da exploração de gás natural somou R$ 218 milhões no primeiro semestre de 2026 — alta de 42% sobre o mesmo período do ano passado. O salto reflete a entrada em operação de novos poços da bacia sergipana desde o fim de 2025 e a revisão dos contratos de partilha.",
      "Do total, R$ 134 milhões couberam ao tesouro estadual e R$ 84 milhões foram distribuídos aos municípios, com forte concentração no litoral: Barra dos Coqueiros, Pirambu e Pacatuba respondem, juntas, por mais da metade da cota municipal.",
      "O crescimento da receita reacendeu na ALESE o debate sobre a criação de um fundo soberano estadual, proposta que tramita desde 2024. Pela versão atual do projeto, 25% dos royalties seriam poupados e aplicados, com resgates limitados a investimentos em educação e diversificação econômica.",
      "“Receita de petróleo e gás é herança que se recebe uma vez. Ou vira ativo permanente, ou vira folha de pagamento — e folha não sobra para a próxima geração”, alerta a economista responsável pelo estudo que embasa o projeto. O governo resiste ao percentual e propõe iniciar a poupança com 10%.",
      "Nos municípios produtores, o dinheiro novo já muda orçamentos: Barra dos Coqueiros, que dobrou a receita em três anos, aprovou plano de investimentos de R$ 90 milhões. O TCE-SE, atento ao histórico nacional de má gestão de royalties, anunciou auditoria específica sobre a aplicação desses recursos a partir de 2027.",
    ],
    tags: ["Royalties", "Gás natural", "Finanças públicas"],
  },
  {
    slug: "cpi-transportes-ouve-ex-secretario-quebra-sigilo",
    title: "CPI dos Transportes ouve ex-secretário e aprova quebra de sigilo de empresa",
    subtitle:
      "Ex-titular da pasta negou irregularidades em contratos de R$ 89 milhões; comissão aprovou requerimentos de quebra de sigilo bancário e fiscal da concessionária.",
    categorySlug: "alese",
    author: "Renata Fontes",
    publishedAt: "2026-06-22T18:10:00-03:00",
    image: img(
      "cpi-transportes",
      "Mesa de comissão parlamentar durante oitiva",
      "Oitiva desta segunda-feira durou mais de cinco horas na ALESE",
      "Agência ALESE"
    ),
    body: [
      "A CPI dos Transportes da ALESE ouviu nesta segunda-feira (22), por mais de cinco horas, o ex-secretário estadual da pasta, e aprovou na sequência a quebra dos sigilos bancário e fiscal da concessionária responsável pelos contratos investigados, que somam R$ 89 milhões entre 2021 e 2024.",
      "O ex-secretário negou qualquer irregularidade nos aditivos contratuais que ampliaram em 34% o valor original da concessão sem nova licitação. Segundo ele, os reajustes seguiram “pareceres jurídicos e planilhas técnicas” e foram aprovados pelas instâncias de controle interno da época.",
      "O momento mais tenso da oitiva ocorreu quando o relator apresentou planilhas obtidas junto ao TCE-SE apontando sobrepreço de até 28% em itens de manutenção de frota. O depoente atribuiu a divergência a “metodologias de referência distintas” e se comprometeu a enviar contra-análise em dez dias.",
      "A quebra de sigilo da concessionária foi aprovada por 5 votos a 2. Deputados da base tentaram restringir o período alcançado pela medida aos anos de 2023 e 2024, mas o requerimento integral prevaleceu. A empresa, em nota, disse confiar “na lisura de seus contratos” e que “colaborará com a investigação”.",
      "A CPI tem prazo até setembro para concluir os trabalhos — o que colocará o relatório final no meio da campanha eleitoral. Nos corredores da Casa, governistas já admitem que o desfecho da comissão se tornou ativo político: o relator é cotado para a disputa de uma vaga federal.",
    ],
    tags: ["CPI", "ALESE", "Transportes"],
  },
  {
    slug: "estado-concurso-1200-vagas-educacao",
    title: "Estado anuncia concurso com 1,2 mil vagas para a rede de educação",
    subtitle:
      "Certame terá 900 vagas para professores e 300 para equipe técnica; edital sai em julho e provas ficam para novembro, após as eleições.",
    categorySlug: "governo",
    author: "Da Redação",
    publishedAt: "2026-06-21T09:00:00-03:00",
    image: img(
      "concurso-educacao",
      "Sala de aula com carteiras escolares vazias",
      "Rede estadual tem hoje 2,3 mil professores em contratos temporários",
      "Agência PoderSE"
    ),
    body: [
      "O Governo de Sergipe anunciou neste domingo (21) a realização de concurso público para a rede estadual de educação, com 1,2 mil vagas — 900 para professores de 14 disciplinas e 300 para pedagogos, psicólogos escolares e equipe técnico-administrativa. O edital será publicado em julho e as provas aplicadas em novembro, após o período eleitoral.",
      "O certame é uma resposta a um passivo antigo: a rede estadual opera hoje com 2,3 mil professores em contratos temporários, o equivalente a um quarto do quadro docente. O Ministério Público de Sergipe cobra a substituição gradual dos temporários por efetivos desde 2023, em termo de ajustamento firmado com o estado.",
      "As maiores ofertas são para matemática (140 vagas), língua portuguesa (130) e ciências (95). Pela primeira vez, o concurso reserva vagas para professores de educação especial em todas as diretorias regionais, além de 20% do total para candidatos negros e 5% para pessoas com deficiência.",
      "O sindicato dos trabalhadores da educação recebeu o anúncio com “otimismo vigilante”. A categoria cobra que as nomeações comecem já no início do ano letivo de 2027 e teme que o cronograma escorregue, como ocorreu no certame de 2019, cujas últimas convocações levaram três anos.",
      "A Secretaria da Educação garante que o orçamento de 2027 já reserva o impacto da folha das novas contratações, estimado em R$ 110 milhões anuais. Com o anúncio, o governo chega a 3,4 mil vagas de concursos lançadas no ano — número que a oposição atribui ao calendário eleitoral e o Palácio, à “recomposição planejada do serviço público”.",
    ],
    tags: ["Educação", "Concurso público", "Governo de Sergipe"],
  },
];
