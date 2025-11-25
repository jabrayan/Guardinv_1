# Guardian ISP - Sistema de Monitoramento Avançado

O **Guardian ISP** é uma plataforma moderna de observabilidade para Provedores de Internet (ISPs), focada em UX fluida, detecção de anomalias com IA e visualização de dados em tempo real.

![Guardian ISP Dashboard](https://via.placeholder.com/800x400?text=Guardian+ISP+Preview)

## 🚀 Funcionalidades

*   **Painel NOC em Tempo Real**: Visualização de tráfego, alertas e estado da rede.
*   **Next AI Analyst**: Assistente virtual integrado ao Google Gemini para análise de incidentes e sugestão de comandos (Cisco/Juniper/Huawei).
*   **Proteção DDoS**: Monitoramento de vetores de ataque (X-Mas, SYN Flood, Amplification) e integração com mitigação.
*   **Flow Analysis**: Gráficos detalhados de NetFlow/IPFIX (Top Talkers, ASNs, CDNs).
*   **Mapas de Topologia**: Editor visual de rede com geolocalização.
*   **Relatórios Automatizados**: Geração de PDFs técnicos com resumos executivos escritos por IA.

## 🛠 Tecnologias

*   **Frontend**: React 18, TypeScript, Vite
*   **Estilização**: Tailwind CSS (Glassmorphism)
*   **Visualização**: Recharts, Leaflet Maps
*   **IA**: Google Gemini API (Multimodal)
*   **Infraestrutura**: Docker, Nginx Alpine

## 📦 Instalação Rápida (Docker)

1.  Clone o repositório:
    ```bash
    git clone https://github.com/seu-usuario/guardian-isp.git
    cd guardian-isp
    ```

2.  Configure a chave da API (Opcional para UI, obrigatório para IA):
    Edite o arquivo `docker-compose.yml` e adicione sua `API_KEY` do Google Gemini.

3.  Suba o ambiente:
    ```bash
    docker compose up -d --build
    ```

4.  Acesse: `http://localhost:8080`

## 📖 Instalação em Produção (Debian 13)

Consulte o arquivo [INSTALL.md](./INSTALL.md) para um guia detalhado de otimização de kernel, configuração de firewall e deploy seguro.

## 📄 Licença

Proprietário. Todos os direitos reservados.