# PMI Foods KPI Dashboard — Gestão de Importação & Logística Aduaneira

Dashboard executivo e operacional de alta performance desenvolvido pela **Pibernat Logística** para monitoramento em tempo real de KPIs de importação da **PMI Foods**.

---

## 🔗 Conexão com o Google BigQuery

- **Projeto GCP:** `warehouse-pibernat`
- **Dataset:** `Clientes_impo`
- **Tabela:** `PMI_FCOMEX_IMPO`
- **Localização:** `southamerica-east1`
- **Total de Processos Mapeados:** 2.319 processos reais conectados ao vivo via ADC.

---

## 📊 Principais Indicadores & Abas

- **Visão Geral & Volumetria:** Total de processos, taxa de Canal Verde (98.7%), adoção da Nova DUIMP, processos concluídos vs em andamento e volumetria mensal por via (Rodoviário, Marítimo, Aéreo).
- **Tempos de Ciclo & Lead Time:** Funil de 5 etapas monitoradas (Trânsito Internacional $\rightarrow$ Presença & Registro DI $\rightarrow$ Parametrização RFB $\rightarrow$ Liberação MAPA $\rightarrow$ Saída do Recinto).
- **Portos & Fronteiras:** Distribuição de entrada aduaneira (São Borja, Uruguaiana, Foz do Iguaçu, Chuí, Manaus, Santos, etc.).
- **Canais RFB & Aduana:** Monitoramento de conferência da Receita Federal (Canal Verde, Amarelo, Vermelho).
- **Produtos & Fabricantes:** Mix de mercadorias (Leite em Pó, Sebo Bovino, Taurina, Carnes/Picanha, Whey Protein) e fornecedores internacionais.
- **Tabela de Processos:** Listagem com busca global, paginação dinâmica (10 a 100/pág), exportação CSV completa (compatível com Excel) e modal de detalhes do processo com trilha dos 7 marcos operacionais.
- **Dicionário & Auditoria:** Documentação técnica completa das 21 colunas da tabela `PMI_FCOMEX_IMPO`.

---

## 🔄 Frequência de Atualização & Indexador

- **Atualização da Base:** 1x por dia (Carga diária automática via BigQuery).
- **Indexador Oficial:** Data de Desembaraço (`IM0028_PROCESSO_DESEMBARACADO`).
- **Acesso:** Direto sem necessidade de login.

---

## 💻 Execução Local

```bash
# Instalação das dependências
npm install

# Modo Desenvolvimento (com Vite HMR + Express)
npm run dev

# Build de Produção
npm run build

# Execução em Produção
npm start
```

Acesse em: `http://localhost:8080`
