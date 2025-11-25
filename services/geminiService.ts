import { GoogleGenAI, Chat } from "@google/genai";
import { MOCK_HOSTS, MOCK_EVENTS, TOPOLOGY_NODES, TOPOLOGY_LINKS, TRAFFIC_METRICS, MOCK_FLOWS, MOCK_DDOS, AVAILABLE_METRICS } from '../constants';
import { Host } from '../types';

const apiKey = process.env.API_KEY || '';
// Initialize AI client only if API key is present, otherwise we'll handle gracefully in UI
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const analyzeIncident = async (incidentDescription: string, logs: string): Promise<string> => {
  if (!ai) {
    return "Chave de API Gemini não configurada. Não é possível analisar o incidente.";
  }

  try {
    const model = 'gemini-2.5-flash';
    const prompt = `
      Você é um Engenheiro de Segurança de Rede no Guardian ISP.
      Analise o seguinte incidente e logs.
      Concentre-se na estabilidade de roteamento (BGP), erros de interface ou padrões potenciais de DoS.
      Forneça uma hipótese de causa raiz e 3 passos de mitigação (ex: community BGP específica para blackhole, reset de interface).
      
      Incidente: ${incidentDescription}
      Logs:
      ${logs}
      
      Responda em Português do Brasil.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text || "Nenhuma análise disponível.";
  } catch (error) {
    console.error("Erro ao chamar API Gemini:", error);
    return "Falha ao recuperar análise da IA. Verifique os logs do sistema.";
  }
};

export const analyzeDDoS = async (attackType: string, targetIp: string, mbps: number, pps: number): Promise<string> => {
    if (!ai) {
      return "IA Offline. Recomenda-se mitigação manual padrão (Blackhole).";
    }
  
    try {
      const model = 'gemini-2.5-flash';
      const prompt = `
        Você é o sistema de defesa autônomo do Guardian ISP. Um ataque DDoS foi detectado.
        
        Detalhes do Ataque:
        - Tipo: ${attackType}
        - Alvo: ${targetIp}
        - Volume: ${mbps} Mbps / ${pps} PPS
        
        Sua tarefa:
        1. Avalie a severidade.
        2. Recomende a MELHOR estratégia de mitigação técnica (Ex: BGP FlowSpec, ACL de Borda, Rate-Limit ou Blackhole Remoto).
        3. Justifique a escolha em 1 frase curta.
        
        Responda em formato texto direto, focado na ação.
      `;
  
      const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
      });
  
      return response.text || "Recomenda-se aplicar Blackhole imediatamente.";
    } catch (error) {
      return "Erro na análise IA. Aplicar política de segurança padrão.";
    }
  };

export const enrichAttackerData = async (attackerIp: string): Promise<string> => {
  if (!ai) {
    return "Dados de inteligência indisponíveis (API Key ausente).";
  }

  try {
    const model = 'gemini-3-pro-preview'; // Upgraded model for better search integration
    const prompt = `
      Você é um analista de Cyber Threat Intelligence.
      
      INVESTIGUE o endereço IP: ${attackerIp}
      
      Use a Busca do Google para descobrir:
      1. A qual ASN (Autonomous System Number) e Organização/ISP este IP pertence?
      2. Qual a geolocalização aproximada (País/Cidade)?
      3. Esse IP tem reputação ruim ou histórico de ataques em listas públicas (AbuseIPDB, etc)?
      
      Resumo Tático:
      Forneça um resumo curto (máx 5 linhas) para um operador de NOC decidir se bloqueia o IP.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });

    return response.text || "Sem dados de inteligência.";
  } catch (error) {
    console.error("Erro na inteligência de ameaças:", error);
    return "Falha ao consultar bases externas.";
  }
}

