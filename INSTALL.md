# Guia de Instalação: Guardian ISP no Debian 13 (Trixie/Sid)

Este guia descreve o processo de deploy em produção para ambientes de alta performance (ISP/Datacenter).

## Pré-requisitos de Hardware (Recomendado)
*   **CPU**: 4 vCPUs (para compilação rápida e Nginx workers)
*   **RAM**: 8GB (O React roda no cliente, mas o servidor precisa de cache de disco para alta vazão)
*   **Disco**: SSD/NVMe (Leitura rápida de assets)
*   **OS**: Debian 13 (ou 12 Bookworm Stable)

---

## 1. Preparação do Sistema (Debian)

Atualize o sistema e instale ferramentas essenciais:

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git htop ufw net-tools gnupg ca-certificates lsb-release
```

### Otimização de Kernel (Sysctl) para Alto Tráfego de Rede
Para servidores que também atuarão como coletores ou gateways, aplique estas configurações para suportar milhares de conexões simultâneas:

```bash
cat <<EOF | sudo tee /etc/sysctl.d/99-guardian-isp.conf
# Aumentar backlog de conexões
net.core.somaxconn = 65535
net.core.netdev_max_backlog = 65535

# Otimizações TCP
net.ipv4.tcp_max_syn_backlog = 65535
net.ipv4.tcp_tw_reuse = 1
net.ipv4.ip_local_port_range = 1024 65535
net.ipv4.tcp_fin_timeout = 15

# Aumentar limites de arquivos abertos
fs.file-max = 2097152
EOF

sudo sysctl -p /etc/sysctl.d/99-guardian-isp.conf
```

---

## 2. Instalação do Docker Engine

O Debian 13 requer o repositório oficial para a versão mais recente do Docker.

```bash
# Adicionar chave GPG oficial do Docker
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/debian/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

# Configurar repositório
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/debian \
  $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Instalar Docker
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Habilitar e Iniciar
sudo systemctl enable docker
sudo systemctl start docker
```

---

## 3. Deploy do Guardian ISP (Via GitHub)

### Passo A: Clonar o Repositório
```bash
cd /opt
sudo git clone https://github.com/seu-usuario/guardian-isp.git guardian
cd guardian
# Ajustar permissões se necessário
sudo chown -R $USER:$USER .
```

### Passo B: Configuração de Variáveis
Para a funcionalidade de IA (Next AI), você precisa injetar a API Key no momento do build ou runtime. No frontend, variáveis de ambiente de build (`VITE_...`) são "baked in" no código.

1. Crie um arquivo `.env` na raiz:
```bash
touch .env
```

2. Adicione sua chave (opcional, se não usar IA deixe em branco):
```bash
# Se a aplicação backend injetar a chave, isso não é necessário aqui.
# Para este frontend standalone com Gemini direto:
echo "VITE_API_KEY=sua_chave_api_google_aqui" >> .env
```

### Passo C: Build e Execução (Docker Compose)
Este comando irá compilar o projeto Node.js e criar a imagem Nginx otimizada.

```bash
sudo docker compose up -d --build
```

Verifique se está rodando:
```bash
sudo docker ps
```
Você deve ver o container `guardian-isp-ui` rodando na porta 8080 (ou 80 se alterar o compose).

---

## 4. Configuração de Firewall (UFW)

Proteja o servidor expondo apenas o necessário.

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp   # SSH
sudo ufw allow 8080/tcp # Guardian UI (ou 80/443 se usar Proxy Reverso)
sudo ufw enable
```

---

## 5. Arquitetura de Dados para Alta Escala (Recomendação Backend)

Como você mencionou **10.000 coletas por hora** e necessidade de robustez, o frontend (React) deve se conectar a uma API de alta performance.

**Recomendação para Laboratório/Produção:**

1.  **Frontend (Este Repositório)**:
    *   Servido via Nginx (como configurado acima).
    *   Cache agressivo no navegador.

2.  **Backend (Coleta)**:
    *   Não use MySQL/PostgreSQL simples para séries temporais brutas.
    *   **TimescaleDB** (Extensão do Postgres) OU **ClickHouse** (Para logs/netflow massivos).
    *   Use **Go (Golang)** ou **Rust** para os agentes de coleta SNMP/ICMP para garantir latência < 5ms e baixo uso de CPU.

3.  **Fila de Mensagens**:
    *   Use **RabbitMQ** ou **Kafka** entre o Coletor e o Banco de Dados. Isso evita perda de dados se o banco travar sob carga (backpressure).

---

## 6. Comandos Úteis de Manutenção

**Ver logs do servidor web:**
```bash
sudo docker logs -f guardian-isp-ui
```

**Atualizar versão (após git pull):**
```bash
git pull origin main
sudo docker compose up -d --build
```

**Reiniciar serviço:**
```bash
sudo docker compose restart
```