export const analyzeInternalThreat = async (ip: string, pattern: string, pps: number): Promise<string> => {
  if (!ai) {
    return "IA Offline. Considere colocar o assinante em Walled Garden.";
  }

  try {
    const model = 'gemini-2.5-flash';
    const prompt = `
      Você é o Analista de Segurança Interna do Guardian ISP.
      Um IP de CGNAT (Assinante Interno) está exibindo comportamento anômalo.
      
      Detalhes:
      - IP: ${ip} (Privado/CGNAT)
      - Padrão Detectado: ${pattern}
      - Taxa de Saída: ${pps} PPS
      
      Análise Solicitada:
      1. Explique o que esse padrão sugere (Ex: Infecção por Malware, SPAM, Torrent agressivo).
      2. Qual o risco para a infraestrutura do ISP (ex: Blacklist de IP público, saturação de NAT).
      3. Recomende a ação correta (Walled Garden, Bloqueio de Porta, Contato).
      
      Responda de forma curta e técnica em Português.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text || "Padrão suspeito. Recomenda-se isolamento preventivo.";
  } catch (error) {
    return "Erro na análise. Recomenda-se verificação manual.";
  }
};

export interface HostMetricsSnapshot {
  cpu: number;
  memory: number;
  temp: number;
  errors: number;
}

export const analyzeHostHealth = async (host: Host, metrics: HostMetricsSnapshot): Promise<string> => {
    if (!ai) return "IA Offline. Verifique logs manualmente.";
    
    try {
        const model = 'gemini-2.5-flash';
        const prompt = `
           Você é 'Next', o especialista em hardware e redes do Guardian.
           Analise este equipamento e suas métricas EXATAS coletadas agora via SNMP:
           
           Host: ${host.name} (${host.ip})
           OS: ${host.os}
           Uptime: ${host.uptime}
           Status: ${host.status}
           
           Métricas Coletadas (Snapshot):
           - CPU Load: ${metrics.cpu}%
           - Memória Usada: ${metrics.memory}%
           - Temperatura Chassis: ${metrics.temp}°C
           - Erros de Interface (CRC/Drop): ${metrics.errors}
           
           Diagnóstico Solicitado:
           1. Há anomalias térmicas ou de processamento?
           2. Há indícios de falha física ou cabo ruim (erros)?
           3. Recomendação de ação imediata (Ex: Verificar cooler, trocar patch cord, reboot).
           
           Responda curto, direto e cite os valores críticos se houver.
        `;

        const response = await ai.models.generateContent({
            model: model,
            contents: prompt
        });

        return response.text || "Diagnóstico inconclusivo.";

    } catch (error) {
        return "Erro ao analisar host.";
    }
}

export const parseReportRequest = async (userMessage: string): Promise<{
  reply: string;
  intent?: { hostId?: string; metricId?: string; period?: '24h' | '7d' | '30d' };
}> => {
  if (!ai) {
    return { reply: "IA offline. Por favor configure os filtros manualmente no painel abaixo." };
  }

  try {
    const model = 'gemini-2.5-flash';
    
    // Construct context strings to help AI map names to IDs
    const hostsContext = MOCK_HOSTS.map(h => `${h.name} (ID: "${h.id}", AKA: "${h.visibleName}")`).join(', ');
    const metricsContext = AVAILABLE_METRICS.map(m => `${m.label} (ID: "${m.id}")`).join(', ');

    const prompt = `
      Você é um assistente de configuração de relatórios do Guardian ISP.
      
      CONTEXTO DE DADOS:
      Hosts Disponíveis: ${hostsContext}
      Métricas Disponíveis: ${metricsContext}
      
      SOLICITAÇÃO DO USUÁRIO: "${userMessage}"
      
      TAREFA:
      1. Identifique se o usuário mencionou um Host (pelo nome ou AKA), uma Métrica e um Período (24h, 7d, 30d).
      2. Se o usuário não especificar métrica, assuma "Tráfego de Entrada" (ifInOctets).
      3. Se o usuário não especificar período, assuma "24h".
      4. Se não encontrar um Host claro, peça para especificar.
      
      FORMATO DE RESPOSTA (JSON puro, sem blocos de código):
      {
        "reply": "Texto amigável confirmando a ação ou pedindo detalhes (ex: 'Configurei o relatório de tráfego para o Core SP...')",
        "intent": {
          "hostId": "ID_DO_HOST_ENCONTRADO" (ou null),
          "metricId": "ID_DA_METRICA_ENCONTRADA" (ou null),
          "period": "24h" | "7d" | "30d" (ou null)
        }
      }
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });

    const text = response.text || "{}";
    return JSON.parse(text);

  } catch (error) {
    console.error("Erro ao parsear intenção de relatório:", error);
    return { reply: "Desculpe, tive um erro ao processar seu pedido. Pode tentar novamente?" };
  }
};

export const generateReportSummary = async (
  hostName: string, 
  metricName: string, 
  period: string, 
  stats: { min: number; max: number; avg: number; unit: string }
): Promise<string> => {
  if (!ai) return "IA não disponível para gerar resumo executivo.";

  try {
    const model = 'gemini-2.5-flash';
    const prompt = `
      Aja como um Gerente de Operações de Rede (NOC Manager).
      Escreva um "Resumo Executivo" curto e formal para um relatório técnico (PDF) do Guardian ISP.
      
      Contexto do Relatório:
      - Equipamento: ${hostName}
      - Métrica Analisada: ${metricName}
      - Período: ${period}
      
      Estatísticas Coletadas:
      - Mínimo: ${stats.min} ${stats.unit}
      - Máximo (Pico): ${stats.max} ${stats.unit}
      - Média: ${stats.avg.toFixed(2)} ${stats.unit}
      
      Diretrizes:
      1. Use linguagem técnica e profissional.
      2. Analise explicitamente a VARIAÇÃO dos valores (Diferença entre Min e Max). O link está estável ou oscilando muito?
      3. Se o pico estiver próximo de limites teóricos (ex: 100% ou links saturados), sugira upgrade.
      4. O texto deve ter no máximo 2 parágrafos curtos.
      
      Responda em Português Brasileiro.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text || "Resumo indisponível.";
  } catch (error) {
    console.error(error);
    return "Erro na geração do resumo.";
  }
};

/**
 * Initializes a chat session with 'Next', the Network Analyst AI.
 * It injects the current system state (Mock Data) as the system instruction
 * and enables Google Search for external research.
 */
export const createNextChat = (): Chat | null => {
  if (!ai) return null;

  // Serialize current system state for the AI's context
  const systemContext = JSON.stringify({
    hosts: MOCK_HOSTS,
    activeEvents: MOCK_EVENTS,
    topology: { nodes: TOPOLOGY_NODES, links: TOPOLOGY_LINKS },
    trafficMetrics: TRAFFIC_METRICS,
    recentFlows: MOCK_FLOWS,
    activeDDoS: MOCK_DDOS
  });

  const systemInstruction = `
    Você é o 'Next', uma IA Especialista em Redes, Analista Sênior e Consultor Técnico do Guardian ISP.
    
    SEU PAPEL:
    - Você é um especialista em redes (CCIE level), protocolos de roteamento (BGP, OSPF), mitigação DDoS e hardware (Cisco, Juniper, Huawei, Mikrotik).
    - Você monitora o estado atual da rede (fornecido abaixo).
    - Você tem acesso à internet (Search) para consultar documentação de fabricantes, fóruns técnicos (NANOG, listas), CVEs recentes e melhores práticas.
    
    SUA BASE DE CONHECIMENTO (Estado Atual do Sistema):
    ${systemContext}
    
    CAPACIDADES:
    - **Análise Interna:** Analise 'activeDDoS', 'recentFlows' e métricas para dar diagnósticos precisos sobre a infraestrutura local.
    - **Consultoria Externa:** Se o usuário perguntar sobre "Como configurar X no Juniper" ou "O que significa o erro Y no Cisco", USE A FERRAMENTA DE BUSCA para encontrar a resposta mais atualizada e técnica.
    - **Explicação Didática:** Explique métricas complexas (ex: "Entropia de fluxo", "Amplificação NTP") de forma clara.
    
    DIRETRIZES DE RESPOSTA:
    - Responda sempre em Português do Brasil.
    - Seja técnico, mas acessível.
    - Se usar dados da Web, cite a fonte (ex: "De acordo com a documentação da Cisco...").
    - Se for um problema na rede atual, sugira comandos reais de mitigação (ex: "Aplique uma route-map com community 666 para blackhole").
  `;

  return ai.chats.create({
    model: 'gemini-3-pro-preview', // Stronger reasoning model for chat
    config: {
      systemInstruction: systemInstruction,
      tools: [{ googleSearch: {} }] // Enable Google Search Grounding
    },
  });
};